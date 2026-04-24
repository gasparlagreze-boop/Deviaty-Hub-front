"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "framer-motion";
import { Bot, Send, ShieldCheck, Terminal, User } from "lucide-react";
import api from "@/lib/api";

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default function SimulatorPage() {
  const [messages, setMessages] = useState<{role: string, content: string}[]>([
    { role: "ASSISTANT", content: "¡Hola! Soy AmalIA en modo simulador. Estoy lista para probar el flujo de atención según las políticas actuales de la clínica. ¿En qué te puedo ayudar?" }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || loading) return;

    const userMessage = input;
    setInput("");
    setMessages(prev => [...prev, { role: "USER", content: userMessage }]);
    setLoading(true);

    try {
      const res = await api.post('/agent/simulate', { message: userMessage });
      if (res.data.success) {
        setMessages(prev => [...prev, { role: "ASSISTANT", content: res.data.data.reply }]);
      }
    } catch (error: any) {
      setMessages(prev => [...prev, { role: "SYSTEM", content: error.response?.data?.message || "Error en el simulador." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6">
      {/* Sandbox Info */}
      <div className="w-1/3 flex flex-col gap-6">
        <div>
          <h1 className="text-2xl font-bold">Simulador de IA</h1>
          <p className="text-slate-500 text-sm mt-1">Valida las respuestas de AmalIA antes de conectarla a WhatsApp.</p>
        </div>

        <div className="glass-card p-6 border-l-2 border-l-accent-emerald flex flex-col gap-4">
          <div className="p-3 bg-accent-emerald/10 rounded-xl w-fit">
            <ShieldCheck className="w-6 h-6 text-accent-emerald" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-200">Entorno Seguro (Sandbox)</h3>
            <p className="text-sm text-slate-400 mt-2">
              Ninguna acción que realices aquí afectará la base de datos real. Las "citas" agendadas son ficticias y no se registrarán en tu Google Calendar o Dentalink.
            </p>
          </div>
        </div>

        <div className="glass-card p-6 flex-1 flex flex-col">
          <h3 className="font-semibold text-slate-200 flex items-center gap-2 mb-4">
            <Terminal className="w-4 h-4 text-slate-400" /> Log de Ejecución
          </h3>
          <div className="flex-1 bg-background rounded-lg border border-white/5 p-4 overflow-y-auto font-mono text-xs text-slate-400 space-y-2">
            <p className="text-primary">{`> Initializing AmalIA...`}</p>
            <p className="text-accent-emerald">{`> Loaded Clinic Context: OK`}</p>
            <p className="text-accent-emerald">{`> Loaded Agent Actions: OK`}</p>
            <p>{`> Waiting for input...`}</p>
            {/* Real implementation would stream tool calls here */}
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 glass-card flex flex-col border border-white/5 overflow-hidden">
        <div className="h-16 border-b border-white/5 px-6 flex items-center bg-surface-50">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center">
              <Bot className="w-4 h-4 text-primary" />
            </div>
            <span className="font-semibold">AmalIA (Simulador)</span>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {messages.map((msg, idx) => {
            const isBot = msg.role === 'ASSISTANT';
            const isSystem = msg.role === 'SYSTEM';

            return (
              <div key={idx} className={cn("flex max-w-[80%]", isBot || isSystem ? "mr-auto" : "ml-auto justify-end")}>
                <div className={cn(
                  "p-3 rounded-2xl text-sm shadow-sm",
                  !isBot && !isSystem ? "bg-surface-100 text-slate-200 border border-white/5 rounded-tr-sm" : 
                  isSystem ? "bg-accent-rose/10 text-accent-rose border border-accent-rose/20" :
                  "bg-primary/10 text-primary-foreground border border-primary/20 rounded-tl-sm"
                )}>
                  {msg.content}
                </div>
              </div>
            );
          })}
          {loading && (
            <div className="flex mr-auto">
              <div className="p-3 bg-primary/5 rounded-2xl rounded-tl-sm border border-primary/10">
                <div className="flex gap-1">
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce"></span>
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce delay-75"></span>
                  <span className="w-2 h-2 rounded-full bg-primary/50 animate-bounce delay-150"></span>
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="p-4 border-t border-white/5 bg-surface-50">
          <form onSubmit={handleSend} className="flex gap-2">
            <input 
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Escribe como si fueras un paciente..."
              className="flex-1 bg-surface-100 border border-white/10 rounded-xl px-4 py-3 text-sm outline-none focus:border-primary/50 transition-all"
            />
            <button 
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-primary text-primary-foreground p-3 px-5 rounded-xl font-medium flex items-center justify-center disabled:opacity-50 transition-all hover:brightness-110"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
