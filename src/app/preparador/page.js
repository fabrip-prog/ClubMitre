'use client';

import { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Link from 'next/link';
import SeccionAdministracion from '@/components/admin/SeccionAdministracion';
import {
  FiUsers,
  FiCheckCircle,
  FiCalendar,
  FiClipboard,
  FiArrowRight,
} from 'react-icons/fi';
import {
  mockJugadores,
  mockFixtureInicial,
  mockParticipacionesIniciales,
  getDivisionInfo,
  getStoredData,
} from '@/data/mockData';

const BarChart = dynamic(() => import('@/components/charts/BarChart'), { ssr: false });

export default function PreparadorDashboard() {
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [fixture, setFixture] = useState(mockFixtureInicial);
  const [participaciones, setParticipaciones] = useState(mockParticipacionesIniciales);

  useEffect(() => {
    setJugadores(getStoredData('jugadores', mockJugadores));
    setFixture(getStoredData('fixture', mockFixtureInicial));
    setParticipaciones(getStoredData('participaciones', mockParticipacionesIniciales));
  }, []);

  // Próximo partido (ordenado cronológicamente)
  const proximoPartido = fixture
    .filter((p) => p.estado === 'proximo')
    .sort((a, b) => `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`))[0];

  // Último partido jugado
  const ultimoJugado = fixture
    .filter((p) => p.estado === 'jugado')
    .sort((a, b) => new Date(b.fecha) - new Date(a.fecha))[0];

  const autocríticasDelUltimo = ultimoJugado
    ? participaciones.filter((p) => p.partido_id === ultimoJugado.id)
    : [];

  const divProximo = proximoPartido ? getDivisionInfo(proximoPartido.division) : null;

  // Gráfico simple: Entrenamientos completados por semana con color rojo Mitre
  const semanasGrafico = ['Semana 1', 'Semana 2', 'Semana 3', 'Esta Semana'];
  const entrenamientosPorSemana = [18, 22, 20, 24];

  return (
    <div className="space-y-6">
      {/* Saludo y bienvenida con colores oficiales de Mitre San Pedro */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-red-600 via-red-700 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-red-900/25">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-white p-1.5 flex items-center justify-center flex-shrink-0 shadow-lg">
            <img
              src="/escudo.webp"
              alt="Club Atlético Mitre de San Pedro"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-black uppercase tracking-wider mb-1">
              Mitre de San Pedro • Temporada 2026
            </span>
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
              Hola, Profe Santiago Signo
            </h1>
            <p className="text-xs sm:text-sm text-red-100 mt-0.5 max-w-xl">
              Panel del Preparador Físico. Control de plantel y fixture para las 6 divisiones.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/preparador/rutinas">
            <Button variant="secondary" icon={<FiClipboard />}>
              Crear Rutina
            </Button>
          </Link>
          <Link href="/preparador/fixture">
            <Button variant="primary" icon={<FiCalendar />}>
              Ver Fixture
            </Button>
          </Link>
        </div>
      </div>

      {/* Administración del club: cuentas, roles y divisiones */}
      <SeccionAdministracion />

      {/* Indicadores simples y cotidianos */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Jugadores en Plantel"
          value={jugadores.length}
          unit="jugadores"
          icon={<FiUsers />}
          color="red"
          trend="up"
          trendValue="6 divisiones"
        />
        <StatCard
          title="Entrenamientos Cumplidos"
          value="92"
          unit="%"
          icon={<FiCheckCircle />}
          color="green"
          trend="up"
          trendValue="Buena asistencia"
        />
        <StatCard
          title="Próximo Partido"
          value={proximoPartido ? `${proximoPartido.division} vs ${proximoPartido.rival}` : 'A definir'}
          unit={proximoPartido ? `${proximoPartido.fecha.split('-').reverse().slice(0, 2).join('/')}` : ''}
          icon={<FiCalendar />}
          color="orange"
          trend="neutral"
          trendValue={proximoPartido ? `${proximoPartido.hora} hs • ${proximoPartido.condicion}` : ''}
        />
        <StatCard
          title="Autocríticas Cargadas"
          value={autocríticasDelUltimo.length}
          unit="respuestas"
          icon="📝"
          color="purple"
          trend="up"
          trendValue="Último partido"
        />
      </div>

      {/* Próximo partido destacado & Gráfico de entrenamientos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Próximo Partido */}
        <Card title="⚽ Próximo Compromiso en el Fixture" subtitle="Información del próximo partido">
          {proximoPartido ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-red-50/60 dark:bg-slate-800/80 border border-red-200 dark:border-red-900/40">
                <div className="flex items-center justify-between mb-2">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${divProximo?.badgeClass}`}>
                    {proximoPartido.division}
                  </span>
                  <Badge variant="warning">
                    {proximoPartido.condicion === 'local' ? '🏠 Local' : '🚌 Visitante'}
                  </Badge>
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white">
                  Club Mitre ({proximoPartido.division}) vs {proximoPartido.rival}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">
                  📅 <strong>Fecha:</strong> {proximoPartido.fecha.split('-').reverse().join('/')} a las {proximoPartido.hora} hs
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  📍 <strong>Cancha:</strong> {proximoPartido.lugar}
                </p>
                {proximoPartido.nota && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 italic bg-white dark:bg-slate-900 p-2 rounded-xl">
                    "{proximoPartido.nota}"
                  </p>
                )}
              </div>
              <div className="flex justify-end">
                <Link href="/preparador/fixture">
                  <Button size="sm" variant="outline" icon={<FiArrowRight />}>
                    Gestionar Fixture Completo
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-6 text-center">No hay partidos próximos programados.</p>
          )}
        </Card>

        {/* Único gráfico simple: Entrenamientos completados */}
        <BarChart
          labels={semanasGrafico}
          datasets={[
            {
              label: 'Sesiones completadas por los jugadores',
              data: entrenamientosPorSemana,
              backgroundColor: '#dc2626', // Rojo Mitre
            },
          ]}
          title="📈 Entrenamientos Realizados por Semana"
          subtitle="Total acumulado de ejercicios y rutinas completadas"
          unit="sesiones"
        />
      </div>

      {/* Plantel Rápido y Últimas Autocríticas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="👥 Plantel y Divisiones" subtitle="Acceso rápido a cada jugador">
          <div className="divide-y divide-slate-100 dark:divide-slate-800">
            {jugadores.slice(0, 4).map((j) => {
              const divPrincipal = j.divisiones?.find((d) => d.es_principal) || j.divisiones?.[0] || { nombre: j.division || 'Primera' };
              return (
                <div key={j.id} className="py-3 flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                      #{j.numero_camiseta} {j.nombre_completo}
                    </h4>
                    <p className="text-xs text-slate-500">
                      {j.posicion} • <strong className="text-red-600">{divPrincipal.nombre}</strong>
                      {j.divisiones?.length > 1 && ` (+${j.divisiones.length - 1} div)`}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                      ✔ {j.historialEntrenamientos?.filter((h) => h.completado).length || 0} hechos
                    </span>
                    <Link href={`/preparador/jugadores/${j.id}`}>
                      <Button size="sm" variant="ghost">
                        Ver Ficha
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 text-center">
            <Link href="/preparador/jugadores">
              <Button size="sm" variant="secondary">
                Ver Todos los Jugadores
              </Button>
            </Link>
          </div>
        </Card>

        <Card title="📝 Autocríticas Recientes" subtitle={`vs ${ultimoJugado ? ultimoJugado.rival : 'Rival'}`}>
          {autocríticasDelUltimo.length > 0 ? (
            <div className="space-y-3">
              {autocríticasDelUltimo.map((a) => (
                <div key={a.id} className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900 dark:text-white">
                      #{a.dorsal} {a.jugador_nombre} ({a.minutos} min)
                    </span>
                    <Badge variant="success">✔ {a.division || 'Primera'}</Badge>
                  </div>
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong className="text-emerald-600">Bien:</strong> {a.que_hice_bien}
                  </p>
                  <p className="text-slate-700 dark:text-slate-300">
                    <strong className="text-amber-600">A mejorar:</strong> {a.que_puedo_mejorar}
                  </p>
                </div>
              ))}
              <div className="pt-2 text-center">
                <Link href="/preparador/fixture">
                  <Button size="sm" variant="outline">
                    Ver Todos los Partidos y Devolver Comentarios
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">
              Aún no se han cargado autocríticas para el último partido.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
