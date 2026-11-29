'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import toast from 'react-hot-toast';
import {
  mockRutinasIniciales,
  mockJugadores,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import { FiCheck, FiSave, FiCheckCircle } from 'react-icons/fi';

export default function MisRutinasPage() {
  const [rutinas, setRutinas] = useState(mockRutinasIniciales);
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [rutinaActiva, setRutinaActiva] = useState(mockRutinasIniciales[0]);
  const [checks, setChecks] = useState({});
  const [guardadoHoy, setGuardadoHoy] = useState(false);

  useEffect(() => {
    const listR = getStoredData('rutinas', mockRutinasIniciales);
    const listJ = getStoredData('jugadores', mockJugadores);
    setRutinas(listR);
    setJugadores(listJ);
    if (listR.length > 0) {
      setRutinaActiva(listR[0]);
      // Cargar checks iniciales
      const initChecks = {};
      listR[0]?.ejercicios?.forEach((ej, idx) => {
        initChecks[idx] = idx < 2; // Por defecto 2 listos como ejemplo
      });
      setChecks(initChecks);
    }
  }, []);

  const toggleEjercicio = (index) => {
    setChecks((prev) => ({
      ...prev,
      [index]: !prev[index],
    }));
  };

  const totalEjercicios = rutinaActiva?.ejercicios?.length || 0;
  const completados = Object.values(checks).filter(Boolean).length;

  const guardarEntrenamiento = () => {
    const jugador = jugadores[0];
    const nuevaSesion = {
      id: Date.now().toString(),
      fecha: new Date().toLocaleDateString('es-AR'),
      rutina: rutinaActiva.nombre,
      completado: true,
    };

    const updatedJugador = {
      ...jugador,
      historialEntrenamientos: [nuevaSesion, ...(jugador.historialEntrenamientos || [])],
    };

    const updatedList = jugadores.map((j) => (j.id === jugador.id ? updatedJugador : j));
    setJugadores(updatedList);
    saveStoredData('jugadores', updatedList);
    setGuardadoHoy(true);
    toast.success('¡Entrenamiento registrado! El preparador físico ya puede ver tu cumplimiento.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Mis Rutinas Asignadas
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Tildá los ejercicios a medida que los vas completando desde tu celular
        </p>
      </div>

      {/* Selector si hay más de una rutina */}
      {rutinas.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {rutinas.map((r) => (
            <button
              key={r.id}
              onClick={() => {
                setRutinaActiva(r);
                setGuardadoHoy(false);
                const initChecks = {};
                r.ejercicios?.forEach((_, idx) => {
                  initChecks[idx] = false;
                });
                setChecks(initChecks);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                rutinaActiva?.id === r.id
                  ? 'bg-blue-600 text-white shadow-md'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              {r.nombre}
            </button>
          ))}
        </div>
      )}

      {rutinaActiva ? (
        <div className="space-y-5">
          {/* Card de Progreso de la Rutina */}
          <Card>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
              <div>
                <span className="text-xs font-bold uppercase text-blue-600">Sesión Actual</span>
                <h2 className="text-lg font-black text-slate-900 dark:text-white">
                  {rutinaActiva.nombre}
                </h2>
                {rutinaActiva.nota && (
                  <p className="text-xs text-slate-500 italic mt-1">"{rutinaActiva.nota}"</p>
                )}
              </div>
              <Badge variant={completados === totalEjercicios ? 'success' : 'info'}>
                {completados} de {totalEjercicios} ejercicios realizados
              </Badge>
            </div>
            <ProgressBar value={completados} max={totalEjercicios} color="blue" />
          </Card>

          {/* Lista de Ejercicios interactiva con casillas táctiles grandes */}
          <div className="space-y-3">
            {rutinaActiva.ejercicios?.map((ej, idx) => {
              const estaHecho = !!checks[idx];

              return (
                <div
                  key={idx}
                  onClick={() => toggleEjercicio(idx)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between select-none ${
                    estaHecho
                      ? 'bg-emerald-50/70 dark:bg-emerald-950/20 border-emerald-500/50 shadow-sm'
                      : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 hover:border-blue-500/50'
                  }`}
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-7 h-7 rounded-xl flex items-center justify-center font-bold text-sm transition-all ${
                        estaHecho
                          ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/30'
                          : 'border-2 border-slate-300 dark:border-slate-600 text-transparent'
                      }`}
                    >
                      ✓
                    </div>
                    <div>
                      <h4
                        className={`text-sm sm:text-base font-bold ${
                          estaHecho
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-900 dark:text-white'
                        }`}
                      >
                        {ej.nombre}
                      </h4>
                      <p className="text-xs font-semibold text-blue-600 dark:text-blue-400 mt-0.5">
                        {ej.series} series × {ej.reps}
                      </p>
                      {ej.nota && (
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                          Nota: {ej.nota}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                      estaHecho
                        ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-500'
                    }`}
                  >
                    {estaHecho ? 'Listo' : 'Pendiente'}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Botón de Guardado / Confirmación */}
          <div className="pt-2">
            <Button
              className="w-full py-3.5 text-base shadow-lg shadow-blue-600/25"
              icon={guardadoHoy ? <FiCheckCircle /> : <FiSave />}
              variant={guardadoHoy ? 'secondary' : 'primary'}
              onClick={guardarEntrenamiento}
            >
              {guardadoHoy ? '✔ Entrenamiento Guardado' : 'Guardar y Marcar como Realizado'}
            </Button>
          </div>
        </div>
      ) : (
        <Card className="text-center py-12">
          <p className="text-slate-500 text-sm">No tenés rutinas asignadas en este momento.</p>
        </Card>
      )}
    </div>
  );
}
