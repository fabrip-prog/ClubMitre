'use client';

import {
  Chart as ChartJS,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler,
  Tooltip,
  Legend,
} from 'chart.js';
import { Radar } from 'react-chartjs-2';
import Card from '@/components/ui/Card';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

export default function RadarChart({
  data = {},
  playerName = 'Jugador',
  comparisonData,
  comparisonLabel = 'Promedio Plantel',
  title = 'Perfil de Capacidades Físicas',
  subtitle,
}) {
  const labels = ['Velocidad', 'Resistencia', 'Fuerza', 'Agilidad', 'Potencia', 'Flexibilidad'];
  const values = [
    data.velocidad ?? 80,
    data.resistencia ?? 75,
    data.fuerza ?? 70,
    data.agilidad ?? 85,
    data.potencia ?? 78,
    data.flexibilidad ?? 65,
  ];

  const datasets = [
    {
      label: playerName,
      data: values,
      backgroundColor: 'rgba(59, 130, 246, 0.25)',
      borderColor: 'rgba(59, 130, 246, 1)',
      borderWidth: 2,
      pointBackgroundColor: 'rgba(59, 130, 246, 1)',
      pointBorderColor: '#fff',
      pointBorderWidth: 1.5,
      pointRadius: 4,
    },
  ];

  if (comparisonData) {
    datasets.push({
      label: comparisonLabel,
      data: [
        comparisonData.velocidad ?? 75,
        comparisonData.resistencia ?? 75,
        comparisonData.fuerza ?? 75,
        comparisonData.agilidad ?? 75,
        comparisonData.potencia ?? 75,
        comparisonData.flexibilidad ?? 75,
      ],
      backgroundColor: 'rgba(249, 115, 22, 0.15)',
      borderColor: 'rgba(249, 115, 22, 0.8)',
      borderWidth: 1.5,
      borderDash: [4, 4],
      pointBackgroundColor: 'rgba(249, 115, 22, 1)',
      pointBorderColor: '#fff',
      pointBorderWidth: 1,
      pointRadius: 3,
    });
  }

  const chartData = { labels, datasets };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          color: '#94a3b8',
          font: { size: 12, family: 'Inter' },
          padding: 14,
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      r: {
        min: 0,
        max: 100,
        ticks: {
          stepSize: 20,
          color: '#64748b',
          backdropColor: 'transparent',
          font: { size: 10 },
        },
        grid: {
          color: 'rgba(148, 163, 184, 0.15)',
        },
        angleLines: {
          color: 'rgba(148, 163, 184, 0.15)',
        },
        pointLabels: {
          color: '#94a3b8',
          font: { size: 11, weight: 'bold', family: 'Inter' },
        },
      },
    },
  };

  return (
    <Card title={title} subtitle={subtitle}>
      <div className="h-[320px] w-full">
        <Radar data={chartData} options={options} />
      </div>
    </Card>
  );
}
