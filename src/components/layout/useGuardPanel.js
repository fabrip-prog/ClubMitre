'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { panelInicial, puede } from '@/lib/permisos';

// Guard de los layouts de panel: si el rol no tiene permiso para `accion`,
// redirige a su panel (o a /login). Mientras tanto el layout no renderiza el
// contenido, para que no se vea ni un instante una pantalla ajena.
// Es solo navegación: los datos los protege RLS en la base.
export function useGuardPanel(accion) {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const autorizado = Boolean(user && puede(profile?.rol, accion));

  useEffect(() => {
    if (loading || autorizado) return;
    router.replace(user ? panelInicial(profile?.rol) || '/login' : '/login');
  }, [loading, autorizado, user, profile, router]);

  return { loading, autorizado, user, profile };
}

export function PantallaCarga() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
    </div>
  );
}
