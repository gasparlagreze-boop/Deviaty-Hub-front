"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Bot, Calendar, CalendarX2, RefreshCcw, Key, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import api from "@/lib/api";

function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}

export default function AgentConfigPage() {
  const [config, setConfig] = useState<any>(null);
  const [integrations, setIntegrations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [confRes, intRes] = await Promise.all([
        api.get('/core/agent-config'),
        api.get('/core/integrations')
      ]);
      if (confRes.data.success) setConfig(confRes.data.data);
      if (intRes.data.success) setIntegrations(intRes.data.data);
    } catch (error) {
      console.error("Error fetching agent data", error);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleAction = async (actionName: string, currentValue: boolean) => {
    if (!config) return;
    const newActions = {
      ...config.actions,
      [actionName]: { ...config.actions[actionName], active: !currentValue }
    };
    setConfig({ ...config, actions: newActions });
    setSaving(true);
    try {
      await api.patch('/core/agent-config', { actions: newActions });
    } catch (error) {
      console.error("Error saving config", error);
      // Revert optimistic update on error
      setConfig({ ...config });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="text-slate-500">Cargando configuración...</div>;

  const actions = [
    { id: 'schedule', name: 'Agendamiento', desc: 'AmalIA puede proponer horarios y agendar nuevas citas.', icon: Calendar, color: 'text-primary' },
    { id: 'reschedule', name: 'Reprogramación', desc: 'Permite al paciente cambiar la fecha de una cita existente.', icon: RefreshCcw, color: 'text-accent-amber' },
    { id: 'cancel', name: 'Cancelación', desc: 'Permite al paciente cancelar su cita (requiere confirmación explícita).', icon: CalendarX2, color: 'text-accent-rose' },
  ];

  return (
    <div className="max-w-4xl space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Configuración del Agente</h1>
          <p className="text-slate-500 text-sm mt-1">Controla lo que AmalIA puede hacer y a dónde se conecta.</p>
        </div>
        {saving && <span className="text-xs text-slate-500 flex items-center gap-2"><Loader2 className="w-3 h-3 animate-spin"/> Guardando...</span>}
      </header>

      {/* Capacidades Core */}
      <section>
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Bot className="w-5 h-5 text-primary" /> Capacidades Core
        </h2>
        <div className="grid gap-4">
          {actions.map((act) => {
            const isActive = config?.actions?.[act.id]?.active || false;
            return (
              <div key={act.id} className="glass-card p-6 flex items-center justify-between group">
                <div className="flex gap-4 items-center">
                  <div className={cn("p-3 rounded-xl bg-white/5", act.color)}>
                    <act.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-200">{act.name}</h3>
                    <p className="text-sm text-slate-400">{act.desc}</p>
                  </div>
                </div>
                {/* Custom Toggle Switch */}
                <button 
                  onClick={() => handleToggleAction(act.id, isActive)}
                  className={cn(
                    "relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background",
                    isActive ? "bg-primary" : "bg-slate-600"
                  )}
                >
                  <span className={cn(
                    "inline-block h-4 w-4 transform rounded-full bg-white transition-transform",
                    isActive ? "translate-x-6" : "translate-x-1"
                  )} />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Integraciones */}
      <section className="pt-4">
        <h2 className="text-lg font-bold mb-4 flex items-center gap-2">
          <Key className="w-5 h-5 text-primary" /> Integraciones Externas
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {['WHATSAPP', 'GOOGLE_CALENDAR', 'DENTALINK'].map((provider) => {
            const integration = integrations.find(i => i.type === provider);
            const isConnected = integration?.connected || false;

            return (
              <div key={provider} className="glass-card p-6 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <h3 className="font-bold text-slate-200">{provider.replace('_', ' ')}</h3>
                  {isConnected ? (
                    <span className="flex items-center gap-1 text-xs text-accent-emerald bg-accent-emerald/10 px-2 py-1 rounded-md border border-accent-emerald/20">
                      <CheckCircle2 className="w-3 h-3" /> Conectado
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-xs text-slate-400 bg-white/5 px-2 py-1 rounded-md border border-white/10">
                      <XCircle className="w-3 h-3" /> Desconectado
                    </span>
                  )}
                </div>
                <div className="mt-auto pt-4 space-y-3 border-t border-white/5">
                  <input 
                    type="password" 
                    placeholder="API Key / Token..." 
                    className="input-field w-full text-sm"
                  />
                  <button className="w-full btn-primary py-2 text-sm">
                    {isConnected ? 'Actualizar Credenciales' : 'Conectar'}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
