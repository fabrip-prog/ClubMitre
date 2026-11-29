'use client';

import dynamic from 'next/dynamic';
import Card from '@/components/ui/Card';
import StatCard from '@/components/ui/StatCard';

const RadarChart = dynamic(() => import('@/components/charts/RadarChart'), { ssr: false });
const LineChart = dynamic(() => import('@/components/charts/LineChart'), { ssr: false });
const BarChart = dynamic(() => import('@/components/charts/BarChart'), { ssr: false });

export default function MiEvolucionPage() {
  const semanas = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4', 'Sem 5', 'Sem 6', 'Sem 7', 'Sem 8'];
  const sprintLanzado = [4.12, 4.08, 4.02, 3.98, 3.95, 3.92, 3.90, 3.89];
  const saltoCMJ = [41.0, 41.5, 42.2, 43.0, 43.8, 44.5, 44.8, 45.2];
  const volumenKm = [8.5, 9.2, 10.1, 9.8, 11.2, 10.5, 11.8, 11.2];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Mi Evolución Física
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Gráficos de progresión de velocidad, potencia, volumen y composición corporal
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <StatCard
          title="Progreso Sprint 30m"
          value="-0.23"
          unit="segundos"
          icon="⚡"
          color="green"
          trend="up"
          trendValue="Más veloz que en pretemp."
        />
        <StatCard
          title="Ganancia Salto (CMJ)"
          value="+4.2"
          unit="cm"
          icon="🚀"
          color="blue"
          trend="up"
          trendValue="De 41 a 45.2 cm"
        />
        <StatCard
          title="Grasa Corporal"
          value="9.8"
          unit="%"
          icon="🥗"
          color="purple"
          trend="down"
          trendValue="-1.4% en 2 meses"
        />
        <StatCard
          title="Km Recorridos (Mes)"
          value="44.7"
          unit="km"
          icon="🏃"
          color="orange"
          trend="up"
          trendValue="Volumen óptimo"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LineChart
          labels={semanas}
          datasets={[
            {
              label: 'Sprint 30m Lanzado (s)',
              data: sprintLanzado,
              color: 'green',
            },
          ]}
          title="Velocidad Lanzada en 30 Metros"
          subtitle="Cronometrado con fotocélulas electrónicas"
          yAxisLabel="seg"
        />

        <LineChart
          labels={semanas}
          datasets={[
            {
              label: 'Salto Vertical CMJ (cm)',
              data: saltoCMJ,
              color: 'blue',
            },
          ]}
          title="Potencia en Salto Contramovimiento (CMJ)"
          subtitle="Medido en plataforma de contacto"
          yAxisLabel="cm"
        />
      </div>

      <BarChart
        labels={semanas}
        datasets={[
          {
            label: 'Distancia Total por Semana (km)',
            data: volumenKm,
            backgroundColor: '#3b82f6',
          },
        ]}
        title="Distancia Total Recorrida en GPS"
        subtitle="Entrenamientos y partidos acumulados por microciclo"
        unit="km"
      />
    </div>
  );
}
