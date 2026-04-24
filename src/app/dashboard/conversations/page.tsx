"use client";

import { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MessageSquare, Search, Phone, User, 
  AlertCircle, Clock, ShieldAlert, Bot, Check, Send, X
} from "lucide-react";
import { useConversationStore } from "@/store/conversationStore";
import { useAuthStore } from "@/store/authStore";

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default function ConversationsPage() {
  const { 
    conversations, fetchConversations, activeConversationId, 
    setActiveConversation, connectSocket, disconnectSocket,
    takeoverConversation, releaseConversation, sendMessage
  } = useConversationStore();
  const { token } = useAuthStore();
  
  const [filter, setFilter] = useState<'OPEN' | 'HUMAN_TAKEOVER' | 'CLOSED'>('OPEN');
  const [newMessage, setNewMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (token) {
      connectSocket(token);
    }
    return () => disconnectSocket();
  }, [token, connectSocket, disconnectSocket]);

  useEffect(() => {
    fetchConversations(filter);
    setActiveConversation(null); // Reset on filter change
  }, [filter, fetchConversations, setActiveConversation]);

  const activeConversation = conversations.find(c => c.id === activeConversationId);

  // Auto-scroll to bottom of chat
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeConversation?.messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeConversationId) return;
    sendMessage(activeConversationId, newMessage);
    setNewMessage("");
  };

  const getUrgencyColor = (certainty?: number) => {
    if (!certainty) return "text-slate-400 bg-slate-400/10 border-slate-400/20";
    if (certainty < 0.6) return "text-accent-rose bg-accent-rose/10 border-accent-rose/20"; // High Urgency/Low Certainty
    if (certainty < 0.8) return "text-accent-amber bg-accent-amber/10 border-accent-amber/20"; // Medium
    return "text-accent-emerald bg-accent-emerald/10 border-accent-emerald/20"; // Low Urgency/High Certainty
  };

  const getUrgencyLabel = (certainty?: number) => {
    if (!certainty) return "Evaluando";
    if (certainty < 0.6) return "Alta Urgencia";
    if (certainty < 0.8) return "Media";
    return "Baja Urgencia";
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">
      {/* Inbox List */}
      <div className="w-1/3 glass-card flex flex-col border border-white/5 overflow-hidden">
        <div className="p-4 border-b border-white/5">
          <div className="flex gap-2 mb-4">
            <button 
              onClick={() => setFilter('OPEN')}
              className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-colors", filter === 'OPEN' ? "bg-primary text-white" : "bg-white/5 text-slate-400 hover:text-white")}
            >
              Agente Activo
            </button>
            <button 
              onClick={() => setFilter('HUMAN_TAKEOVER')}
              className={cn("px-4 py-1.5 rounded-lg text-sm font-medium transition-colors", filter === 'HUMAN_TAKEOVER' ? "bg-accent-amber text-black" : "bg-white/5 text-slate-400 hover:text-white")}
            >
              Intervención
            </button>
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Buscar chats..." 
              className="w-full bg-surface-50 border border-white/10 rounded-xl pl-9 pr-4 py-2 text-sm outline-none focus:border-primary/50"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-8 text-center text-slate-500">
              <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-20" />
              <p>No hay conversaciones en esta vista.</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <button
                key={conv.id}
                onClick={() => setActiveConversation(conv.id)}
                className={cn(
                  "w-full text-left p-4 border-b border-white/5 transition-all hover:bg-white/5",
                  activeConversationId === conv.id ? "bg-primary/5 border-l-2 border-l-primary" : ""
                )}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className="font-semibold text-slate-200">
                    {conv.contact?.name || conv.contact?.phone || "Paciente Desconocido"}
                  </span>
                  <span className="text-xs text-slate-500">
                    {new Date(conv.last_message?.sent_at || conv.started_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-sm text-slate-400 truncate mb-3">
                  {conv.last_message?.content || "Nueva conversación..."}
                </p>

                <div className="flex items-center gap-2">
                  <span className={cn("text-[10px] px-2 py-0.5 rounded-full border", getUrgencyColor(conv.agent_certainty))}>
                    {getUrgencyLabel(conv.agent_certainty)}
                  </span>
                  {conv.action_executed && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/5 text-slate-300 border border-white/10 truncate">
                      {conv.action_executed}
                    </span>
                  )}
                </div>
              </button>
            ))
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-card flex flex-col border border-white/5 overflow-hidden relative">
        {activeConversation ? (
          <>
            {/* Chat Header */}
            <div className="h-16 border-b border-white/5 px-6 flex items-center justify-between bg-surface-50">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center">
                  <User className="w-5 h-5 text-slate-400" />
                </div>
                <div>
                  <h3 className="font-bold">{activeConversation.contact?.name || "Desconocido"}</h3>
                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <Phone className="w-3 h-3" /> {activeConversation.contact?.phone}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {activeConversation.status === 'OPEN' ? (
                  <button 
                    onClick={() => takeoverConversation(activeConversation.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-accent-amber/10 text-accent-amber border border-accent-amber/20 rounded-xl text-sm font-medium hover:bg-accent-amber hover:text-black transition-all"
                  >
                    <ShieldAlert className="w-4 h-4" />
                    Tomar Control Humano
                  </button>
                ) : (
                  <button 
                    onClick={() => releaseConversation(activeConversation.id)}
                    className="flex items-center gap-2 px-4 py-2 bg-primary/10 text-primary border border-primary/20 rounded-xl text-sm font-medium hover:bg-primary hover:text-white transition-all"
                  >
                    <Bot className="w-4 h-4" />
                    Devolver al Agente
                  </button>
                )}
              </div>
            </div>

            {/* AI Context Bar (visible when AI is active) */}
            {activeConversation.status === 'OPEN' && (
              <div className="bg-primary/5 border-b border-primary/10 px-6 py-2 flex items-center justify-between text-xs">
                <div className="flex items-center gap-4">
                  <span className="text-primary font-medium flex items-center gap-1">
                    <Bot className="w-3 h-3" /> AmalIA al mando
                  </span>
                  <span className="text-slate-400">
                    Paso actual: <span className="text-slate-300">{activeConversation.current_step}</span>
                  </span>
                </div>
              </div>
            )}

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {activeConversation.messages?.map((msg) => {
                const isSystem = msg.role === 'SYSTEM';
                const isBot = msg.role === 'ASSISTANT';
                const isHumanStaff = msg.role === 'HUMAN';
                const isPatient = msg.role === 'USER';

                if (isSystem) return null; // Hide raw system logs

                return (
                  <div key={msg.id} className={cn("flex max-w-[80%]", isPatient ? "mr-auto" : "ml-auto justify-end")}>
                    <div className={cn(
                      "p-3 rounded-2xl text-sm shadow-sm",
                      isPatient ? "bg-surface-100 text-slate-200 border border-white/5 rounded-tl-sm" : 
                      isBot ? "bg-primary/10 text-primary-foreground border border-primary/20 rounded-tr-sm" :
                      "bg-accent-amber/10 text-amber-50 border border-accent-amber/20 rounded-tr-sm" // HUMAN
                    )}>
                      {msg.content}
                      <div className="mt-1 flex items-center justify-end gap-1 opacity-50 text-[10px]">
                        {(isBot || isHumanStaff) && (isBot ? <Bot className="w-3 h-3" /> : <ShieldAlert className="w-3 h-3" />)}
                        {new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area (Only enabled if HUMAN_TAKEOVER) */}
            <div className="p-4 border-t border-white/5 bg-surface-50">
              {activeConversation.status === 'HUMAN_TAKEOVER' ? (
                <form onSubmit={handleSendMessage} className="flex gap-2">
                  <input 
                    type="text"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Escribe un mensaje al paciente..."
                    className="flex-1 bg-surface-100 border border-white/10 rounded-xl px-4 py-2 outline-none focus:border-accent-amber/50 focus:ring-1 focus:ring-accent-amber/50 transition-all"
                  />
                  <button 
                    type="submit"
                    disabled={!newMessage.trim()}
                    className="bg-accent-amber text-black p-2 px-4 rounded-xl font-medium flex items-center justify-center disabled:opacity-50 transition-all hover:brightness-110"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </form>
              ) : (
                <div className="text-center py-2 text-sm text-slate-500 flex items-center justify-center gap-2">
                  <Bot className="w-4 h-4 opacity-50" />
                  El Agente de IA está manejando esta conversación. Toma el control para responder.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center mb-4">
              <MessageSquare className="w-8 h-8 opacity-50" />
            </div>
            <h3 className="text-lg font-medium text-slate-300 mb-1">Bandeja de Entrada</h3>
            <p className="text-sm max-w-sm">Selecciona una conversación del panel lateral para ver los detalles, o supervisar al Agente en tiempo real.</p>
          </div>
        )}
      </div>
    </div>
  );
}
