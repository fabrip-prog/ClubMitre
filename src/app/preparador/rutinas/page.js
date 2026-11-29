'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import RoutineForm from '@/components/forms/RoutineForm';
import {
  mockRutinasIniciales,
  mockJugadores,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import { FiPlus, FiTrash2, FiCheck, FiX, FiUsers, FiClipboard } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function RutinasPage() {
  const [rutinas, setRutinas] = useState(mockRutinasIniciales);
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vistaActiva, setVistaActiva] = useState('rutinas'); // 'rutinas' | 'cumplimiento'

  useEffect(() => {
    setRutinas(getStoredData('rutinas', mockRutinasIniciales));
    setJugadores(getStoredData('jugadores', mockJugadores));
  }, []);

  const handleCreateRoutine = (nueva) => {
    const rutinaCreada = {
      ...nueva,
      id: Date.now().toString(),
    };
    const updated = [rutinaCreada, ...rutinas];
    setRutinas(updated);
    saveStoredData('rutinas', updated);
    setIsModalOpen(false);
    toast.success('¡Rutina creada y asignada con éxito!');
  };

  const eliminarRutina = (id) => {
    const updated = rutinas.filter((r) => r.id !== id);
    setRutinas(updated);
    saveStoredData('rutinas', updated);
    toast.success('Rutina eliminada');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Rutinas y Control de Entrenamientos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Crear rutinas simples y verificar qué jugadores las completaron
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={<FiPlus />}>
          Crear Nueva Rutina
        </Button>
      </div>

      {/* Selector de Vista: Rutinas o Control de Cumplimiento */}
      <div className="flex items-center gap-2 border-b border-slate-200 dark:border-slate-800 pb-3">
        <button
          onClick={() => setVistaActiva('rutinas')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            vistaActiva === 'rutinas'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <FiClipboard className="w-4 h-4" />
          <span>Rutinas Creadas ({rutinas.length})</span>
        </button>

        <button
          onClick={() => setVistaActiva('cumplimiento')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
            vistaActiva === 'cumplimiento'
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/25'
              : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800'
          }`}
        >
          <FiUsers className="w-4 h-4" />
          <span>Control de Cumplimiento (✔ / ✘)</span>
        </button>
      </div>

      {/* VISTA 1: LISTADO DE RUTINAS */}
      {vistaActiva === 'rutinas' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {rutinas.map((r) => (
            <Card key={r.id} className="flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-[11px] font-bold text-slate-400">Asignada a:</span>
                    <Badge variant="info" className="ml-2">
                      {r.asignacionDestino || 'Todo el Plantel'}
                    </Badge>
                    <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                      {r.nombre}
                    </h3>
                  </div>
                  <button
                    onClick={() => eliminarRutina(r.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-500 rounded-lg transition-colors"
                    title="Eliminar rutina"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>

                {r.nota && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 italic mb-4 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    "{r.nota}"
                  </p>
                )}

                <div className="space-y-2 mb-4">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                    Ejercicios ({r.ejercicios?.length || 0}):
                  </h4>
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {r.ejercicios?.map((ej, idx) => (
                      <div key={idx} className="py-2 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {idx + 1}. {ej.nombre}
                        </span>
                        <div className="text-right">
                          <span className="text-blue-600 dark:text-blue-400 font-bold">
                            {ej.series} series × {ej.reps}
                          </span>
                          {ej.nota && <span className="block text-[10px] text-slate-400">{ej.nota}</span>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
                <span>Fecha: {r.fechaCreacion || 'Reciente'}</span>
                <span className="text-emerald-600 font-bold">✔ Activa</span>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* VISTA 2: CONTROL DE CUMPLIMIENTO SIMPLE (✔ / ✘) */}
      {vistaActiva === 'cumplimiento' && (
        <Card title="Estado de Cumplimiento de Entrenamientos" subtitle="Ver qué jugadores completaron o no la rutina asignada">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold">
                  <th className="pb-3">Jugador</th>
                  <th className="pb-3">Categoría / División</th>
                  <th className="pb-3">Última Sesión</th>
                  <th className="pb-3 text-center">Estado</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {jugadores.map((j) => {
                  const ultimaSesion = j.historialEntrenamientos?.[0];
                  const completo = ultimaSesion?.completado;

                  return (
                    <tr key={j.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                      <td className="py-3 font-bold text-slate-900 dark:text-white">
                        #{j.numero_camiseta} {j.nombre_completo}
                      </td>
                      <td className="py-3 text-slate-500">
                        {j.categoria} • {j.division}
                      </td>
                      <td className="py-3 text-slate-600 dark:text-slate-300">
                        {ultimaSesion ? (
                          <>
                            <span>{ultimaSesion.rutina}</span>
                            <span className="block text-[10px] text-slate-400">({ultimaSesion.fecha})</span>
                          </>
                        ) : (
                          <span className="text-slate-400">Sin registros</span>
                        )}
                      </td>
                      <td className="py-3 text-center">
                        {ultimaSesion ? (
                          completo ? (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-emerald-200 dark:border-emerald-800">
                              <FiCheck className="w-3.5 h-3.5" /> Completó
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-xs border border-rose-200 dark:border-rose-800">
                              <FiX className="w-3.5 h-3.5" /> No completó
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400 text-xs">-</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* Modal Nueva Rutina */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Crear y Asignar Nueva Rutina" size="lg">
        <RoutineForm onSubmit={handleCreateRoutine} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}
