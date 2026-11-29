'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import toast from 'react-hot-toast';
import {
  mockJugadores,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import { FiCheck, FiX, FiPlus, FiCalendar } from 'react-icons/fi';

const LineChart = dynamic(() => import('@/components/charts/LineChart'), { ssr: false });

export default function MiProgresoPage() {
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [nuevoPeso, setNuevoPeso] = useState('');

  useEffect(() => {
    setJugadores(getStoredData('jugadores', mockJugadores));
  }, []);

  const jugador = jugadores[0];

  const guardarPeso = (e) => {
    e.preventDefault();
    if (!nuevoPeso || isNaN(nuevoPeso)) {
      toast.error('Por favor ingresá un peso válido');
      return;
    }

    const registro = {
      fecha: new Date().toLocaleDateString('es-AR'),
      peso: Number(Number(nuevoPeso).toFixed(1)),
    };

    const updatedHistorial = [...(jugador.historialPeso || []), registro];
    const updatedJugador = {
      ...jugador,
      peso_kg: registro.peso,
      historialPeso: updatedHistorial,
    };

    const updatedList = jugadores.map((j) => (j.id === jugador.id ? updatedJugador : j));
    setJugadores(updatedList);
    saveStoredData('jugadores', updatedList);
    setNuevoPeso('');
    toast.success('¡Peso guardado correctamente!');
  };

  const fechasPeso = jugador.historialPeso?.map((h) => h.fecha) || [];
  const valoresPeso = jugador.historialPeso?.map((h) => h.peso) || [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Mi Progreso Personal
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Historial de entrenamientos completados y seguimiento de tu peso
        </p>
      </div>

      {/* Cargar Peso Hoy */}
      <Card title="⚖️ Registrar Mi Peso de Hoy (Opcional)" subtitle="Llevá el control de tu peso semana a semana">
        <form onSubmit={guardarPeso} className="flex flex-col sm:flex-row items-end gap-3 max-w-md">
          <div className="w-full">
            <Input
              label="Peso Actual (kg)"
              type="number"
              step="0.1"
              placeholder="Ej: 71.5"
              value={nuevoPeso}
              onChange={(e) => setNuevoPeso(e.target.value)}
              required
            />
          </div>
          <Button type="submit" icon={<FiPlus />} className="w-full sm:w-auto whitespace-nowrap">
            Guardar Peso
          </Button>
        </form>
      </Card>

      {/* Único gráfico simple: Línea de peso */}
      {fechasPeso.length > 1 && (
        <LineChart
          labels={fechasPeso}
          datasets={[
            {
              label: 'Peso corporal (kg)',
              data: valoresPeso,
              color: 'blue',
            },
          ]}
          title="📈 Evolución de Mi Peso"
          subtitle="Variación en los últimos pesajes"
          yAxisLabel="kg"
        />
      )}

      {/* Historial de Entrenamientos Completados */}
      <Card title="✔ Historial de Entrenamientos Realizados" subtitle="Sesiones registradas con el club">
        {jugador.historialEntrenamientos && jugador.historialEntrenamientos.length > 0 ? (
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {jugador.historialEntrenamientos.map((h) => (
              <div key={h.id} className="py-3.5 flex items-center justify-between text-xs sm:text-sm">
                <div>
                  <h4 className="font-bold text-slate-900 dark:text-white">{h.rutina}</h4>
                  <span className="text-[11px] text-slate-400">Fecha: {h.fecha}</span>
                </div>
                <div>
                  {h.completado ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-emerald-200 dark:border-emerald-800">
                      <FiCheck className="w-3.5 h-3.5" /> Completado
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-xs border border-rose-200 dark:border-rose-800">
                      <FiX className="w-3.5 h-3.5" /> No completado
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-6 text-center">
            Aún no tenés entrenamientos registrados.
          </p>
        )}
      </Card>
    </div>
  );
}
