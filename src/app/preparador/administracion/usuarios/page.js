'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Avatar from '@/components/ui/Avatar';
import Select from '@/components/ui/Select';
import Tabs from '@/components/ui/Tabs';
import { useAuth } from '@/context/AuthContext';
import {
  cargarDatosAdmin,
  cambiarRol,
  cambiarEstadoCuenta,
  fichaDeUsuario,
  motivoBloqueoCambio,
} from '@/lib/admin';
import { ROLES, ETIQUETAS_ROL, VARIANTE_ROL } from '@/lib/permisos';
import { FiSearch, FiUserPlus, FiShield, FiPower } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function UsuariosPage() {
  const { user } = useAuth();
  const [datos, setDatos] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [filtroRol, setFiltroRol] = useState('todos');
  // { tipo: 'rol' | 'estado', usuario }
  const [accion, setAccion] = useState(null);
  const [rolNuevo, setRolNuevo] = useState('jugador');
  const [procesando, setProcesando] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setDatos(await cargarDatosAdmin());
    } catch (err) {
      toast.error(err.message);
      setDatos({ usuarios: [], jugadores: [], divisiones: [] });
    }
  }, []);

  useEffect(() => {
    const tab = new URLSearchParams(window.location.search).get('tab');
    if (tab === 'pendientes') setFiltroRol('pendientes');
    cargar();
  }, [cargar]);

  const usuarios = datos?.usuarios || [];
  const inactivosCount = useMemo(() => usuarios.filter((u) => u.activo === false).length, [usuarios]);

  const filtrados = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();
    return usuarios.filter((u) => {
      const coincideRol =
        filtroRol === 'todos'
          ? true
          : filtroRol === 'pendientes'
          ? u.activo === false
          : u.rol === filtroRol;
      const coincideTexto =
        !texto || u.nombre_completo?.toLowerCase().includes(texto) || u.email?.toLowerCase().includes(texto);
      return coincideRol && coincideTexto;
    });
  }, [usuarios, busqueda, filtroRol]);

  const tabs = [
    { id: 'todos', label: 'Todos', badge: usuarios.length || null },
    { id: 'pendientes', label: 'Pendientes / Inactivas', badge: inactivosCount || null },
    ...ROLES.map((r) => ({
      id: r,
      label: ETIQUETAS_ROL[r],
      badge: usuarios.filter((u) => u.rol === r).length || null,
    })),
  ];

  const abrirCambioRol = (usuario) => {
    setRolNuevo(usuario.rol);
    setAccion({ tipo: 'rol', usuario });
  };

  const cerrarModal = () => {
    if (!procesando) setAccion(null);
  };

  const confirmar = async () => {
    if (!accion) return;
    setProcesando(true);
    try {
      if (accion.tipo === 'rol') {
        await cambiarRol(accion.usuario.id, rolNuevo, user?.id);
        toast.success(`${accion.usuario.nombre_completo} ahora es ${ETIQUETAS_ROL[rolNuevo]}.`);
      } else {
        const activar = accion.usuario.activo === false;
        await cambiarEstadoCuenta(accion.usuario.id, activar, user?.id);
        toast.success(activar ? 'Cuenta aprobada y activada.' : 'Cuenta desactivada.');
      }
      setAccion(null);
      await cargar();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setProcesando(false);
    }
  };

  // Motivo por el que el cambio pendiente no se permite (se muestra en el modal).
  const bloqueoPendiente = accion
    ? motivoBloqueoCambio(
        usuarios,
        accion.usuario,
        accion.tipo === 'rol' ? { rol: rolNuevo } : { activo: accion.usuario.activo === false },
        user?.id
      )
    : null;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Usuarios y Roles</h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Cuentas del club: cambiá roles y activá o desactivá accesos.
          </p>
        </div>
        <Link href="/preparador/administracion/integrantes">
          <Button icon={<FiUserPlus />}>Nuevo integrante</Button>
        </Link>
      </div>

      <Card padding="sm" className="space-y-3">
        <Input
          placeholder="Buscar por nombre o email..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          icon={<FiSearch />}
        />
        <Tabs tabs={tabs} activeTab={filtroRol} onChange={setFiltroRol} />
      </Card>

      <Card padding="none" className="overflow-hidden">
        {!datos ? (
          <p className="p-8 text-center text-sm text-slate-500">Cargando usuarios...</p>
        ) : filtrados.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500">No hay usuarios que coincidan con la búsqueda.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-left text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-bold">Nombre</th>
                  <th className="px-4 py-3 font-bold">Email</th>
                  <th className="px-4 py-3 font-bold">Rol</th>
                  <th className="px-4 py-3 font-bold">Estado</th>
                  <th className="px-4 py-3 font-bold text-right">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {filtrados.map((u) => {
                  const esYo = u.id === user?.id;
                  const activo = u.activo !== false;
                  const ficha = u.rol === 'jugador' ? fichaDeUsuario(datos.jugadores, u.id) : null;
                  const sinAsignar = u.rol === 'jugador' && (!ficha || ficha.divisiones.length === 0);
                  const bloqueoEstado = motivoBloqueoCambio(usuarios, u, { activo: !activo }, user?.id);

                  return (
                    <tr key={u.id} className={activo ? '' : 'opacity-60'}>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar name={u.nombre_completo} size="sm" />
                          <div>
                            <p className="font-bold text-slate-900 dark:text-white">
                              {u.nombre_completo} {esYo && <span className="text-xs text-slate-400">(vos)</span>}
                            </p>
                            {u.rol === 'jugador' && (
                              <p className={`text-[11px] font-semibold ${sinAsignar ? 'text-amber-600 dark:text-amber-400' : 'text-slate-400'}`}>
                                {sinAsignar
                                  ? ficha
                                    ? 'Ficha sin división'
                                    : 'Sin ficha vinculada'
                                  : `Ficha: ${ficha.nombre_completo}`}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-slate-600 dark:text-slate-300">{u.email}</td>
                      <td className="px-4 py-3">
                        <Badge variant={VARIANTE_ROL[u.rol]} size="sm">
                          {ETIQUETAS_ROL[u.rol] || u.rol}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={activo ? 'success' : 'warning'} size="sm" dot>
                          {activo ? 'Activa' : 'Pendiente / Inactiva'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            icon={<FiShield />}
                            disabled={esYo}
                            title={esYo ? 'No podés cambiar tu propio rol' : undefined}
                            onClick={() => abrirCambioRol(u)}
                          >
                            Rol
                          </Button>
                          <Button
                            size="sm"
                            variant={activo ? 'ghost' : 'secondary'}
                            icon={<FiPower />}
                            disabled={Boolean(bloqueoEstado)}
                            title={bloqueoEstado || undefined}
                            onClick={() => setAccion({ tipo: 'estado', usuario: u })}
                          >
                            {activo ? 'Desactivar' : 'Aprobar / Activar'}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Confirmación de cambio de rol o de estado */}
      <Modal
        isOpen={Boolean(accion)}
        onClose={cerrarModal}
        title={accion?.tipo === 'rol' ? 'Cambiar rol' : accion?.usuario.activo === false ? 'Aprobar / Activar cuenta' : 'Desactivar cuenta'}
        size="sm"
      >
        {accion && (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar name={accion.usuario.nombre_completo} size="md" />
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{accion.usuario.nombre_completo}</p>
                <p className="text-xs text-slate-500">{accion.usuario.email}</p>
              </div>
            </div>

            {accion.tipo === 'rol' ? (
              <>
                <Select
                  label="Nuevo rol"
                  value={rolNuevo}
                  onChange={(e) => setRolNuevo(e.target.value)}
                  options={ROLES.map((r) => ({ value: r, label: ETIQUETAS_ROL[r] }))}
                />
                {rolNuevo !== accion.usuario.rol && (
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Vas a pasar esta cuenta de <strong>{ETIQUETAS_ROL[accion.usuario.rol]}</strong> a{' '}
                    <strong>{ETIQUETAS_ROL[rolNuevo]}</strong>.
                    {rolNuevo === 'preparador' && ' Va a poder gestionar usuarios, roles y divisiones de todo el club.'}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-slate-600 dark:text-slate-300">
                {accion.usuario.activo === false
                  ? 'La cuenta va a poder volver a entrar a su panel.'
                  : 'La cuenta no va a poder entrar a ningún panel hasta que la vuelvas a activar.'}
              </p>
            )}

            {bloqueoPendiente && (
              <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{bloqueoPendiente}</p>
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button variant="ghost" onClick={cerrarModal} disabled={procesando}>
                Cancelar
              </Button>
              <Button
                variant={accion.tipo === 'estado' && accion.usuario.activo !== false ? 'danger' : 'primary'}
                onClick={confirmar}
                loading={procesando}
                disabled={
                  Boolean(bloqueoPendiente) || (accion.tipo === 'rol' && rolNuevo === accion.usuario.rol)
                }
              >
                Confirmar
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
