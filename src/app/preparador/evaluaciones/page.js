'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import EvaluationForm from '@/components/forms/EvaluationForm';
import { mockJugadores } from '@/data/mockData';
import { FiPlus, FiActivity, FiTrendingUp } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const mockEvaluaciones = [
  {
    id: '1',
    jugador_id: '1',
    jugador_nombre: 'Facundo Juárez',
    fecha: '15/05/2026',
    salto_cm: 45.2,
    sprint_20m: 2.85,
    sprint_30m: 3.89,
    cooper_m: 3350,
    fuerza_kg: 120,
    peso_kg: 71.5,
    grasa: 9.8,
  },
  {
    id: '2',
    jugador_id: '2',
    jugador_nombre: 'Marcos Sánchez',
    fecha: '15/05/2026',
    salto_cm: 39.0,
    sprint_20m: 3.05,
    sprint_30m: 4.15,
    cooper_m: 3450,
    fuerza_kg: 105,
    peso_kg: 75.0,
    grasa: 10.1,
  },
  {
    id: '3',
    jugador_id: '3',
    jugador_nombre: 'Gonzalo Albarracín',
    fecha: '15/05/2026',
    salto_cm: 43.5,
    sprint_20m: 3.08,
    sprint_30m: 4.18,
    cooper_m: 3100,
    fuerza_kg: 135,
    peso_kg: 82.0,
    grasa: 11.5,
  },
];

export default function EvaluacionesPage() {
  const [evaluaciones, setEvaluaciones] = useState(mockEvaluaciones);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateEval = (nueva) => {
    const jugador = mockJugadores.find(j => j.id === nueva.jugador_id) || mockJugadores[0];
    const registro = {
      ...nueva,
      id: (evaluaciones.length + 1).toString(),
      jugador_nombre: jugador.nombre_completo,
      fecha: new Date().toLocaleDateString('es-AR'),
    };
    setEvaluaciones([registro, ...evaluaciones]);
    setIsModalOpen(false);
    toast.success(`¡Test físico registrado para ${jugador.nombre_completo}!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Tests y Evaluaciones Físicas
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Registro de salto vertical (CMJ), sprint 20-30m, test de Cooper y fuerza máxima (1RM)
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={<FiPlus />}>
          Nuevo Test Físico
        </Button>
      </div>

      {/* Tabla de Evaluaciones */}
      <Card title="Historial de Evaluaciones del Plantel" subtitle="Últimas pruebas físicas registradas">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                <th className="pb-3">Fecha</th>
                <th className="pb-3">Jugador</th>
                <th className="pb-3">Salto (CMJ)</th>
                <th className="pb-3">Sprint 20m</th>
                <th className="pb-3">Sprint 30m</th>
                <th className="pb-3">Cooper</th>
                <th className="pb-3">1RM Sentadilla</th>
                <th className="pb-3">% Grasa</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60">
              {evaluaciones.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 font-semibold text-slate-500 dark:text-slate-400">{e.fecha}</td>
                  <td className="py-3 font-bold text-slate-900 dark:text-white">{e.jugador_nombre}</td>
                  <td className="py-3 font-semibold text-blue-600 dark:text-blue-400">{e.salto_cm} cm</td>
                  <td className="py-3">{e.sprint_20m} s</td>
                  <td className="py-3 font-bold text-emerald-600 dark:text-emerald-400">{e.sprint_30m} s</td>
                  <td className="py-3 font-semibold">{e.cooper_m} m</td>
                  <td className="py-3">{e.fuerza_kg} kg</td>
                  <td className="py-3">{e.grasa}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Registrar Nueva Evaluación Física" size="lg">
        <EvaluationForm onSubmit={handleCreateEval} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}
