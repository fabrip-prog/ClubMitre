'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import { FiPlus, FiTrash2 } from 'react-icons/fi';
import { mockJugadores } from '@/data/mockData';

export default function RoutineForm({ onSubmit, onCancel }) {
  const [nombre, setNombre] = useState('');
  const [nota, setNota] = useState('');
  const [asignacionTipo, setAsignacionTipo] = useState('plantel'); // 'plantel' | 'categoria' | 'jugador'
  const [asignacionDestino, setAsignacionDestino] = useState('Todo el Plantel');

  const [ejercicios, setEjercicios] = useState([
    { id: '1', nombre: 'Sentadillas', series: 3, reps: '10', nota: 'Espalda recta' },
    { id: '2', nombre: 'Piques cortos (20 mts)', series: 4, reps: '1 pasada', nota: 'Intensidad alta' },
  ]);

  const agregarEjercicio = () => {
    setEjercicios([
      ...ejercicios,
      { id: Date.now().toString(), nombre: '', series: 3, reps: '10', nota: '' },
    ]);
  };

  const eliminarEjercicio = (index) => {
    setEjercicios(ejercicios.filter((_, i) => i !== index));
  };

  const actualizarEjercicio = (index, campo, valor) => {
    const copia = [...ejercicios];
    copia[index][campo] = valor;
    setEjercicios(copia);
  };

  const handleTipoChange = (tipo) => {
    setAsignacionTipo(tipo);
    if (tipo === 'plantel') setAsignacionDestino('Todo el Plantel');
    if (tipo === 'categoria') setAsignacionDestino('Primera División');
    if (tipo === 'jugador') setAsignacionDestino(mockJugadores[0]?.nombre_completo || 'Jugador 1');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!nombre.trim()) return;
    onSubmit({
      nombre,
      nota,
      asignacionTipo,
      asignacionDestino,
      ejercicios: ejercicios.filter((ej) => ej.nombre.trim() !== ''),
      fechaCreacion: new Date().toLocaleDateString('es-AR'),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <Input
          label="Nombre de la Rutina"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
          placeholder="Ej: Rutina de Fuerza y Velocidad"
          required
        />
      </div>

      {/* Asignación simple: Todo el plantel, categoría o jugador */}
      <div>
        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
          ¿A quién se asigna la rutina?
        </label>
        <div className="grid grid-cols-3 gap-2 mb-3">
          <button
            type="button"
            onClick={() => handleTipoChange('plantel')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
              asignacionTipo === 'plantel'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
            }`}
          >
            👥 Todo el Plantel
          </button>
          <button
            type="button"
            onClick={() => handleTipoChange('categoria')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
              asignacionTipo === 'categoria'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
            }`}
          >
            🏆 Por Categoría
          </button>
          <button
            type="button"
            onClick={() => handleTipoChange('jugador')}
            className={`py-2 px-3 rounded-xl text-xs font-bold border transition-all ${
              asignacionTipo === 'jugador'
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-800'
            }`}
          >
            👤 Un Jugador
          </button>
        </div>

        {asignacionTipo === 'categoria' && (
          <select
            value={asignacionDestino}
            onChange={(e) => setAsignacionDestino(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
          >
            <option value="Primera División">Primera División</option>
            <option value="Reserva">Reserva</option>
            <option value="Sub-17">Sub-17</option>
          </select>
        )}

        {asignacionTipo === 'jugador' && (
          <select
            value={asignacionDestino}
            onChange={(e) => setAsignacionDestino(e.target.value)}
            className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
          >
            {mockJugadores.map((j) => (
              <option key={j.id} value={j.nombre_completo}>
                #{j.numero_camiseta} {j.nombre_completo} ({j.categoria})
              </option>
            ))}
          </select>
        )}
      </div>

      <Input
        label="Nota o recomendación opcional para el jugador"
        type="textarea"
        rows={2}
        value={nota}
        onChange={(e) => setNota(e.target.value)}
        placeholder="Ej: Tomar 1 minuto de pausa entre series y elongar bien al terminar."
      />

      {/* Lista de ejercicios simple */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
            Lista de Ejercicios ({ejercicios.length})
          </label>
          <Button type="button" size="sm" variant="outline" icon={<FiPlus />} onClick={agregarEjercicio}>
            Añadir Ejercicio
          </Button>
        </div>

        <div className="space-y-3">
          {ejercicios.map((ej, idx) => (
            <div
              key={idx}
              className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={ej.nombre}
                  onChange={(e) => actualizarEjercicio(idx, 'nombre', e.target.value)}
                  placeholder={`Ejercicio ${idx + 1} (ej: Sentadillas, Piques, Planchas...)`}
                  className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-semibold"
                  required
                />
                <button
                  type="button"
                  onClick={() => eliminarEjercicio(idx)}
                  className="p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg"
                  title="Eliminar ejercicio"
                >
                  <FiTrash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500">Series</label>
                  <input
                    type="number"
                    min="1"
                    value={ej.series}
                    onChange={(e) => actualizarEjercicio(idx, 'series', e.target.value)}
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-2 py-1 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500">Repeticiones</label>
                  <input
                    type="text"
                    value={ej.reps}
                    onChange={(e) => actualizarEjercicio(idx, 'reps', e.target.value)}
                    placeholder="Ej: 10, 15, 30 seg..."
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-2 py-1 text-xs"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-slate-500">Nota / Detalle (opcional)</label>
                  <input
                    type="text"
                    value={ej.nota}
                    onChange={(e) => actualizarEjercicio(idx, 'nota', e.target.value)}
                    placeholder="Ej: Sin peso / Con salto"
                    className="w-full bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-2 py-1 text-xs"
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          Guardar y Asignar Rutina
        </Button>
      </div>
    </form>
  );
}
