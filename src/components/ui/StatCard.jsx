export default function StatCard({
  title,
  value,
  unit,
  icon,
  trend = 'neutral',
  trendValue,
  color = 'blue',
  className = '',
}) {
  const colorMap = {
    blue: 'from-blue-500/10 via-blue-500/5 to-transparent border-blue-500/20 text-blue-600 dark:text-blue-400',
    green: 'from-emerald-500/10 via-emerald-500/5 to-transparent border-emerald-500/20 text-emerald-600 dark:text-emerald-400',
    orange: 'from-amber-500/10 via-amber-500/5 to-transparent border-amber-500/20 text-amber-600 dark:text-amber-400',
    purple: 'from-purple-500/10 via-purple-500/5 to-transparent border-purple-500/20 text-purple-600 dark:text-purple-400',
    red: 'from-rose-500/10 via-rose-500/5 to-transparent border-rose-500/20 text-rose-600 dark:text-rose-400',
  };

  const trendColors = {
    up: 'text-emerald-600 dark:text-emerald-400',
    down: 'text-rose-600 dark:text-rose-400',
    neutral: 'text-slate-500 dark:text-slate-400',
  };

  const trendIcons = {
    up: '↑',
    down: '↓',
    neutral: '→',
  };

  return (
    <div
      className={`bg-white dark:bg-slate-900 bg-gradient-to-br ${colorMap[color] || colorMap.blue} rounded-2xl border p-4 sm:p-5 shadow-sm transition-all hover:scale-[1.01] ${className}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs sm:text-sm font-semibold text-slate-500 dark:text-slate-400">{title}</p>
          <div className="flex items-baseline gap-1 mt-1.5">
            <span className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">{value}</span>
            {unit && <span className="text-xs sm:text-sm font-medium text-slate-500 dark:text-slate-400">{unit}</span>}
          </div>
          {trendValue && (
            <div className={`flex items-center gap-1 mt-2 text-xs font-medium ${trendColors[trend]}`}>
              <span>{trendIcons[trend]}</span>
              <span>{trendValue}</span>
            </div>
          )}
        </div>
        <div className="p-3 bg-slate-100 dark:bg-slate-800/80 rounded-2xl text-xl sm:text-2xl">
          {icon}
        </div>
      </div>
    </div>
  );
}
