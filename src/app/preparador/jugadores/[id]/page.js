'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import dynamic from 'next/dynamic';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Tabs from '@/components/ui/Tabs';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import PlayerForm from '@/components/forms/PlayerForm';
import {
  mockJugadores,
  mockComentariosJugador,
  getDivisionInfo,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import {
  FiArrowLeft,
  FiCheck,
  FiX,
  FiSend,
  FiEdit2,
  FiStar,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const LineChart = dynamic(() => import('@/components/charts/LineChart'), { ssr: false });

export default function JugadorDetallePage() {
  const params = useParams();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('entrenamientos');
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [comentarios, setComentarios] = useState(mockComentariosJugador);
  const [nuevoComentario, setNuevoComentario] = useState('');
  const [tipoComentario, setTipoComentario] = useState('Entrenamiento');
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  useEffect(() => {
    setJugadores(getStoredData('jugadores', mockJugadores));
    setComentarios(getStoredData('comentarios_jugador', mockComentariosJugador));
  }, []);

  const jugador = jugadores.find((j) => j.id === params.id) || jugadores[0];
  const comentariosDelJugador = comentarios.filter((c) => c.jugador_id === jugador.id);

  const divisionPrincipal =
    jugador.divisiones?.find((d) => d.es_principal) ||
    jugador.divisiones?.[0] || { nombre: jugador.division || 'Primera' };
  const divisionesSecundarias =
    jugador.divisiones?.filter((d) => !d.es_principal) || [];

  const handleUpdatePlayer = (datosActualizados) => {
    const updatedJugador = {
      ...jugador,
      ...datosActualizados,
      nombre_completo: `${datosActualizados.nombre} ${datosActualizados.apellido}`,
      // Aseguramos conservar su historial
      historialEntrenamientos: jugador.historialEntrenamientos || [],
      historialPeso: jugador.historialPeso || [],
    };

    const updatedList = jugadores.map((j) => (j.id === jugador.id ? updatedJugador : j));
    setJugadores(updatedList);
    saveStoredData('jugadores', updatedList);
    setIsEditModalOpen(false);
    toast.success('¡Ficha y divisiones del jugador actualizadas!');
  };

  const tabs = [
    { id: 'entrenamientos', label: '✔ Entrenamientos Hechos' },
    { id: 'peso', label: '⚖️ Historial de Peso' },
    { id: 'comentarios', label: '💬 Devoluciones y Mensajes' },
  ];

  const enviarComentario = (e) => {
    e.preventDefault();
    if (!nuevoComentario.trim()) return;

    const nuevo = {
      id: Date.now().toString(),
      jugador_id: jugador.id,
      autor: 'Prof. Carlos Martínez (PF)',
      fecha: new Date().toLocaleDateString('es-AR'),
      tipo: tipoComentario,
      texto: nuevoComentario,
    };

    const updated = [nuevo, ...comentarios];
    setComentarios(updated);
    saveStoredData('comentarios_jugador', updated);
    setNuevoComentario('');
    toast.success('¡Comentario enviado al jugador!');
  };

  const fechasPeso = jugador.historialPeso?.map((h) => h.fecha) || [];
  const valoresPeso = jugador.historialPeso?.map((h) => h.peso) || [];

  return (
    <div className="space-y-6">
      {/* Botón Volver */}
      <button
        onClick={() => router.push('/preparador/jugadores')}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-500 hover:text-blue-600 transition-colors"
      >
        <FiArrowLeft className="w-4 h-4" /> Volver al Plantel
      </button>

      {/* Header Ficha Jugador Simple con Múltiples Divisiones */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
        <div className="flex items-center gap-4">
          <Avatar name={jugador.nombre_completo} size="xl" />
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
                #{jugador.numero_camiseta} {jugador.nombre_completo}
              </h1>
              <span
                className={`inline-flex items-center gap-1 text-xs font-extrabold px-3 py-1 rounded-full border ${
                  getDivisionInfo(divisionPrincipal.nombre).badgeClass
                }`}
              >
                <FiStar className="w-3 h-3 fill-current" />
                {divisionPrincipal.nombre} (Principal)
              </span>
            </div>

            {/* Divisiones adicionales */}
            {divisionesSecundarias.length > 0 && (
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <span>Otras divisiones:</span>
                {divisionesSecundarias.map((ds) => (
                  <span
                    key={ds.division_id}
                    className="font-bold px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300"
                  >
                    {ds.nombre}
                  </span>
                ))}
              </div>
            )}

            <p className="text-xs sm:text-sm font-semibold text-blue-600 dark:text-blue-400">
              {jugador.posicion} • Pierna: {jugador.pierna_habil || 'Derecha'}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Edad: {jugador.edad || '-'} años • Peso actual: <strong>{jugador.peso_kg || '-'} kg</strong> • Contacto: {jugador.contacto_emergencia || '-'}
            </p>
          </div>
        </div>

        <Button variant="outline" icon={<FiEdit2 />} onClick={() => setIsEditModalOpen(true)}>
          Editar Jugador / Divisiones
        </Button>
      </div>

      {/* Pestañas de detalle */}
      <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

      {/* 1. Tab Entrenamientos Completados */}
      {activeTab === 'entrenamientos' && (
        <Card title="Historial de Entrenamientos y Rutinas" subtitle="Control de cumplimiento simple">
          {jugador.historialEntrenamientos && jugador.historialEntrenamientos.length > 0 ? (
            <div className="divide-y divide-slate-100 dark:border-slate-800">
              {jugador.historialEntrenamientos.map((h) => (
                <div key={h.id} className="py-3.5 flex items-center justify-between text-xs sm:text-sm">
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{h.rutina}</p>
                    <span className="text-[11px] text-slate-400">Fecha: {h.fecha}</span>
                  </div>
                  <div>
                    {h.completado ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 font-bold text-xs border border-emerald-200 dark:border-emerald-800">
                        <FiCheck className="w-4 h-4" /> Completó
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-bold text-xs border border-rose-200 dark:border-rose-800">
                        <FiX className="w-4 h-4" /> No completó
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-6 text-center">
              Este jugador aún no tiene registros de entrenamientos.
            </p>
          )}
        </Card>
      )}

      {/* 2. Tab Historial de Peso */}
      {activeTab === 'peso' && (
        <div className="space-y-6">
          {fechasPeso.length > 1 && (
            <LineChart
              labels={fechasPeso}
              datasets={[
                {
                  label: 'Peso corporal (kg)',
                  data: valoresPeso,
                  color: 'blue',
                },
              ]}
              title="⚖️ Evolución de Peso"
              subtitle="Control simple de peso en el tiempo"
              yAxisLabel="kg"
            />
          )}

          <Card title="Registros de Peso Cargados" subtitle="Historial de pesajes">
            {jugador.historialPeso && jugador.historialPeso.length > 0 ? (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {jugador.historialPeso.map((p, idx) => (
                  <div key={idx} className="py-3 flex items-center justify-between text-xs sm:text-sm">
                    <span className="text-slate-500 font-medium">Fecha: {p.fecha}</span>
                    <span className="font-black text-slate-900 dark:text-white text-base">
                      {p.peso} kg
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                El jugador aún no ha registrado pesos.
              </p>
            )}
          </Card>
        </div>
      )}

      {/* 3. Tab Devoluciones / Comentarios */}
      {activeTab === 'comentarios' && (
        <div className="space-y-6">
          <Card title="Dejar Comentario o Devolución" subtitle="El jugador lo verá de inmediato en su aplicación">
            <form onSubmit={enviarComentario} className="space-y-4">
              <div className="flex gap-2">
                {['Entrenamiento', 'Partido', 'General'].map((tipo) => (
                  <button
                    key={tipo}
                    type="button"
                    onClick={() => setTipoComentario(tipo)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                      tipoComentario === tipo
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {tipo}
                  </button>
                ))}
              </div>

              <Input
                type="textarea"
                rows={3}
                placeholder="Escribí aquí una felicitación, recomendación o indicación para el jugador..."
                value={nuevoComentario}
                onChange={(e) => setNuevoComentario(e.target.value)}
                required
              />

              <div className="flex justify-end">
                <Button type="submit" icon={<FiSend />}>
                  Enviar Devolución
                </Button>
              </div>
            </form>
          </Card>

          <Card title="Comentarios y Devoluciones Anteriores">
            {comentariosDelJugador.length > 0 ? (
              <div className="space-y-3">
                {comentariosDelJugador.map((c) => (
                  <div
                    key={c.id}
                    className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 dark:text-white">{c.autor}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant="warning">{c.tipo}</Badge>
                        <span className="text-[11px] text-slate-400">{c.fecha}</span>
                      </div>
                    </div>
                    <p className="text-slate-700 dark:text-slate-300">"{c.texto}"</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 py-6 text-center">
                Aún no has dejado devoluciones para este jugador.
              </p>
            )}
          </Card>
        </div>
      )}

      {/* Modal Editar Jugador con Selector Múltiple */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        title={`Editar Ficha: ${jugador.nombre_completo}`}
        size="md"
      >
        <PlayerForm initialData={jugador} onSubmit={handleUpdatePlayer} onCancel={() => setIsEditModalOpen(false)} />
      </Modal>
    </div>
  );
}
