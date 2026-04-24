"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { 
  TrendingUp, 
  Users, 
  Calendar, 
  MessageSquare, 
  Bot, 
  ArrowUpRight, 
  Clock,
  CheckCircle2,
  AlertCircle
} from "lucide-react";
import api from "@/lib/api";

const stats = [
  { name: "Citas Agendadas", value: "128", change: "+12%", icon: Calendar, color: "text-primary", bg: "bg-primary/10" },
  { name: "Consultas Agente", value: "452", change: "+24%", icon: MessageSquare, color: "text-accent-violet", bg: "bg-accent-violet/10" },
  { name: "Conversiones", value: "18%", change: "+5%", icon: TrendingUp, color: "text-accent-emerald", bg: "bg-accent-emerald/10" },
  { name: "Certainty Promedio", value: "94%", change: "+2%", icon: Bot, color: "text-accent-amber", bg: "bg-accent-amber/10" },
];

export default function DashboardPage() {
  const [metrics, setMetrics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMetrics = async () => {
      try {
        const response = await api.get("/core/metrics/summary");
        if (response.data.success) {
          setMetrics(response.data.data);
        }
      } catch (error) {
        console.error("Error fetching metrics", error);
      } finally {
        setLoading(false);
      }
    };

    fetchMetrics();
  }, []);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-2xl font-bold">Resumen General</h1>
        <p className="text-slate-500">Bienvenido al centro de operaciones de tu clínica.</p>
      </header>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="glass-card p-6 group"
          >
            <div className="flex items-start justify-between">
              <div className={cn("p-3 rounded-xl", stat.bg)}>
                <stat.icon className={cn("w-6 h-6", stat.color)} />
              </div>
              <span className="flex items-center text-xs font-medium text-accent-emerald">
                {stat.change}
                <ArrowUpRight className="w-3 h-3 ml-1" />
              </span>
            </div>
            <div className="mt-4">
              <p className="text-sm text-slate-500">{stat.name}</p>
              <h3 className="text-2xl font-bold mt-1 group-hover:text-primary transition-colors">
                {stat.value}
              </h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart Section */}
        <div className="lg:col-span-2 glass-card p-6 min-h-[400px] flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-lg font-bold flex items-center gap-2">
              Flujo de Citas
              <span className="text-xs font-normal text-slate-500 bg-white/5 px-2 py-0.5 rounded-full">Últimos 7 días</span>
            </h2>
            <div className="flex gap-2">
              <button className="text-xs px-3 py-1.5 rounded-lg bg-primary/10 text-primary border border-primary/20">Semana</button>
              <button className="text-xs px-3 py-1.5 rounded-lg hover:bg-white/5 text-slate-400">Mes</button>
            </div>
          </div>
          
          <div className="flex-1 flex items-center justify-center border border-dashed border-white/5 rounded-2xl">
            <div className="text-center">
              <TrendingUp className="w-12 h-12 text-slate-700 mx-auto mb-4" />
              <p className="text-slate-500 text-sm italic">Visualización de métricas en desarrollo...</p>
            </div>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="glass-card p-6">
          <h2 className="text-lg font-bold mb-6">Actividad Reciente</h2>
          <div className="space-y-6">
            {[
              { type: 'appointment', text: 'Nueva cita: Limpieza Dental', user: 'Juan Pérez', time: 'hace 5 min', icon: CheckCircle2, iconColor: 'text-accent-emerald' },
              { type: 'agent', text: 'AmalIA respondió consulta', user: 'Maria G.', time: 'hace 12 min', icon: Bot, iconColor: 'text-primary' },
              { type: 'takeover', text: 'Intervención humana solicitada', user: 'Carlos R.', time: 'hace 45 min', icon: AlertCircle, iconColor: 'text-accent-amber' },
              { type: 'cancellation', text: 'Cita cancelada por paciente', user: 'Lucía M.', time: 'hace 1 hora', icon: Clock, iconColor: 'text-accent-rose' },
            ].map((item, i) => (
              <div key={i} className="flex gap-4 group">
                <div className="mt-1">
                  <item.icon className={cn("w-5 h-5", item.iconColor)} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{item.text}</p>
                  <p className="text-xs text-slate-500 mt-1">{item.user} • {item.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-8 py-2 text-xs font-medium text-primary hover:bg-primary/5 rounded-lg transition-all">
            Ver toda la actividad
          </button>
        </div>
      </div>
    </div>
  );
}

// Helper function for class names
function cn(...inputs: any[]) {
  return inputs.filter(Boolean).join(" ");
}
