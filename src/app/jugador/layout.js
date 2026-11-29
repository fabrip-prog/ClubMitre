'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';

export default function JugadorLayout({ children }) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.replace('/login');
      } else if (profile?.rol && profile.rol !== 'jugador') {
        router.replace('/preparador');
      }
    }
  }, [user, profile, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
        <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <Sidebar role="jugador" />
      <div className="flex-1 flex flex-col min-w-0">
        <Header role="jugador" title="Portal del Jugador" subtitle="Seguimiento de entrenamientos y evolución física" />
        <main className="flex-1 p-4 sm:p-8 max-w-5xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
