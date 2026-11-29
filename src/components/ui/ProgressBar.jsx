export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  showPercentage = true,
  color = 'blue',
  className = '',
}) {
  const percentage = Math.min(100, Math.max(0, Math.round((value / max) * 100)));

  const colors = {
    blue: 'bg-blue-600',
    green: 'bg-emerald-500',
    orange: 'bg-amber-500',
    purple: 'bg-purple-600',
    red: 'bg-rose-500',
  };

  return (
    <div className={`w-full ${className}`}>
      {(label || showPercentage) && (
        <div className="flex justify-between items-center text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1.5">
          {label && <span>{label}</span>}
          {showPercentage && <span>{percentage}%</span>}
        </div>
      )}
      <div className="w-full bg-slate-200 dark:bg-slate-800 rounded-full h-2.5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${colors[color] || colors.blue}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
