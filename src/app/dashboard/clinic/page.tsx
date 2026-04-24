"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Plus, Search, Edit2, Trash2, Shield, Activity, DollarSign, UserCog } from "lucide-react";
import api from "@/lib/api";

interface Treatment {
  id: string;
  name: string;
  category: string;
  duration_avg_min: number;
  active: boolean;
  offers?: any[];
}

export default function ClinicKnowledgePage() {
  const [treatments, setTreatments] = useState<Treatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: "", category: "Prevención", duration: 30, price: "" });

  useEffect(() => {
    fetchTreatments();
  }, []);

  const fetchTreatments = async () => {
    try {
      const response = await api.get('/core/treatments');
      if (response.data.success) {
        setTreatments(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching treatments", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await api.post('/core/treatments', {
        name: formData.name,
        category: formData.category,
        duration_avg_min: Number(formData.duration),
        active: true
      });
      if (res.data.success) {
        setIsModalOpen(false);
        fetchTreatments();
        // Option to add price to /offers endpoint could be chained here
      }
    } catch (error) {
      console.error("Error creating treatment", error);
    }
  };

  const handleDelete = async (id: string) => {
    if(!confirm('¿Estás seguro de desactivar este tratamiento?')) return;
    try {
      await api.delete(`/core/treatments/${id}`);
      fetchTreatments();
    } catch (error) {
      console.error("Error deleting treatment", error);
    }
  };

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Base de Conocimientos Clínica</h1>
          <p className="text-slate-500 text-sm mt-1">Configura las reglas de negocio y tratamientos. AmalIA usará esta información.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Info Cards */}
        <div className="glass-card p-6 border-l-2 border-l-primary flex gap-4">
          <div className="p-3 bg-primary/10 rounded-xl h-fit">
            <Shield className="w-6 h-6 text-primary" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-200">El RAG Global protege el protocolo</h3>
            <p className="text-xs text-slate-400 mt-2">
              Las descripciones médicas, indicaciones y post-cuidados provienen de la Enciclopedia Odontológica (RAG). Solo necesitas definir qué tratamientos haces y cuánto cuestan.
            </p>
          </div>
        </div>
      </div>

      {/* CRUD Treatments */}
      <div className="glass-card overflow-hidden border border-white/5">
        <div className="p-6 border-b border-white/5 flex items-center justify-between bg-surface-50">
          <div>
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" /> Tratamientos Activos
            </h2>
            <p className="text-sm text-slate-500">Lo que el Agente puede ofrecer al paciente.</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="btn-primary py-2 text-sm"
          >
            <Plus className="w-4 h-4" /> Nuevo Tratamiento
          </button>
        </div>

        <div className="p-4 bg-surface-50 border-b border-white/5 flex gap-4">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Buscar tratamientos..." 
              className="w-full input-field pl-9"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-slate-400 uppercase bg-white/5 border-b border-white/5">
              <tr>
                <th className="px-6 py-4 font-medium">Nombre y Categoría</th>
                <th className="px-6 py-4 font-medium">Duración Promedio</th>
                <th className="px-6 py-4 font-medium text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr><td colSpan={3} className="text-center py-8 text-slate-500">Cargando...</td></tr>
              ) : treatments.length === 0 ? (
                <tr><td colSpan={3} className="text-center py-8 text-slate-500">No hay tratamientos configurados.</td></tr>
              ) : (
                treatments.map((t) => (
                  <tr key={t.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-200">{t.name}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{t.category}</div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="flex items-center gap-1 text-slate-300">
                        <Clock className="w-3 h-3 text-slate-500" /> {t.duration_avg_min} min
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-50 group-hover:opacity-100 transition-opacity">
                        <button className="p-2 hover:bg-white/10 rounded-lg text-slate-400 hover:text-white transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button 
                          onClick={() => handleDelete(t.id)}
                          className="p-2 hover:bg-accent-rose/10 rounded-lg text-slate-400 hover:text-accent-rose transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Add Treatment */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="glass-card w-full max-w-lg p-6 border border-white/10 shadow-2xl"
          >
            <h2 className="text-lg font-bold mb-4">Agregar Tratamiento</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="text-sm text-slate-400 mb-1 block">Nombre del Tratamiento</label>
                <input required type="text" className="input-field w-full" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} placeholder="Ej: Limpieza Profunda" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Categoría</label>
                  <select className="input-field w-full appearance-none" value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
                    <option>Prevención</option>
                    <option>Ortodoncia</option>
                    <option>Cirugía</option>
                    <option>Estética</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm text-slate-400 mb-1 block">Duración (min)</label>
                  <input required type="number" className="input-field w-full" value={formData.duration} onChange={e => setFormData({...formData, duration: Number(e.target.value)})} />
                </div>
              </div>
              <div className="pt-4 flex justify-end gap-3 border-t border-white/10 mt-6">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Cancelar</button>
                <button type="submit" className="btn-primary text-sm">Guardar Tratamiento</button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
}
