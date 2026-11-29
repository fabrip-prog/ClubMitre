'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  FiHome,
  FiUsers,
  FiClipboard,
  FiCalendar,
  FiUser,
  FiCheckCircle,
  FiLogOut,
} from 'react-icons/fi';
import Avatar from '@/components/ui/Avatar';

export default function Sidebar({ role = 'preparador' }) {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();

  const preparadorLinks = [
    { href: '/preparador', label: 'Inicio', icon: <FiHome className="w-5 h-5" /> },
    { href: '/preparador/jugadores', label: 'Plantel de Jugadores', icon: <FiUsers className="w-5 h-5" /> },
    { href: '/preparador/rutinas', label: 'Rutinas de Entrenamiento', icon: <FiClipboard className="w-5 h-5" /> },
    { href: '/preparador/fixture', label: 'Fixture de Partidos', icon: <FiCalendar className="w-5 h-5" /> },
  ];

  const jugadorLinks = [
    { href: '/jugador', label: 'Inicio', icon: <FiHome className="w-5 h-5" /> },
    { href: '/jugador/rutinas', label: 'Mis Rutinas', icon: <FiClipboard className="w-5 h-5" /> },
    { href: '/jugador/progreso', label: 'Mi Progreso y Peso', icon: <FiCheckCircle className="w-5 h-5" /> },
    { href: '/jugador/partidos', label: 'Mis Partidos', icon: <FiCalendar className="w-5 h-5" /> },
    { href: '/jugador/perfil', label: 'Mi Perfil', icon: <FiUser className="w-5 h-5" /> },
  ];

  const links = role === 'preparador' ? preparadorLinks : jugadorLinks;

  return (
    <aside className="hidden lg:flex flex-col w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 h-screen sticky top-0 select-none">
      {/* Brand Header con Escudo Oficial de Mitre San Pedro */}
      <div className="flex items-center gap-3 px-5 h-20 border-b border-slate-200 dark:border-slate-800">
        <div className="w-12 h-12 flex items-center justify-center flex-shrink-0">
          <img
            src="/escudo.webp"
            alt="Club Atlético Mitre de San Pedro"
            className="w-11 h-11 object-contain drop-shadow-md"
          />
        </div>
        <div className="overflow-hidden">
          <h1 className="text-sm font-black text-slate-900 dark:text-white tracking-tight truncate leading-tight">
            MITRE SAN PEDRO
          </h1>
          <p className="text-[10px] font-extrabold text-red-600 dark:text-red-400 uppercase tracking-widest mt-0.5">
            {role === 'preparador' ? 'Preparación Física' : 'Portal Jugador'}
          </p>
        </div>
      </div>

      {/* Navigation Links con Rojo Mitre */}
      <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
        {links.map((link) => {
          const isActive = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`flex items-center gap-3.5 px-3.5 py-3 rounded-xl text-sm font-bold transition-all ${
                isActive
                  ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-slate-800 hover:text-red-600 dark:hover:text-red-400'
              }`}
            >
              <span>{link.icon}</span>
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* User Footer */}
      <div className="p-4 border-t border-slate-200 dark:border-slate-800">
        <div className="flex items-center justify-between p-2 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-slate-700/60">
          <div className="flex items-center gap-2.5 overflow-hidden">
            <Avatar name={profile?.nombre_completo || 'Usuario'} size="sm" />
            <div className="truncate">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                {profile?.nombre_completo || 'Usuario'}
              </p>
              <p className="text-[10px] text-slate-500 dark:text-slate-400 capitalize truncate">
                {profile?.rol || role}
              </p>
            </div>
          </div>
          <button
            onClick={signOut}
            title="Cerrar sesión"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
          >
            <FiLogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
