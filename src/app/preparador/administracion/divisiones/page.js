'use client';

import { useCallback, useEffect, useState } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Avatar from '@/components/ui/Avatar';
import Select from '@/components/ui/Select';
import Tabs from '@/components/ui/Tabs';
import DivisionSelector from '@/components/forms/DivisionSelector';
import {
  cargarDatosAdmin,
  cuentasSinAsignar,
  asignarDivisiones,
  agregarADivision,
  quitarDeDivision,
  vincularJugador,
  desvincularJugador,
} from '@/lib/admin';
import { getDivisionInfo } from '@/data/mockData';
import { FiStar, FiPlus, FiX, FiLink, FiLayers, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';

const SIN_DIVISION = 'sin-division';

export default function DivisionesPage() {
  const [datos, setDatos] = useState(null);
  const [tab, setTab] = useState(null);
  const [jugadorAAgregar, setJugadorAAgregar] = useState('');
  const [procesando, setProcesando] = useState(false);
  // Modal de divisiones de una ficha: { ficha, seleccion }
  const [edicion, setEdicion] = useState(null);
  // Modal de vínculo cuenta ↔ ficha: { ficha?, usuario?, elegido }
  const [vinculo, setVinculo] = useState(null);

  const cargar = useCallback(async () => {
    try {
      const nuevos = await cargarDatosAdmin();
      setDatos(nuevos);
      setTab((actual) => actual || nuevos.divisiones[0]?.id || SIN_DIVISION);
    } catch (err) {
      toast.error(err.message);
      setDatos({ usuarios: [], jugadores: [], divisiones: [] });
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  // Corre una acción de la capa de datos, avisa y recarga.
  const ejecutar = async (fn, mensajeOk) => {
    setProcesando(true);
    try {
      await fn();
      toast.success(mensajeOk);
      await cargar();
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    } finally {
      setProcesando(false);
    }
  };

  if (!datos) return <p className="text-sm text-slate-500 text-center py-12">Cargando divisiones...</p>;

  const { usuarios, jugadores, divisiones } = datos;
  const divisionActual = divisiones.find((d) => d.id === tab) || null;
  const enDivision = (j, divId) => j.divisiones.some((d) => d.division_id === divId);
  const listado =
    tab === SIN_DIVISION
      ? jugadores.filter((j) => j.divisiones.length === 0)
      : jugadores.filter((j) => enDivision(j, tab));
  const candidatos = divisionActual ? jugadores.filter((j) => !enDivision(j, divisionActual.id)) : [];

  const usuarioPorId = (id) => usuarios.find((u) => u.id === id) || null;
  // Cuentas de jugador activas que todavía no tienen ficha
  const cuentasLibres = usuarios.filter(
    (u) => u.rol === 'jugador' && u.activo !== false && !jugadores.some((j) => j.usuario_id === u.id)
  );
  const fichasLibres = jugadores.filter((j) => !j.usuario_id);
  const pendientes = cuentasSinAsignar(usuarios, jugadores);

  const tabs = [
    ...divisiones.map((d) => ({
      id: d.id,
      label: d.nombre,
      badge: jugadores.filter((j) => enDivision(j, d.id)).length || null,
    })),
    { id: SIN_DIVISION, label: 'Sin división', badge: jugadores.filter((j) => !j.divisiones.length).length || null },
  ];

  const agregar = async () => {
    const ficha = jugadores.find((j) => j.id === jugadorAAgregar);
    if (!ficha || !divisionActual) return;
    const ok = await ejecutar(
      () => agregarADivision(ficha, divisionActual),
      `${ficha.nombre_completo} agregado a ${divisionActual.nombre}.`
    );
    if (ok) setJugadorAAgregar('');
  };

  const guardarEdicion = async () => {
    const ok = await ejecutar(
      () => asignarDivisiones(edicion.ficha.id, edicion.seleccion),
      'Divisiones actualizadas.'
    );
    if (ok) setEdicion(null);
  };

  const guardarVinculo = async () => {
    const fichaId = vinculo.ficha?.id || vinculo.elegido;
    const usuarioId = vinculo.usuario?.id || vinculo.elegido;
    if (!fichaId || !usuarioId) {
      toast.error(vinculo.ficha ? 'Elegí una cuenta.' : 'Elegí una ficha.');
      return;
    }
    const ok = await ejecutar(() => vincularJugador(fichaId, usuarioId), 'Cuenta vinculada con la ficha.');
    if (ok) setVinculo(null);
  };

  const desvincular = async () => {
    const ok = await ejecutar(() => desvincularJugador(vinculo.ficha.id), 'Cuenta desvinculada.');
    if (ok) setVinculo(null);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Divisiones</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Asigná jugadores a divisiones (mínimo una, con una principal) y vinculá cuentas con fichas.
        </p>
      </div>

      <Card padding="none">
        <div className="px-4 pt-2">
          <Tabs tabs={tabs} activeTab={tab} onChange={setTab} />
        </div>

        <div className="p-4 sm:p-6 space-y-4">
          {divisionActual && (
            <div className="flex flex-col sm:flex-row sm:items-end gap-3">
              <div className="flex-1">
                <Select
                  label={`Asignar jugador a ${divisionActual.nombre}`}
                  value={jugadorAAgregar}
                  onChange={(e) => setJugadorAAgregar(e.target.value)}
                  options={[
                    { value: '', label: candidatos.length ? 'Elegí un jugador...' : 'Todos los jugadores ya están en esta división' },
                    ...candidatos.map((j) => ({
                      value: j.id,
                      label: `${j.numero_camiseta != null ? `#${j.numero_camiseta} ` : ''}${j.nombre_completo}`,
                    })),
                  ]}
                />
              </div>
              <Button icon={<FiPlus />} onClick={agregar} disabled={!jugadorAAgregar} loading={procesando}>
                Agregar
              </Button>
            </div>
          )}

          {listado.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              {tab === SIN_DIVISION ? 'Todas las fichas tienen al menos una división.' : 'Esta división todavía no tiene jugadores.'}
            </p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {listado.map((j) => {
                const cuenta = j.usuario_id ? usuarioPorId(j.usuario_id) : null;
                const esPrincipalAca = divisionActual && j.divisiones.find((d) => d.division_id === divisionActual.id)?.es_principal;
                const unicaDivision = j.divisiones.length === 1;

                return (
                  <li key={j.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <Avatar name={j.nombre_completo} size="md" />
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white truncate">
                          {j.numero_camiseta != null && `#${j.numero_camiseta} `}
                          {j.nombre_completo}
                          {esPrincipalAca && (
                            <span className="ml-2 inline-flex items-center gap-1 text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                              <FiStar className="fill-amber-500 text-amber-500" /> Principal
                            </span>
                          )}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          <span className="text-xs text-slate-500">{j.posicion}</span>
                          {j.divisiones.map((d) => (
                            <span
                              key={d.division_id}
                              className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${getDivisionInfo(d.nombre).badgeClass}`}
                            >
                              {d.es_principal ? '⭐ ' : ''}
                              {d.nombre}
                            </span>
                          ))}
                          <Badge variant={cuenta ? 'success' : 'neutral'} size="sm">
                            {cuenta ? `Cuenta: ${cuenta.email}` : 'Sin cuenta'}
                          </Badge>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 sm:justify-end">
                      <Button
                        size="sm"
                        variant="outline"
                        icon={<FiLayers />}
                        onClick={() => setEdicion({ ficha: j, seleccion: j.divisiones })}
                      >
                        Divisiones
                      </Button>
                      <Button size="sm" variant="outline" icon={<FiLink />} onClick={() => setVinculo({ ficha: j, elegido: '' })}>
                        Cuenta
                      </Button>
                      {divisionActual && (
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<FiX />}
                          disabled={unicaDivision || procesando}
                          title={unicaDivision ? 'Es su única división: asignale otra antes de quitarlo.' : undefined}
                          onClick={() =>
                            ejecutar(
                              () => quitarDeDivision(j, divisionActual),
                              `${j.nombre_completo} quitado de ${divisionActual.nombre}.`
                            )
                          }
                        >
                          Quitar
                        </Button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </Card>

      {/* Cuentas de jugador sin ficha o sin división */}
      <div id="sin-asignar">
        <Card
          title="Cuentas sin asignar"
          subtitle="Cuentas de jugador que todavía ven el portal vacío"
        >
          {pendientes.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">No hay cuentas pendientes. 🎉</p>
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-800">
              {pendientes.map(({ usuario, ficha }) => (
                <li key={usuario.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar name={usuario.nombre_completo} size="sm" />
                    <div className="min-w-0">
                      <p className="font-bold text-sm text-slate-900 dark:text-white truncate">{usuario.nombre_completo}</p>
                      <p className="text-xs text-slate-500 truncate">{usuario.email}</p>
                    </div>
                    <Badge variant="warning" size="sm" dot>
                      {ficha ? 'Ficha sin división' : 'Sin ficha'}
                    </Badge>
                  </div>
                  {ficha ? (
                    <Button
                      size="sm"
                      icon={<FiLayers />}
                      onClick={() => setEdicion({ ficha, seleccion: ficha.divisiones })}
                    >
                      Asignar divisiones
                    </Button>
                  ) : (
                    <Button size="sm" icon={<FiLink />} onClick={() => setVinculo({ usuario, elegido: '' })}>
                      Vincular a una ficha
                    </Button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* Editar divisiones de una ficha */}
      <Modal
        isOpen={Boolean(edicion)}
        onClose={() => !procesando && setEdicion(null)}
        title={edicion ? `Divisiones de ${edicion.ficha.nombre_completo}` : ''}
        size="md"
      >
        {edicion && (
          <div className="space-y-4">
            <DivisionSelector
              value={edicion.seleccion}
              onChange={(seleccion) => setEdicion((prev) => ({ ...prev, seleccion }))}
              opciones={divisiones}
            />
            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Button variant="ghost" onClick={() => setEdicion(null)} disabled={procesando}>
                Cancelar
              </Button>
              <Button onClick={guardarEdicion} loading={procesando}>
                Guardar divisiones
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Vincular cuenta ↔ ficha (desde la ficha o desde la cuenta sin asignar) */}
      <Modal
        isOpen={Boolean(vinculo)}
        onClose={() => !procesando && setVinculo(null)}
        title={vinculo?.ficha ? `Cuenta de ${vinculo.ficha.nombre_completo}` : 'Vincular cuenta con una ficha'}
        size="sm"
      >
        {vinculo && (
          <div className="space-y-4">
            {vinculo.ficha?.usuario_id ? (
              <>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  Esta ficha está vinculada a{' '}
                  <strong>{usuarioPorId(vinculo.ficha.usuario_id)?.email || 'una cuenta'}</strong>. Si la desvinculás, esa
                  cuenta va a ver el portal vacío.
                </p>
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <Button variant="ghost" onClick={() => setVinculo(null)} disabled={procesando}>
                    Cancelar
                  </Button>
                  <Button variant="danger" onClick={desvincular} loading={procesando}>
                    Desvincular
                  </Button>
                </div>
              </>
            ) : (
              <>
                {vinculo.ficha ? (
                  <Select
                    label="Cuenta de jugador sin ficha"
                    value={vinculo.elegido}
                    onChange={(e) => setVinculo((prev) => ({ ...prev, elegido: e.target.value }))}
                    options={[
                      { value: '', label: cuentasLibres.length ? 'Elegí una cuenta...' : 'No hay cuentas de jugador libres' },
                      ...cuentasLibres.map((u) => ({ value: u.id, label: `${u.nombre_completo} (${u.email})` })),
                    ]}
                  />
                ) : (
                  <>
                    <p className="text-sm text-slate-600 dark:text-slate-300">
                      Cuenta: <strong>{vinculo.usuario.nombre_completo}</strong> ({vinculo.usuario.email})
                    </p>
                    <Select
                      label="Ficha de jugador sin cuenta"
                      value={vinculo.elegido}
                      onChange={(e) => setVinculo((prev) => ({ ...prev, elegido: e.target.value }))}
                      options={[
                        { value: '', label: fichasLibres.length ? 'Elegí una ficha...' : 'No hay fichas libres' },
                        ...fichasLibres.map((j) => ({
                          value: j.id,
                          label: `${j.numero_camiseta != null ? `#${j.numero_camiseta} ` : ''}${j.nombre_completo}${
                            j.divisiones.length ? '' : ' (sin división)'
                          }`,
                        })),
                      ]}
                    />
                    {fichasLibres.length === 0 && (
                      <p className="flex items-start gap-1.5 text-xs text-amber-700 dark:text-amber-300">
                        <FiAlertTriangle className="mt-0.5 flex-shrink-0" />
                        Cargá primero la ficha desde el plantel del preparador o creá el integrante desde &quot;Nuevo integrante&quot;.
                      </p>
                    )}
                  </>
                )}
                <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <Button variant="ghost" onClick={() => setVinculo(null)} disabled={procesando}>
                    Cancelar
                  </Button>
                  <Button onClick={guardarVinculo} loading={procesando} disabled={!vinculo.elegido}>
                    Vincular
                  </Button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
