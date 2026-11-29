'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { mockDivisiones, getDivisionInfo } from '@/data/mockData';
import { FiCheck, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PlayerForm({ initialData = null, onSubmit, onCancel }) {
  // Inicializar divisiones seleccionadas
  const getInitialDivisiones = () => {
    if (initialData?.divisiones && initialData.divisiones.length > 0) {
      return initialData.divisiones;
    }
    // Si viene del modelo anterior con campo único 'division' o 'categoria'
    const nombreDiv = initialData?.division || initialData?.categoria || 'Primera';
    const info = getDivisionInfo(nombreDiv);
    return [{ division_id: info.id, nombre: info.nombre, es_principal: true }];
  };

  const [divisionesSeleccionadas, setDivisionesSeleccionadas] = useState(getInitialDivisiones);

  const [formData, setFormData] = useState({
    nombre: initialData?.nombre || '',
    apellido: initialData?.apellido || '',
    numero_camiseta: initialData?.numero_camiseta || '',
    posicion: initialData?.posicion || 'Mediocampista',
    edad: initialData?.edad || '',
    altura_cm: initialData?.altura_cm || '',
    peso_kg: initialData?.peso_kg || '',
    pierna_habil: initialData?.pierna_habil || 'Derecha',
    estado: initialData?.estado || 'activo',
    contacto_emergencia: initialData?.contacto_emergencia || '',
    datos_medicos: initialData?.datos_medicos || '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Toggle de pertenencia a una división
  const toggleDivision = (div) => {
    const existe = divisionesSeleccionadas.some((d) => d.division_id === div.id);

    if (existe) {
      // Si intenta desmarcar la única división que tiene, avisar
      if (divisionesSeleccionadas.length === 1) {
        toast.error('El jugador debe pertenecer al menos a una división.');
        return;
      }
      const filtradas = divisionesSeleccionadas.filter((d) => d.division_id !== div.id);
      // Si sacó la que era principal, asignar la primera que queda como principal
      const tienePrincipal = filtradas.some((d) => d.es_principal);
      if (!tienePrincipal && filtradas.length > 0) {
        filtradas[0].es_principal = true;
      }
      setDivisionesSeleccionadas(filtradas);
    } else {
      // Agregar nueva división (si es la primera, es principal, sino secundaria)
      const esPrimera = divisionesSeleccionadas.length === 0;
      setDivisionesSeleccionadas([
        ...divisionesSeleccionadas,
        { division_id: div.id, nombre: div.nombre, es_principal: esPrimera },
      ]);
    }
  };

  // Marcar una división como principal
  const marcarPrincipal = (divId) => {
    setDivisionesSeleccionadas((prev) =>
      prev.map((d) => ({
        ...d,
        es_principal: d.division_id === divId,
      }))
    );
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (divisionesSeleccionadas.length === 0) {
      toast.error('Seleccioná al menos una división para el jugador.');
      return;
    }

    const principal = divisionesSeleccionadas.find((d) => d.es_principal) || divisionesSeleccionadas[0];

    onSubmit({
      ...formData,
      divisiones: divisionesSeleccionadas,
      // Retrocompatibilidad con vistas que lean division única
      division: principal.nombre,
      categoria: principal.nombre,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Nombre"
          name="nombre"
          value={formData.nombre}
          onChange={handleChange}
          placeholder="Ej: Marcos"
          required
        />
        <Input
          label="Apellido"
          name="apellido"
          value={formData.apellido}
          onChange={handleChange}
          placeholder="Ej: Sánchez"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          label="Dorsal (N° Camiseta)"
          name="numero_camiseta"
          type="number"
          value={formData.numero_camiseta}
          onChange={handleChange}
          placeholder="Ej: 8"
          required
        />
        <Select
          label="Posición"
          name="posicion"
          value={formData.posicion}
          onChange={handleChange}
          options={[
            { value: 'Arquero', label: '🧤 Arquero' },
            { value: 'Defensor Central', label: '🛡️ Defensor Central' },
            { value: 'Lateral Derecho', label: '⚡ Lateral Derecho' },
            { value: 'Lateral Izquierdo', label: '⚡ Lateral Izquierdo' },
            { value: 'Mediocampista', label: '🧠 Mediocampista' },
            { value: 'Extremo', label: '💨 Extremo' },
            { value: 'Delantero Centro', label: '⚽ Delantero Centro' },
          ]}
        />
        <Select
          label="Pierna Hábil"
          name="pierna_habil"
          value={formData.pierna_habil}
          onChange={handleChange}
          options={[
            { value: 'Derecha', label: 'Derecha' },
            { value: 'Izquierda', label: 'Izquierda' },
            { value: 'Ambas', label: 'Ambidiestro' },
          ]}
        />
      </div>

      {/* SELECTOR MÚLTIPLE DE DIVISIONES CON DESIGNACIÓN DE PRINCIPAL */}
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
          {mockDivisiones.map((div) => {
            const seleccionada = divisionesSeleccionadas.find((d) => d.division_id === div.id);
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
                  onClick={() => toggleDivision(div)}
                  className="flex items-center justify-between cursor-pointer select-none"
                >
                  <span className="text-xs font-bold text-slate-900 dark:text-white">
                    {div.nombre}
                  </span>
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
                      onClick={() => marcarPrincipal(div.id)}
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

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          label="Edad (años)"
          name="edad"
          type="number"
          value={formData.edad}
          onChange={handleChange}
          placeholder="Ej: 21"
        />
        <Input
          label="Altura (cm)"
          name="altura_cm"
          type="number"
          value={formData.altura_cm}
          onChange={handleChange}
          placeholder="Ej: 174"
        />
        <Input
          label="Peso (kg)"
          name="peso_kg"
          type="number"
          step="0.1"
          value={formData.peso_kg}
          onChange={handleChange}
          placeholder="Ej: 71.5"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Contacto de Emergencia"
          name="contacto_emergencia"
          value={formData.contacto_emergencia}
          onChange={handleChange}
          placeholder="Teléfono y parentesco"
        />
        <Select
          label="Disponibilidad"
          name="estado"
          value={formData.estado}
          onChange={handleChange}
          options={[
            { value: 'activo', label: '🟢 Disponible' },
            { value: 'lesionado', label: '🔴 No disponible / Lesionado' },
          ]}
        />
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          Guardar Jugador
        </Button>
      </div>
    </form>
  );
}
