'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Avatar from '@/components/ui/Avatar';
import { cargarDatosAdmin, cuentasSinAsignar } from '@/lib/admin';
import { getDivisionInfo } from '@/data/mockData';
import { FiAlertTriangle, FiArrowRight, FiUsers, FiUserPlus } from 'react-icons/fi';

// Sección "Administración del club" del dashboard del preparador: aviso de
// cuentas sin asignar, cuentas por rol y jugadores por división.
export default function SeccionAdministracion() {
  const [datos, setDatos] = useState(null);

  useEffect(() => {
    // Si falla la carga, la sección no se muestra: el resto del dashboard sigue andando.
    cargarDatosAdmin()
      .then(setDatos)
      .catch((err) => console.warn('No se pudo cargar la administración:', err.message));
  }, []);

  if (!datos) return null;

  const { usuarios, jugadores, divisiones } = datos;
  const activos = (rol) => usuarios.filter((u) => u.rol === rol && u.activo !== false).length;
  const desactivadas = usuarios.filter((u) => u.activo === false).length;
  const pendientes = cuentasSinAsignar(usuarios, jugadores);
  const sinDivision = jugadores.filter((j) => j.divisiones.length === 0).length;

  return (
    <div className="space-y-4">
      {/* Aviso de solicitudes de registro pendientes o cuentas inactivas */}
      {desactivadas > 0 && (
        <div className="p-4 rounded-2xl border-2 border-blue-400 dark:border-blue-600 bg-blue-50 dark:bg-blue-950/40 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-extrabold text-blue-900 dark:text-blue-200 text-sm sm:text-base">
              {desactivadas === 1
                ? '1 cuenta pendiente de aprobación o inactiva'
                : `${desactivadas} cuentas pendientes de aprobación o inactivas`}
            </h2>
            <p className="text-xs text-blue-800 dark:text-blue-300">
              Las personas que se registran quedan bloqueadas hasta que un preparador las apruebe.
            </p>
          </div>
          <Link href="/preparador/administracion/usuarios?tab=pendientes">
            <Button size="sm" variant="primary">
              Revisar <FiArrowRight />
            </Button>
          </Link>
        </div>
      )}

      {/* Aviso destacado: cuentas de jugador que todavía ven su portal vacío */}
      {pendientes.length > 0 && (
        <div className="p-4 sm:p-5 rounded-2xl border-2 border-amber-400 dark:border-amber-600 bg-amber-50 dark:bg-amber-950/40 space-y-3">
          <div className="flex items-start gap-3">
            <FiAlertTriangle className="w-6 h-6 text-amber-600 dark:text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h2 className="font-extrabold text-amber-900 dark:text-amber-200">
                {pendientes.length === 1
                  ? '1 cuenta de jugador SIN ASIGNAR'
                  : `${pendientes.length} cuentas de jugador SIN ASIGNAR`}
              </h2>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Hasta que tengan ficha y al menos una división, ven su portal vacío.
              </p>
            </div>
          </div>
          <ul className="space-y-2">
            {pendientes.map(({ usuario, ficha }) => (
              <li
                key={usuario.id}
                className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-white/70 dark:bg-slate-900/60"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar name={usuario.nombre_completo} size="sm" />
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-slate-900 dark:text-white truncate">{usuario.nombre_completo}</p>
                    <p className="text-[11px] text-slate-500 truncate">
                      {usuario.email} · {ficha ? 'ficha sin división' : 'sin ficha vinculada'}
                    </p>
                  </div>
                </div>
                <Link href="/preparador/administracion/divisiones#sin-asignar">
                  <Button size="sm" variant="outline">
                    Asignar <FiArrowRight />
                  </Button>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <Card
        title="Administración del club"
        subtitle="Cuentas, roles y divisiones"
        action={
          <div className="flex gap-2">
            <Link href="/preparador/administracion/usuarios">
              <Button size="sm" variant="outline" icon={<FiUsers />}>
                Usuarios
              </Button>
            </Link>
            <Link href="/preparador/administracion/integrantes">
              <Button size="sm" icon={<FiUserPlus />}>
                Nuevo integrante
              </Button>
            </Link>
          </div>
        }
      >
        <div className="grid grid-cols-3 gap-3 mb-4">
          {[
            ['Preparadores', activos('preparador')],
            ['Jugadores', activos('jugador')],
            ['Pendientes / Inact.', desactivadas],
          ].map(([titulo, valor]) => (
            <div
              key={titulo}
              className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-center"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">{titulo}</p>
              <p className="text-2xl font-black text-slate-900 dark:text-white mt-1">{valor}</p>
            </div>
          ))}
        </div>

        <p className="text-xs font-bold text-slate-700 dark:text-slate-300 mb-2">
          Jugadores por división <span className="font-normal text-slate-400">(un jugador puede contar en más de una)</span>
        </p>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
          {divisiones.map((d) => {
            const total = jugadores.filter((j) => j.divisiones.some((x) => x.division_id === d.id)).length;
            return (
              <Link
                key={d.id}
                href="/preparador/administracion/divisiones"
                className={`p-2.5 rounded-xl border text-center hover:opacity-80 transition-opacity ${getDivisionInfo(d.nombre).badgeClass}`}
              >
                <p className="text-[11px] font-bold uppercase tracking-wider">{d.nombre}</p>
                <p className="text-xl font-black">{total}</p>
              </Link>
            );
          })}
        </div>
        {sinDivision > 0 && (
          <p className="mt-3 text-xs font-semibold text-amber-600 dark:text-amber-400">
            {sinDivision} ficha(s) sin ninguna división asignada.
          </p>
        )}
      </Card>
    </div>
  );
}
