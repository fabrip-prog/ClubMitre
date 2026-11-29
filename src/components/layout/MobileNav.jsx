'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  FiX,
  FiHome,
  FiUsers,
  FiClipboard,
  FiCalendar,
  FiUser,
  FiCheckCircle,
  FiLogOut,
} from 'react-icons/fi';
import Avatar from '@/components/ui/Avatar';

export default function MobileNav({ isOpen, onClose, role = 'preparador' }) {
  const pathname = usePathname();
  const { profile, signOut } = useAuth();

  if (!isOpen) return null;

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
    <div className="fixed inset-0 z-50 lg:hidden flex">
      {/* Backdrop */}
      <div className="fixed inset-0 bg-slate-950/70 backdrop-blur-sm" onClick={onClose} />

      {/* Drawer */}
      <div className="relative w-4/5 max-w-xs bg-white dark:bg-slate-900 h-full flex flex-col z-10 shadow-2xl">
        <div className="flex items-center justify-between px-5 h-20 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <img
              src="/escudo.webp"
              alt="Club Atlético Mitre"
              className="w-9 h-9 object-contain"
            />
            <div>
              <span className="font-black text-sm text-slate-900 dark:text-white block leading-tight">
                MITRE SAN PEDRO
              </span>
              <span className="text-[10px] font-bold text-red-600 dark:text-red-400 uppercase tracking-wider">
                El Rojo
              </span>
            </div>
          </div>
          <button onClick={onClose} className="p-2 text-slate-400 hover:text-white">
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2 overflow-y-auto">
          {links.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={onClose}
                className={`flex items-center gap-3 px-3.5 py-3 rounded-xl text-sm font-bold transition-all ${
                  isActive
                    ? 'bg-red-600 text-white shadow-md shadow-red-600/30'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-red-50 dark:hover:bg-slate-800 hover:text-red-600'
                }`}
              >
                <span>{link.icon}</span>
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 truncate">
              <Avatar name={profile?.nombre_completo || 'Usuario'} size="sm" />
              <div className="truncate">
                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {profile?.nombre_completo || 'Usuario'}
                </p>
                <p className="text-[10px] text-slate-400 capitalize">{role}</p>
              </div>
            </div>
            <button
              onClick={() => {
                signOut();
                onClose();
              }}
              className="p-1.5 text-rose-500"
            >
              <FiLogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
