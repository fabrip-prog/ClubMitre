'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import Card from '@/components/ui/Card';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

const colorMap = {
  blue: { bg: 'rgba(59, 130, 246, 0.15)', border: '#3b82f6' },
  green: { bg: 'rgba(16, 185, 129, 0.15)', border: '#10b981' },
  orange: { bg: 'rgba(245, 158, 11, 0.15)', border: '#f59e0b' },
  purple: { bg: 'rgba(168, 85, 247, 0.15)', border: '#a855f7' },
  red: { bg: 'rgba(239, 68, 68, 0.15)', border: '#ef4444' },
};

export default function LineChart({
  labels = [],
  datasets = [],
  title,
  subtitle,
  yAxisLabel = '',
  height = 300,
}) {
  const chartDatasets = datasets.map((ds, index) => {
    const palette = colorMap[ds.color] || Object.values(colorMap)[index % 5];
    return {
      label: ds.label,
      data: ds.data,
      fill: true,
      borderColor: ds.borderColor || palette.border,
      backgroundColor: ds.backgroundColor || palette.bg,
      pointBackgroundColor: palette.border,
      pointBorderColor: '#fff',
      pointBorderWidth: 1.5,
      pointRadius: 4,
      pointHoverRadius: 6,
      tension: 0.35,
      borderWidth: 2,
    };
  });

  const data = { labels, datasets: chartDatasets };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        align: 'end',
        labels: {
          color: '#94a3b8',
          boxWidth: 12,
          usePointStyle: true,
          font: { size: 11, family: 'Inter' },
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 10,
        cornerRadius: 8,
      },
    },
    scales: {
      x: {
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: { color: '#94a3b8', font: { size: 10 } },
      },
      y: {
        grid: { color: 'rgba(148, 163, 184, 0.1)' },
        ticks: {
          color: '#94a3b8',
          font: { size: 10 },
          callback: (val) => `${val} ${yAxisLabel}`,
        },
      },
    },
    interaction: {
      intersect: false,
      mode: 'index',
    },
  };

  return (
    <Card title={title} subtitle={subtitle}>
      <div style={{ height: `${height}px` }} className="w-full">
        <Line data={data} options={options} />
      </div>
    </Card>
  );
}
