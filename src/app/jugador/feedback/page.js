'use client';

import Card from '@/components/ui/Card';
import Avatar from '@/components/ui/Avatar';
import Badge from '@/components/ui/Badge';

export default function FeedbackJugadorPage() {
  const devoluciones = [
    {
      id: '1',
      autor: 'Prof. Carlos Martínez (PF)',
      fecha: '18/05/2026',
      tipo: 'Partido',
      contenido: 'Excelente despliegue en el clásico. Terminaste entero físicamente y los datos de sprint mostraron que mantuviste la velocidad pico hasta el min 80. A seguir así.',
    },
    {
      id: '2',
      autor: 'Prof. Carlos Martínez (PF)',
      fecha: '15/05/2026',
      tipo: 'Test Físico',
      contenido: 'Tu salto vertical subió a 45.2 cm (+1.2 cm vs mes anterior). El trabajo de fuerza excéntrica en cuádriceps está dando resultados notables.',
    },
    {
      id: '3',
      autor: 'Dr. Alejandro Kinesiólogo',
      fecha: '12/05/2026',
      tipo: 'Médico',
      contenido: 'El gemelo derecho respondió bien a la descarga. No se observan signos de edema ni dolor a la palpación. Apto para el fin de semana.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Devoluciones y Feedback del Cuerpo Técnico
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Comentarios y recomendaciones de tus preparadores físicos y médicos
        </p>
      </div>

      <div className="space-y-4">
        {devoluciones.map((d) => (
          <Card key={d.id} className="border-l-4 border-l-amber-500">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <Avatar name={d.autor} size="sm" />
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">{d.autor}</h4>
                  <p className="text-[10px] text-slate-400">{d.fecha}</p>
                </div>
              </div>
              <Badge variant="warning">{d.tipo}</Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              "{d.contenido}"
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
