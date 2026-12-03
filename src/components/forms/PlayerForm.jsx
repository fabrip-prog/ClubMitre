'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import DivisionSelector from '@/components/forms/DivisionSelector';
import { getDivisionInfo } from '@/data/mockData';
import { divisionPrincipal, validarDivisiones } from '@/lib/divisiones';
import toast from 'react-hot-toast';

// Compartido con el alta de integrantes (Administración)
export const POSICIONES = [
  { value: 'Arquero', label: '🧤 Arquero' },
  { value: 'Defensor Central', label: '🛡️ Defensor Central' },
  { value: 'Lateral Derecho', label: '⚡ Lateral Derecho' },
  { value: 'Lateral Izquierdo', label: '⚡ Lateral Izquierdo' },
  { value: 'Mediocampista', label: '🧠 Mediocampista' },
  { value: 'Extremo', label: '💨 Extremo' },
  { value: 'Delantero Centro', label: '⚽ Delantero Centro' },
];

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

  const handleSubmit = (e) => {
    e.preventDefault();
    const errorDivisiones = validarDivisiones(divisionesSeleccionadas);
    if (errorDivisiones) {
      toast.error(errorDivisiones);
      return;
    }

    const principal = divisionPrincipal(divisionesSeleccionadas);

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
          options={POSICIONES}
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
      <DivisionSelector value={divisionesSeleccionadas} onChange={setDivisionesSeleccionadas} />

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
