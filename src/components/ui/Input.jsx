export default function Input({
  label,
  error,
  helperText,
  icon,
  type = 'text',
  className = '',
  rows = 3,
  ...rest
}) {
  const isTextarea = type === 'textarea';
  const Component = isTextarea ? 'textarea' : 'input';

  return (
    <div className="w-full">
      {label && (
        <label className="block text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
          {label}
        </label>
      )}
      <div className="relative">
        {icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            {icon}
          </div>
        )}
        <Component
          type={!isTextarea ? type : undefined}
          rows={isTextarea ? rows : undefined}
          className={`w-full bg-slate-50 dark:bg-slate-800/80 border text-slate-900 dark:text-slate-100 rounded-xl text-sm transition-all focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
            icon ? 'pl-10 pr-4' : 'px-3.5'
          } ${isTextarea ? 'py-2.5' : 'py-2.5'} ${
            error
              ? 'border-red-500 focus:border-red-500'
              : 'border-slate-300 dark:border-slate-700 focus:border-blue-500'
          } ${className}`}
          {...rest}
        />
      </div>
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
      {helperText && !error && <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{helperText}</p>}
    </div>
  );
}
