'use client';

import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { useGuardPanel, PantallaCarga } from '@/components/layout/useGuardPanel';

// Solo preparadores: incluye la sección Administración (/preparador/administracion).
export default function PreparadorLayout({ children }) {
  const { loading, autorizado } = useGuardPanel('ver_panel_preparador');

  if (loading || !autorizado) return <PantallaCarga />;

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950">
      <Sidebar role="preparador" />
      <div className="flex-1 flex flex-col min-w-0">
        <Header role="preparador" title="Área de Rendimiento Físico" subtitle="Club Atlético Mitre — Gestión de Plantel" />
        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
