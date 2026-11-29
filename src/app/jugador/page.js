'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Link from 'next/link';
import {
  FiCalendar,
  FiCheckCircle,
  FiArrowRight,
  FiAlertCircle,
  FiClipboard,
  FiStar,
} from 'react-icons/fi';
import {
  mockJugadores,
  mockFixtureInicial,
  mockParticipacionesIniciales,
  mockRutinasIniciales,
  getDivisionInfo,
  getStoredData,
} from '@/data/mockData';

export default function JugadorDashboard() {
  const [jugador, setJugador] = useState(mockJugadores[0]);
  const [fixture, setFixture] = useState(mockFixtureInicial);
  const [participaciones, setParticipaciones] = useState(mockParticipacionesIniciales);
  const [rutinas, setRutinas] = useState(mockRutinasIniciales);

  useEffect(() => {
    const listJ = getStoredData('jugadores', mockJugadores);
    setJugador(listJ[0] || mockJugadores[0]);
    setFixture(getStoredData('fixture', mockFixtureInicial));
    setParticipaciones(getStoredData('participaciones', mockParticipacionesIniciales));
    setRutinas(getStoredData('rutinas', mockRutinasIniciales));
  }, []);

  const misDivisiones = jugador.divisiones || [
    { division_id: 'div-primera', nombre: jugador.division || 'Primera', es_principal: true },
  ];
  const misDivisionesNombres = misDivisiones.map((d) => d.nombre.toLowerCase());

  // Partidos de las divisiones a las que pertenece el jugador
  const partidosDeMisDivisiones = fixture
    .filter((p) => {
      const divPartido = (p.division || p.categoria || '').toLowerCase();
      return misDivisionesNombres.includes(divPartido);
    })
    .sort((a, b) => `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`));

  // Próximos partidos
  const proximosPartidos = partidosDeMisDivisiones.filter((p) => p.estado === 'proximo');
  const proximoPartido = proximosPartidos[0];

  // Partidos jugados pendientes de completar autocrítica
  const partidosJugados = partidosDeMisDivisiones.filter((p) => p.estado === 'jugado');
  const partidosPendientes = partidosJugados.filter(
    (pj) => !participaciones.some((part) => part.partido_id === pj.id && part.jugador_id === jugador.id)
  );

  const rutinaAsignada = rutinas[0];
  const divisionPrincipal = misDivisiones.find((d) => d.es_principal) || misDivisiones[0];

  return (
    <div className="space-y-6">
      {/* Saludo Mobile-Friendly */}
      <div className="bg-gradient-to-br from-blue-700 via-blue-800 to-indigo-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-900/20">
        <div className="flex items-center gap-4 mb-4">
          <Avatar name={jugador.nombre_completo} size="lg" />
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="text-xs font-bold text-blue-200 uppercase tracking-wider">
                #{jugador.numero_camiseta} • {jugador.posicion}
              </span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-blue-500/40 text-white border border-blue-400/40">
                ⭐ {divisionPrincipal.nombre}
              </span>
              {misDivisiones.filter((d) => !d.es_principal).map((d) => (
                <span key={d.division_id} className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/20 text-blue-100">
                  {d.nombre}
                </span>
              ))}
            </div>
            <h1 className="text-2xl sm:text-3xl font-black">
              ¡Hola, {jugador.nombre}! ⚡
            </h1>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-blue-100 max-w-lg mb-4">
          Panel de jugador del Club Mitre. Consultá tus partidos, tildá tus entrenamientos y cargá tu autocrítica.
        </p>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/jugador/rutinas">
            <Button size="sm" variant="primary" className="bg-amber-500 hover:bg-amber-600 shadow-amber-500/25" icon={<FiClipboard />}>
              Ver Mi Rutina de Hoy
            </Button>
          </Link>
          <Link href="/jugador/partidos">
            <Button size="sm" variant="secondary" icon={<FiCalendar />}>
              Ver Mis Partidos ({proximosPartidos.length})
            </Button>
          </Link>
        </div>
      </div>

      {/* AVISO IMPORTANTE: PARTIDOS PENDIENTES DE COMPLETAR */}
      {partidosPendientes.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2 bg-amber-500 text-white rounded-xl">
              <FiAlertCircle className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-extrabold text-sm text-amber-900 dark:text-amber-200">
                ¡Tenés {partidosPendientes.length} partido jugado sin completar!
              </h4>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Cargá tus minutos, goles y autocrítica del partido {partidosPendientes[0]?.division} vs {partidosPendientes[0]?.rival}.
              </p>
            </div>
          </div>
          <Link href="/jugador/partidos">
            <Button size="sm" className="bg-amber-600 hover:bg-amber-700 text-white font-bold whitespace-nowrap">
              Completar Ahora
            </Button>
          </Link>
        </div>
      )}

      {/* Indicadores simples y directos */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Entrenamientos Hechos"
          value={jugador.historialEntrenamientos?.filter((h) => h.completado).length || 0}
          unit="sesiones"
          icon={<FiCheckCircle />}
          color="green"
          trend="up"
          trendValue="Al día"
        />
        <StatCard
          title="Peso Actual"
          value={jugador.peso_kg || '-'}
          unit="kg"
          icon="⚖️"
          color="blue"
          trend="neutral"
          trendValue="Último pesaje"
        />
        <StatCard
          title="Próximo Partido"
          value={proximoPartido ? `${proximoPartido.division} vs ${proximoPartido.rival}` : 'Por definir'}
          unit={proximoPartido ? `${proximoPartido.fecha.split('-').reverse().slice(0, 2).join('/')}` : ''}
          icon={<FiCalendar />}
          color="orange"
          trend="neutral"
          trendValue={proximoPartido ? `${proximoPartido.hora} hs` : ''}
        />
        <StatCard
          title="Autocríticas"
          value={participaciones.filter((p) => p.jugador_id === jugador.id).length}
          unit="cargadas"
          icon="📝"
          color="purple"
          trend="up"
          trendValue="Historial"
        />
      </div>

      {/* Próximo Partido Destacado & Rutina de Hoy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximo Partido */}
        <Card title="⚽ Próximo Partido en Mi Fixture" subtitle="Convocatoria">
          {proximoPartido ? (
            <div className="p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/40 space-y-3">
              <div className="flex items-center justify-between">
                <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${getDivisionInfo(proximoPartido.division).badgeClass}`}>
                  {proximoPartido.division}
                </span>
                <Badge variant="warning">{proximoPartido.hora} hs</Badge>
              </div>

              <h3 className="text-xl font-black text-slate-900 dark:text-white">
                Mitre ({proximoPartido.division}) vs {proximoPartido.rival}
              </h3>

              <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1">
                <p>📅 <strong>Día:</strong> {proximoPartido.fecha.split('-').reverse().join('/')}</p>
                <p>📍 <strong>Cancha:</strong> {proximoPartido.lugar} ({proximoPartido.condicion === 'local' ? 'Local' : 'Visitante'})</p>
                {proximoPartido.nota && (
                  <p className="italic bg-white dark:bg-slate-900 p-2 rounded-xl text-slate-500 mt-2">
                    "{proximoPartido.nota}"
                  </p>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <Link href="/jugador/partidos">
                  <Button size="sm" variant="outline" icon={<FiArrowRight />}>
                    Ver Todos los Partidos
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">No tenés próximos partidos agendados.</p>
          )}
        </Card>

        {/* Rutina Asignada */}
        <Card title="📋 Mi Rutina Asignada" subtitle={rutinaAsignada?.nombre || 'Rutina del día'}>
          {rutinaAsignada ? (
            <div className="space-y-4">
              {rutinaAsignada.nota && (
                <p className="text-xs text-slate-600 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800 italic">
                  "{rutinaAsignada.nota}"
                </p>
              )}

              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Ejercicios a realizar ({rutinaAsignada.ejercicios?.length || 0}):
                </span>
                <div className="space-y-1.5">
                  {rutinaAsignada.ejercicios?.slice(0, 3).map((ej, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60 flex items-center justify-between text-xs"
                    >
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {idx + 1}. {ej.nombre}
                      </span>
                      <span className="text-blue-600 dark:text-blue-400 font-semibold">
                        {ej.series} series × {ej.reps}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex justify-end">
                <Link href="/jugador/rutinas">
                  <Button size="sm" variant="primary" icon={<FiCheckCircle />}>
                    Ir a tildar mis ejercicios
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">No tenés rutinas asignadas en este momento.</p>
          )}
        </Card>
      </div>
    </div>
  );
}
