'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import IntegranteForm from '@/components/forms/IntegranteForm';
import { cargarDatosAdmin, crearIntegrante, modoDemo } from '@/lib/admin';
import { ETIQUETAS_ROL, VARIANTE_ROL } from '@/lib/permisos';
import { FiCopy, FiCheck, FiAlertTriangle } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function IntegrantesPage() {
  const [datos, setDatos] = useState(null);
  const [guardando, setGuardando] = useState(false);
  // Resultado del alta. La contraseña temporal vive solo acá: al cerrar el modal se descarta.
  const [creado, setCreado] = useState(null);
  const [copiado, setCopiado] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setDatos(await cargarDatosAdmin());
    } catch (err) {
      toast.error(err.message);
      setDatos({ usuarios: [], jugadores: [], divisiones: [] });
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const handleSubmit = async (datosIntegrante) => {
    setGuardando(true);
    try {
      const resultado = await crearIntegrante(datosIntegrante);
      setCreado(resultado);
      setCopiado(false);
      toast.success('Integrante creado.');
      await cargar();
      return true;
    } catch (err) {
      toast.error(err.message);
      return false;
    } finally {
      setGuardando(false);
    }
  };

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(creado.passwordTemporal);
      setCopiado(true);
      toast.success('Contraseña copiada.');
    } catch (e) {
      toast.error('No se pudo copiar. Seleccionala y copiala a mano.');
    }
  };

  const fichasLibres = (datos?.jugadores || []).filter((j) => !j.usuario_id);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">Nuevo Integrante</h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Creá la cuenta de un jugador o de otro preparador. Si es jugador, cargá su ficha y sus divisiones.
        </p>
      </div>

      <Card>
        {!datos ? (
          <p className="text-sm text-slate-500 text-center py-8">Cargando...</p>
        ) : (
          <IntegranteForm
            divisiones={datos.divisiones}
            fichasLibres={fichasLibres}
            onSubmit={handleSubmit}
            loading={guardando}
          />
        )}
      </Card>

      <Modal isOpen={Boolean(creado)} onClose={() => setCreado(null)} title="Integrante creado" size="sm">
        {creado && (
          <div className="space-y-4">
            <div>
              <p className="font-bold text-slate-900 dark:text-white">{creado.usuario.nombre_completo}</p>
              <p className="text-xs text-slate-500">{creado.usuario.email}</p>
              <Badge variant={VARIANTE_ROL[creado.usuario.rol]} size="sm" className="mt-2">
                {ETIQUETAS_ROL[creado.usuario.rol]}
              </Badge>
            </div>

            {creado.passwordTemporal ? (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700 dark:text-slate-300">Contraseña temporal</p>
                <div className="flex items-center gap-2">
                  <code className="flex-1 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-mono text-sm text-slate-900 dark:text-white select-all break-all">
                    {creado.passwordTemporal}
                  </code>
                  <Button size="sm" variant="outline" onClick={copiar} icon={copiado ? <FiCheck /> : <FiCopy />}>
                    {copiado ? 'Copiada' : 'Copiar'}
                  </Button>
                </div>
                <p className="flex items-start gap-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300">
                  <FiAlertTriangle className="mt-0.5 flex-shrink-0" />
                  Se muestra una sola vez. Pasásela al integrante por un medio privado.
                </p>
              </div>
            ) : (
              modoDemo && (
                <p className="text-xs text-slate-600 dark:text-slate-300">
                  Modo demo: no hay contraseña. Se entra desde /login con el email (cualquier contraseña).
                </p>
              )
            )}

            <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
              <Link href="/preparador/administracion/usuarios">
                <Button variant="ghost">Ver usuarios</Button>
              </Link>
              <Button onClick={() => setCreado(null)}>Listo</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
