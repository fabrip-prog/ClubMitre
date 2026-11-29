import { getInitials } from '@/lib/utils';

export default function Avatar({
  src,
  alt = 'Usuario',
  name = '',
  size = 'md',
  className = '',
}) {
  const sizes = {
    sm: 'w-8 h-8 text-xs',
    md: 'w-10 h-10 text-sm',
    lg: 'w-14 h-14 text-base font-bold',
    xl: 'w-20 h-20 text-xl font-bold',
  };

  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className={`${sizes[size] || sizes.md} rounded-2xl object-cover border border-slate-200 dark:border-slate-700 shadow-sm ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizes[size] || sizes.md} rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center font-bold tracking-wider shadow-sm select-none ${className}`}
    >
      {getInitials(name || alt)}
    </div>
  );
}
