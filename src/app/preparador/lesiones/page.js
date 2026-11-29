'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { mockJugadores } from '@/data/mockData';
import { FiPlus, FiAlertTriangle, FiCheckCircle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const mockLesiones = [
  {
    id: '1',
    jugador_nombre: 'Tomás Castro',
    posicion: 'Lateral Derecho',
    tipo: 'Desgarro Miofascial Grado 1',
    zona: 'Isquiotibial Derecho',
    fecha_inicio: '10/05/2026',
    dias_baja: 14,
    gravedad: 'moderada',
    readaptacion: true,
    tratamiento: 'Fisioterapia, descarga manual, trabajo excéntrico submáximo.',
  },
];

export default function LesionesPage() {
  const [lesiones, setLesiones] = useState(mockLesiones);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [nueva, setNueva] = useState({
    jugador_id: mockJugadores[0].id,
    tipo: '',
    zona: 'Isquiotibiales',
    gravedad: 'leve',
    tratamiento: '',
  });

  const handleAlta = (id) => {
    setLesiones(lesiones.filter(l => l.id !== id));
    toast.success('¡Jugador dado de alta médica y retornado al plantel!');
  };

  const handleCreate = (e) => {
    e.preventDefault();
    const jugador = mockJugadores.find(j => j.id === nueva.jugador_id) || mockJugadores[0];
    const registro = {
      id: Date.now().toString(),
      jugador_nombre: jugador.nombre_completo,
      posicion: jugador.posicion,
      tipo: nueva.tipo,
      zona: nueva.zona,
      fecha_inicio: new Date().toLocaleDateString('es-AR'),
      dias_baja: 7,
      gravedad: nueva.gravedad,
      readaptacion: true,
      tratamiento: nueva.tratamiento,
    };
    setLesiones([registro, ...lesiones]);
    setIsModalOpen(false);
    toast.success('Lesión registrada en el parte médico');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Control de Lesiones y Readaptación
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Seguimiento médico del kinesiólogo y preparador físico de campo
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={<FiPlus />}>
          Reportar Lesión
        </Button>
      </div>

      {/* Casos Activos */}
      <div className="space-y-4">
        <h2 className="text-sm font-bold uppercase tracking-wider text-slate-400">
          Jugadores en Sala de Kinesiología y Readaptación ({lesiones.length})
        </h2>

        {lesiones.length === 0 ? (
          <Card>
            <div className="py-8 text-center text-slate-400">
              <span className="text-3xl">🎉</span>
              <p className="font-bold text-slate-900 dark:text-white mt-2">¡Sin lesionados en el plantel!</p>
              <p className="text-xs">Todo el equipo se encuentra apto para la competencia.</p>
            </div>
          </Card>
        ) : (
          lesiones.map((les) => (
            <Card key={les.id} className="border-l-4 border-l-rose-500">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-bold text-base text-slate-900 dark:text-white">{les.jugador_nombre}</h3>
                    <Badge variant="danger" dot>{les.gravedad.toUpperCase()}</Badge>
                    <Badge variant="warning">En Readaptación</Badge>
                  </div>
                  <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">
                    {les.tipo} • {les.zona}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Fecha de baja: {les.fecha_inicio} • Tiempo estimado: {les.dias_baja} días
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    <strong>Protocolo de trabajo:</strong> {les.tratamiento}
                  </p>
                </div>
                <Button size="sm" variant="primary" icon={<FiCheckCircle />} onClick={() => handleAlta(les.id)}>
                  Dar Alta Médica
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Reportar Nueva Lesión" size="md">
        <form onSubmit={handleCreate} className="space-y-4">
          <Select
            label="Jugador Lesionado"
            value={nueva.jugador_id}
            onChange={(e) => setNueva({ ...nueva, jugador_id: e.target.value })}
            options={mockJugadores.map(j => ({ value: j.id, label: j.nombre_completo }))}
          />
          <Input
            label="Diagnóstico / Tipo de Lesión"
            value={nueva.tipo}
            onChange={(e) => setNueva({ ...nueva, tipo: e.target.value })}
            placeholder="Ej: Contractura, Esguince de tobillo grado 2..."
            required
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Zona Corporal Afectada"
              value={nueva.zona}
              onChange={(e) => setNueva({ ...nueva, zona: e.target.value })}
              placeholder="Ej: Cuádriceps, Tobillo..."
              required
            />
            <Select
              label="Severidad"
              value={nueva.gravedad}
              onChange={(e) => setNueva({ ...nueva, gravedad: e.target.value })}
              options={[
                { value: 'leve', label: 'Leve (1-7 días)' },
                { value: 'moderada', label: 'Moderada (2-3 semanas)' },
                { value: 'grave', label: 'Grave (> 1 mes)' },
              ]}
            />
          </div>
          <Input
            label="Tratamiento / Tareas Asignadas"
            type="textarea"
            rows={2}
            value={nueva.tratamiento}
            onChange={(e) => setNueva({ ...nueva, tratamiento: e.target.value })}
            placeholder="Ejercicios en pileta, movilidad sin impacto, hielo..."
          />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancelar</Button>
            <Button type="submit">Guardar en Parte Médico</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
