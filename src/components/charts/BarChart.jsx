'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from 'chart.js';
import { Bar } from 'react-chartjs-2';
import Card from '@/components/ui/Card';

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const defaultColors = [
  '#3b82f6', '#10b981', '#f59e0b', '#a855f7', '#ec4899', '#06b6d4', '#6366f1'
];

export default function BarChart({
  labels = [],
  datasets = [],
  title,
  subtitle,
  horizontal = false,
  height = 300,
  unit = '',
}) {
  const chartDatasets = datasets.map((ds, idx) => ({
    label: ds.label,
    data: ds.data,
    backgroundColor: ds.backgroundColor || defaultColors[idx % defaultColors.length],
    borderRadius: 6,
    borderSkipped: false,
    barPercentage: 0.6,
  }));

  const data = { labels, datasets: chartDatasets };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    indexAxis: horizontal ? 'y' : 'x',
    plugins: {
      legend: {
        display: datasets.length > 1,
        position: 'top',
        align: 'end',
        labels: {
          color: '#94a3b8',
          boxWidth: 10,
          font: { size: 11, family: 'Inter' },
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `${ctx.dataset.label}: ${ctx.raw} ${unit}`,
        },
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#94a3b8', font: { size: 11 } },
      },
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: {
          color: '#94a3b8',
          font: { size: 11 },
          callback: (val) => (unit && !horizontal ? `${val} ${unit}` : val),
        },
      },
    },
  };

  return (
    <Card title={title} subtitle={subtitle}>
      <div style={{ height: `${height}px` }} className="w-full">
        <Bar data={data} options={options} />
      </div>
    </Card>
  );
}
