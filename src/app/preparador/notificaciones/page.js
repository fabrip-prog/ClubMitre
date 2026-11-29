'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import { FiSend, FiBell } from 'react-icons/fi';
import toast from 'react-hot-toast';

export const mockAvisos = [
  {
    id: '1',
    titulo: 'Cambio de horario - Entrenamiento Miércoles',
    mensaje: 'La práctica se traslada a las 09:30 hs en el predio San Marcos por mantenimiento del campo.',
    destinatario: 'Todo el Plantel',
    fecha: '20/05/2026',
  },
  {
    id: '2',
    titulo: 'Carga de Cuestionario Wellness',
    mensaje: 'Recordar completar el reporte de calidad de sueño antes de las 11:00 hs.',
    destinatario: 'Todo el Plantel',
    fecha: '19/05/2026',
  },
];

export default function NotificacionesPreparadorPage() {
  const [avisos, setAvisos] = useState(mockAvisos);
  const [titulo, setTitulo] = useState('');
  const [mensaje, setMensaje] = useState('');
  const [destinatario, setDestinatario] = useState('Todo el Plantel');

  const enviar = (e) => {
    e.preventDefault();
    if (!titulo || !mensaje) return;
    const nuevo = {
      id: Date.now().toString(),
      titulo,
      mensaje,
      destinatario,
      fecha: new Date().toLocaleDateString('es-AR'),
    };
    setAvisos([nuevo, ...avisos]);
    setTitulo('');
    setMensaje('');
    toast.success('¡Aviso enviado a los jugadores!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Comunicación y Avisos al Plantel
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Envío de notificaciones y recordatorios a los celulares de los jugadores
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Nuevo Aviso o Notificación" subtitle="Llegará instantáneamente al panel del jugador">
          <form onSubmit={enviar} className="space-y-4">
            <Select
              label="Destinatarios"
              value={destinatario}
              onChange={(e) => setDestinatario(e.target.value)}
              options={[
                { value: 'Todo el Plantel', label: '👥 Todo el Plantel (Primera División)' },
                { value: 'Titulares', label: '⚽ Plantel Titular' },
                { value: 'En Readaptación', label: '🏥 Jugadores en Kinesiología' },
              ]}
            />
            <Input
              label="Título del Mensaje"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej: Turno de gimnasio adelantado"
              required
            />
            <Input
              label="Contenido del Aviso"
              type="textarea"
              rows={3}
              value={mensaje}
              onChange={(e) => setMensaje(e.target.value)}
              placeholder="Escribí las instrucciones claras aquí..."
              required
            />
            <Button type="submit" icon={<FiSend />}>
              Enviar Notificación
            </Button>
          </form>
        </Card>

        <Card title="Avisos Recientes Enviados" subtitle="Historial de mensajes emitidos">
          <div className="space-y-3">
            {avisos.map((a) => (
              <div key={a.id} className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{a.titulo}</h4>
                  <Badge variant="info">{a.destinatario}</Badge>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{a.mensaje}</p>
                <p className="text-[10px] text-slate-400 mt-2">{a.fecha}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
