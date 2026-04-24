import { create } from 'zustand';
import api from '@/lib/api';
import { io, Socket } from 'socket.io-client';

export interface Message {
  id: string;
  role: 'USER' | 'ASSISTANT' | 'HUMAN' | 'SYSTEM';
  content: string;
  sent_at: string;
}

export interface Conversation {
  id: string;
  contact: { id?: string; name: string | null; phone: string | null };
  channel: 'WHATSAPP' | 'INSTAGRAM';
  status: 'OPEN' | 'HUMAN_TAKEOVER' | 'CLOSED';
  current_step: string;
  agent_certainty?: number;
  action_executed?: string;
  started_at: string;
  last_message?: Message;
  messages?: Message[];
}

interface ConversationState {
  socket: Socket | null;
  conversations: Conversation[];
  activeConversationId: string | null;
  isLoading: boolean;
  isConnected: boolean;
  connectSocket: (token: string) => void;
  disconnectSocket: () => void;
  fetchConversations: (status?: string) => Promise<void>;
  fetchMessages: (conversationId: string) => Promise<void>;
  setActiveConversation: (id: string | null) => void;
  takeoverConversation: (id: string) => Promise<void>;
  releaseConversation: (id: string) => Promise<void>;
  sendMessage: (id: string, content: string) => Promise<void>;
}

const socketUrl = process.env.NEXT_PUBLIC_SOCKET_URL || 'https://app.deviaty.com';

export const useConversationStore = create<ConversationState>((set, get) => ({
  socket: null,
  conversations: [],
  activeConversationId: null,
  isLoading: false,
  isConnected: false,

  connectSocket: (token: string) => {
    const existingSocket = get().socket;
    if (existingSocket) return;

    const socket = io(socketUrl, {
      path: '/socket.io',
      auth: { token },
      transports: ['websocket'],
    });

    socket.on('connect', () => set({ isConnected: true }));
    socket.on('disconnect', () => set({ isConnected: false }));

    socket.on('conversation.new', (payload) => {
      set((state) => ({
        conversations: [payload, ...state.conversations],
      }));
    });

    socket.on('conversation.message', (payload) => {
      set((state) => {
        const { conversation_id, message } = payload;
        const updatedConversations = state.conversations.map((conv) => {
          if (conv.id === conversation_id) {
            const updatedMessages = conv.messages ? [...conv.messages, message] : [message];
            return { ...conv, last_message: message, messages: updatedMessages };
          }
          return conv;
        });
        
        // Re-sort so updated conversation goes to top
        updatedConversations.sort((a, b) => {
          const timeA = new Date(a.last_message?.sent_at || a.started_at).getTime();
          const timeB = new Date(b.last_message?.sent_at || b.started_at).getTime();
          return timeB - timeA;
        });

        return { conversations: updatedConversations };
      });
    });

    socket.on('conversation.status_changed', (payload) => {
      set((state) => ({
        conversations: state.conversations.map((conv) => 
          conv.id === payload.conversation_id 
            ? { ...conv, status: payload.status }
            : conv
        )
      }));
    });

    socket.on('conversation.action_executed', (payload) => {
      set((state) => ({
        conversations: state.conversations.map((conv) => 
          conv.id === payload.conversation_id 
            ? { ...conv, action_executed: payload.action }
            : conv
        )
      }));
    });

    socket.on('conversation.step_changed', (payload) => {
      set((state) => ({
        conversations: state.conversations.map((conv) => 
          conv.id === payload.conversation_id 
            ? { ...conv, current_step: payload.current_step }
            : conv
        )
      }));
    });

    set({ socket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },

  fetchConversations: async (status = 'OPEN') => {
    set({ isLoading: true });
    try {
      const response = await api.get(`/core/conversations?status=${status}&limit=50`);
      if (response.data.success) {
        set({ conversations: response.data.data });
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
    } finally {
      set({ isLoading: false });
    }
  },

  fetchMessages: async (conversationId: string) => {
    try {
      const response = await api.get(`/core/conversations/${conversationId}`);
      if (response.data.success) {
        const conversation = response.data.data;
        set((state) => ({
          conversations: state.conversations.map((conv) =>
            conv.id === conversationId ? { ...conv, messages: conversation.messages } : conv
          ),
        }));
      }
    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  },

  setActiveConversation: (id) => {
    set({ activeConversationId: id });
    if (id) {
      get().fetchMessages(id);
    }
  },

  takeoverConversation: async (id: string) => {
    try {
      await api.post(`/core/conversations/${id}/takeover`);
      set((state) => ({
        conversations: state.conversations.map((conv) =>
          conv.id === id ? { ...conv, status: 'HUMAN_TAKEOVER' } : conv
        ),
      }));
    } catch (error) {
      console.error('Error in takeover:', error);
    }
  },

  releaseConversation: async (id: string) => {
    try {
      await api.post(`/core/conversations/${id}/release`);
      set((state) => ({
        conversations: state.conversations.map((conv) =>
          conv.id === id ? { ...conv, status: 'OPEN' } : conv
        ),
      }));
    } catch (error) {
      console.error('Error in release:', error);
    }
  },

  sendMessage: async (id: string, content: string) => {
    try {
      // Optimistic update
      const tempMessage: Message = {
        id: Math.random().toString(),
        role: 'HUMAN',
        content,
        sent_at: new Date().toISOString()
      };
      
      set((state) => ({
        conversations: state.conversations.map((conv) => {
          if (conv.id === id) {
            return {
              ...conv,
              messages: [...(conv.messages || []), tempMessage],
              last_message: tempMessage
            };
          }
          return conv;
        })
      }));

      await api.post(`/core/conversations/${id}/message`, { content });
      // The real message will come via websocket and update the optimistic one
    } catch (error) {
      console.error('Error sending message:', error);
      // Rollback logic could go here
    }
  }
}));
