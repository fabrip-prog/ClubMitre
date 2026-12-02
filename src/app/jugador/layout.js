'use client';

import { useEffect, useState } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import Card from '@/components/ui/Card';
import { useGuardPanel, PantallaCarga } from '@/components/layout/useGuardPanel';
import { obtenerAsignacion } from '@/lib/admin';
import { FiAlertCircle } from 'react-icons/fi';

export default function JugadorLayout({ children }) {
  const { loading, autorizado, user } = useGuardPanel('ver_panel_jugador');
  // null = consultando; después { asignado: boolean }
  const [asignacion, setAsignacion] = useState(null);

  useEffect(() => {
    if (!autorizado || !user) return;
    let activo = true;
    obtenerAsignacion(user.id)
      .then((res) => activo && setAsignacion(res))
      .catch(() => activo && setAsignacion({ asignado: false }));
    return () => {
      activo = false;
    };
  }, [autorizado, user]);

  if (loading || !autorizado || !asignacion) return <PantallaCarga />;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <Sidebar role="jugador" />
      <div className="flex-1 flex flex-col min-w-0">
        <Header role="jugador" title="Portal del Jugador" subtitle="Seguimiento de entrenamientos y evolución física" />
        <main className="flex-1 p-4 sm:p-8 max-w-5xl w-full mx-auto">
          {asignacion.asignado ? (
            children
          ) : (
            // Cuenta de jugador sin ficha o sin división: portal vacío hasta que un preparador la asigne.
            <Card className="text-center py-12">
              <FiAlertCircle className="w-10 h-10 mx-auto mb-3 text-amber-500" />
              <p className="text-base font-bold text-slate-900 dark:text-white">
                Tu cuenta todavía no fue asignada a una división. Avisale al club.
              </p>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
}
