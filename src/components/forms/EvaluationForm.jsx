'use client';

import { useState } from 'react';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import { mockJugadores } from '@/data/mockData';

export default function EvaluationForm({ onSubmit, onCancel }) {
  const [formData, setFormData] = useState({
    jugador_id: mockJugadores[0].id,
    salto_cm: '',
    sprint_20m: '',
    sprint_30m: '',
    cooper_m: '',
    fuerza_kg: '',
    peso_kg: '',
    grasa: '',
  });

  const handleChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <Select
        label="Seleccionar Jugador del Plantel"
        name="jugador_id"
        value={formData.jugador_id}
        onChange={handleChange}
        options={mockJugadores.map(j => ({
          value: j.id,
          label: `#${j.numero_camiseta} ${j.nombre_completo} (${j.posicion})`,
        }))}
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <Input
          label="Salto Vertical CMJ (cm)"
          name="salto_cm"
          type="number"
          step="0.1"
          value={formData.salto_cm}
          onChange={handleChange}
          placeholder="Ej: 44.5"
          required
        />
        <Input
          label="Sprint 20m (segundos)"
          name="sprint_20m"
          type="number"
          step="0.01"
          value={formData.sprint_20m}
          onChange={handleChange}
          placeholder="Ej: 2.92"
        />
        <Input
          label="Sprint 30m Lanzado (s)"
          name="sprint_30m"
          type="number"
          step="0.01"
          value={formData.sprint_30m}
          onChange={handleChange}
          placeholder="Ej: 3.95"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Test de Cooper (metros recorridos)"
          name="cooper_m"
          type="number"
          value={formData.cooper_m}
          onChange={handleChange}
          placeholder="Ej: 3250"
          required
        />
        <Input
          label="1RM Sentadilla / Fuerza Máx (kg)"
          name="fuerza_kg"
          type="number"
          value={formData.fuerza_kg}
          onChange={handleChange}
          placeholder="Ej: 115"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Input
          label="Peso al momento del test (kg)"
          name="peso_kg"
          type="number"
          step="0.1"
          value={formData.peso_kg}
          onChange={handleChange}
          placeholder="Ej: 72.0"
        />
        <Input
          label="Porcentaje de Grasa Estimado (%)"
          name="grasa"
          type="number"
          step="0.1"
          value={formData.grasa}
          onChange={handleChange}
          placeholder="Ej: 10.2"
        />
      </div>

      <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
        <Button type="button" variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" variant="primary">
          Guardar Evaluación
        </Button>
      </div>
    </form>
  );
}
