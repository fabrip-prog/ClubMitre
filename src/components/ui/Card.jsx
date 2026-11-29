export default function Card({
  children,
  title,
  subtitle,
  action,
  className = '',
  padding = 'md',
}) {
  const paddings = {
    sm: 'p-3 sm:p-4',
    md: 'p-4 sm:p-6',
    lg: 'p-6 sm:p-8',
    none: '',
  };

  return (
    <div className={`bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm transition-all ${className}`}>
      {(title || action) && (
        <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100 dark:border-slate-800/80 px-4 pt-4 sm:px-6 sm:pt-6">
          <div>
            {title && <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white">{title}</h3>}
            {subtitle && <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-0.5">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className={paddings[padding] || paddings.md}>{children}</div>
    </div>
  );
}
