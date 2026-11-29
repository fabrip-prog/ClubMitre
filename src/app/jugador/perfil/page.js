'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Avatar from '@/components/ui/Avatar';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import toast from 'react-hot-toast';
import {
  mockJugadores,
  mockComentariosJugador,
  getDivisionInfo,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import { FiMessageSquare, FiSave, FiStar } from 'react-icons/fi';

export default function MiPerfilPage() {
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [comentarios, setComentarios] = useState(mockComentariosJugador);
  const [peso, setPeso] = useState(71.5);
  const [contacto, setContacto] = useState('');

  useEffect(() => {
    const listJ = getStoredData('jugadores', mockJugadores);
    const listC = getStoredData('comentarios_jugador', mockComentariosJugador);
    setJugadores(listJ);
    setComentarios(listC);
    if (listJ[0]) {
      setPeso(listJ[0].peso_kg || 71.5);
      setContacto(listJ[0].contacto_emergencia || '');
    }
  }, []);

  const jugador = jugadores[0] || mockJugadores[0];
  const misComentarios = comentarios.filter((c) => c.jugador_id === jugador.id);

  const misDivisiones = jugador.divisiones || [
    { division_id: 'div-primera', nombre: jugador.division || 'Primera', es_principal: true },
  ];
  const divisionPrincipal = misDivisiones.find((d) => d.es_principal) || misDivisiones[0];
  const divisionesSecundarias = misDivisiones.filter((d) => !d.es_principal);

  const guardarCambios = (e) => {
    e.preventDefault();
    const updatedJugador = {
      ...jugador,
      peso_kg: Number(peso),
      contacto_emergencia: contacto,
    };
    const updatedList = jugadores.map((j) => (j.id === jugador.id ? updatedJugador : j));
    setJugadores(updatedList);
    saveStoredData('jugadores', updatedList);
    toast.success('¡Perfil actualizado con éxito!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Mi Perfil
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Tus datos de jugador, divisiones y devoluciones del preparador físico
        </p>
      </div>

      {/* Tarjeta de Perfil con Divisiones */}
      <div className="flex flex-col sm:flex-row items-center gap-5 p-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm">
        <Avatar name={jugador.nombre_completo} size="xl" />
        <div className="text-center sm:text-left space-y-1.5">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 dark:text-white">
              #{jugador.numero_camiseta} {jugador.nombre_completo}
            </h2>
            <span
              className={`inline-flex items-center gap-1 text-xs font-black px-3 py-1 rounded-full border ${
                getDivisionInfo(divisionPrincipal.nombre).badgeClass
              }`}
            >
              <FiStar className="w-3.5 h-3.5 fill-current" />
              {divisionPrincipal.nombre} (Principal)
            </span>
          </div>

          {/* Divisiones adicionales */}
          {divisionesSecundarias.length > 0 && (
            <div className="flex items-center justify-center sm:justify-start gap-1.5 text-xs text-slate-500">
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
            {jugador.posicion} • Pierna {jugador.pierna_habil || 'Derecha'}
          </p>
          <p className="text-xs text-slate-500">
            Edad: {jugador.edad || 21} años • Peso actual: <strong>{jugador.peso_kg || peso} kg</strong>
          </p>
        </div>
      </div>

      {/* Actualización de Datos Básicos */}
      <Card title="Actualizar Mis Datos">
        <form onSubmit={guardarCambios} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Mi Peso Actual (kg)"
              type="number"
              step="0.1"
              value={peso}
              onChange={(e) => setPeso(e.target.value)}
              required
            />
            <Input
              label="Contacto de Emergencia"
              value={contacto}
              onChange={(e) => setContacto(e.target.value)}
              placeholder="Ej: +54 385 4123456 (Mamá)"
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" icon={<FiSave />}>
              Guardar Cambios
            </Button>
          </div>
        </form>
      </Card>

      {/* Devoluciones y Comentarios del Preparador */}
      <Card
        title="💬 Devoluciones del Preparador Físico"
        subtitle="Comentarios y recomendaciones recibidas"
      >
        {misComentarios.length > 0 ? (
          <div className="space-y-3">
            {misComentarios.map((c) => (
              <div
                key={c.id}
                className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-sm text-slate-900 dark:text-white">{c.autor}</span>
                    <Badge variant="warning">{c.tipo}</Badge>
                  </div>
                  <span className="text-[11px] text-slate-400">{c.fecha}</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 italic">
                  "{c.texto}"
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-slate-500 py-6 text-center">
            Aún no recibiste devoluciones de tu preparador físico.
          </p>
        )}
      </Card>
    </div>
  );
}
