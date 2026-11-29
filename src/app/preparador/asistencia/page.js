'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import { mockJugadores } from '@/data/mockData';
import { FiCheck, FiX, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function AsistenciaPage() {
  const [fecha, setFecha] = useState(new Date().toISOString().split('T')[0]);
  const [asistencias, setAsistencias] = useState(
    mockJugadores.reduce((acc, j) => ({
      ...acc,
      [j.id]: { presente: true, tarde: false },
    }), {})
  );

  const togglePresente = (id) => {
    setAsistencias(prev => ({
      ...prev,
      [id]: { ...prev[id], presente: !prev[id].presente },
    }));
  };

  const toggleTarde = (id) => {
    setAsistencias(prev => ({
      ...prev,
      [id]: { ...prev[id], tarde: !prev[id].tarde },
    }));
  };

  const guardar = () => {
    toast.success('¡Control de asistencia del día guardado con éxito!');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Control Diario de Asistencia
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Registro de puntualidad y presentismo a las sesiones de entrenamiento
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="date"
            value={fecha}
            onChange={(e) => setFecha(e.target.value)}
            className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-bold"
          />
          <Button onClick={guardar}>Guardar Asistencia</Button>
        </div>
      </div>

      <Card title={`Sesión del día: ${fecha}`} subtitle="Marcar presentes y demoras">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                <th className="pb-3">Jugador</th>
                <th className="pb-3">Posición</th>
                <th className="pb-3 text-center">Presentismo</th>
                <th className="pb-3 text-center">Puntualidad</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {mockJugadores.map((j) => {
                const estado = asistencias[j.id];
                return (
                  <tr key={j.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 font-bold text-slate-900 dark:text-white">
                      #{j.numero_camiseta} {j.nombre_completo}
                    </td>
                    <td className="py-3 text-slate-500">{j.posicion}</td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => togglePresente(j.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                          estado.presente
                            ? 'bg-emerald-500 text-white'
                            : 'bg-rose-500 text-white'
                        }`}
                      >
                        {estado.presente ? '✓ Presente' : '✕ Ausente'}
                      </button>
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => toggleTarde(j.id)}
                        className={`px-3 py-1.5 rounded-xl font-bold text-xs transition-colors ${
                          estado.tarde
                            ? 'bg-amber-500 text-white'
                            : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {estado.tarde ? '⏰ Tarde' : 'En Horario'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
