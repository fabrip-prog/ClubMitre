'use client';

import { useState } from 'react';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';

export const mockNotis = [
  {
    id: '1',
    titulo: 'Nueva Rutina Asignada',
    mensaje: 'Se publicó el Microciclo 4 - Potencia y Velocidad para la semana.',
    tipo: 'rutina',
    fecha: 'Hoy, 08:30 hs',
    leida: false,
  },
  {
    id: '2',
    titulo: 'Recordatorio Wellness',
    mensaje: 'Completá tu reporte de esfuerzo y estado de ánimo post-entrenamiento.',
    tipo: 'recordatorio',
    fecha: 'Ayer, 18:00 hs',
    leida: false,
  },
  {
    id: '3',
    titulo: 'Nuevo Feedback del Preparador',
    mensaje: 'El Prof. Martínez dejó comentarios sobre tu rendimiento en el clásico.',
    tipo: 'feedback',
    fecha: '18/05/2026',
    leida: true,
  },
];

export default function NotificacionesJugadorPage() {
  const [notis, setNotis] = useState(mockNotis);

  const marcarTodas = () => {
    setNotis(prev => prev.map(n => ({ ...n, leida: true })));
    toast.success('Todas las notificaciones marcadas como leídas');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Notificaciones</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">Avisos del club, rutinas y recordatorios</p>
        </div>
        <Button size="sm" variant="outline" onClick={marcarTodas}>
          Marcar leídas
        </Button>
      </div>

      <div className="space-y-3">
        {notis.map((n) => (
          <Card
            key={n.id}
            className={`transition-all ${
              !n.leida ? 'border-l-4 border-l-blue-600 bg-blue-50/20 dark:bg-blue-950/20' : ''
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{n.titulo}</h4>
                  {!n.leida && <span className="w-2 h-2 rounded-full bg-blue-600" />}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-300">{n.mensaje}</p>
                <p className="text-[10px] text-slate-400 mt-2">{n.fecha}</p>
              </div>
              <Badge variant={n.tipo === 'rutina' ? 'info' : n.tipo === 'feedback' ? 'warning' : 'neutral'}>
                {n.tipo.toUpperCase()}
              </Badge>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
