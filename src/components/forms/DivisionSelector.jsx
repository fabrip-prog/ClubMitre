'use client';

import { mockDivisiones } from '@/data/mockData';
import { alternarDivision, marcarPrincipal } from '@/lib/divisiones';
import { FiCheck, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';

// Selector múltiple de divisiones con designación de principal.
// Lo usan PlayerForm (preparador), el alta de integrantes y la edición de
// divisiones en la administración del preparador. Las reglas viven en src/lib/divisiones.js.
// `opciones` permite pasar las divisiones reales de la base (ids UUID) en modo Supabase.
export default function DivisionSelector({ value, onChange, opciones = mockDivisiones }) {
  const toggle = (div) => {
    const { seleccion, error } = alternarDivision(value, div);
    if (error) {
      toast.error(error);
      return;
    }
    onChange(seleccion);
  };

  return (
    <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
      <div>
        <label className="block text-xs font-bold text-slate-800 dark:text-slate-200">
          Divisiones a las que pertenece (puede ser más de una)
        </label>
        <span className="text-[11px] text-slate-500 dark:text-slate-400 block">
          Hacé clic en las divisiones para asignar o quitar. Podés marcar la estrella ⭐ para definir cuál es su división principal.
        </span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {opciones.map((div) => {
          const seleccionada = value.find((d) => d.division_id === div.id);
          const esPrincipal = seleccionada?.es_principal;

          return (
            <div
              key={div.id}
              className={`p-2.5 rounded-xl border flex flex-col justify-between transition-all ${
                seleccionada
                  ? 'bg-white dark:bg-slate-900 border-blue-500 shadow-sm ring-1 ring-blue-500/20'
                  : 'bg-slate-100/70 dark:bg-slate-900/40 border-slate-200 dark:border-slate-800 opacity-60 hover:opacity-100'
              }`}
            >
              <div
                onClick={() => toggle(div)}
                className="flex items-center justify-between cursor-pointer select-none"
              >
                <span className="text-xs font-bold text-slate-900 dark:text-white">{div.nombre}</span>
                <div
                  className={`w-4 h-4 rounded-md flex items-center justify-center text-[10px] font-bold ${
                    seleccionada ? 'bg-blue-600 text-white' : 'border border-slate-400'
                  }`}
                >
                  {seleccionada && <FiCheck />}
                </div>
              </div>

              {seleccionada && (
                <div className="mt-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => onChange(marcarPrincipal(value, div.id))}
                    className={`text-[10px] font-bold flex items-center gap-1 px-1.5 py-0.5 rounded ${
                      esPrincipal
                        ? 'bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300'
                        : 'text-slate-400 hover:text-slate-600'
                    }`}
                  >
                    <FiStar className={esPrincipal ? 'fill-amber-500 text-amber-500' : ''} />
                    {esPrincipal ? 'Principal' : 'Hacer principal'}
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
