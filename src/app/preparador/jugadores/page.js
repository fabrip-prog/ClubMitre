'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Avatar from '@/components/ui/Avatar';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import PlayerForm from '@/components/forms/PlayerForm';
import {
  mockJugadores,
  mockDivisiones,
  getDivisionInfo,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import Link from 'next/link';
import { FiPlus, FiSearch, FiArrowRight, FiStar } from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function JugadoresPage() {
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [busqueda, setBusqueda] = useState('');
  const [filtroDivision, setFiltroDivision] = useState('Todas');
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    setJugadores(getStoredData('jugadores', mockJugadores));
  }, []);

  const filtrados = jugadores.filter((j) => {
    const coincideBusqueda =
      j.nombre_completo.toLowerCase().includes(busqueda.toLowerCase()) ||
      j.numero_camiseta.toString().includes(busqueda) ||
      j.posicion.toLowerCase().includes(busqueda.toLowerCase());

    const coincideDiv =
      filtroDivision === 'Todas' ||
      j.divisiones?.some((d) => d.nombre.toLowerCase() === filtroDivision.toLowerCase()) ||
      j.division?.toLowerCase() === filtroDivision.toLowerCase();

    return coincideBusqueda && coincideDiv;
  });

  const handleCreatePlayer = (nuevo) => {
    const jugadorCreado = {
      ...nuevo,
      id: (jugadores.length + 1).toString(),
      nombre_completo: `${nuevo.nombre} ${nuevo.apellido}`,
      historialPeso: nuevo.peso_kg
        ? [{ fecha: new Date().toLocaleDateString('es-AR'), peso: Number(nuevo.peso_kg) }]
        : [],
      historialEntrenamientos: [],
    };
    const updated = [jugadorCreado, ...jugadores];
    setJugadores(updated);
    saveStoredData('jugadores', updated);
    setIsModalOpen(false);
    toast.success(`¡Jugador ${jugadorCreado.nombre_completo} agregado con éxito!`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Plantel de Jugadores
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Pertenencia a divisiones, seguimiento de entrenamientos y fichas individuales
          </p>
        </div>
        <Button onClick={() => setIsModalOpen(true)} icon={<FiPlus />}>
          Agregar Jugador
        </Button>
      </div>

      {/* Filtros por División y Búsqueda */}
      <Card className="p-4 space-y-3">
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="w-full sm:flex-1">
            <Input
              placeholder="Buscar por nombre, apellido o camiseta..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              icon={<FiSearch />}
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 no-scrollbar">
            <button
              onClick={() => setFiltroDivision('Todas')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filtroDivision === 'Todas'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
              }`}
            >
              Todas
            </button>
            {mockDivisiones.map((d) => (
              <button
                key={d.id}
                onClick={() => setFiltroDivision(d.nombre)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                  filtroDivision === d.nombre
                    ? 'bg-blue-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800'
                }`}
              >
                {d.nombre}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Grid de Jugadores */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filtrados.map((j) => {
          const entrenamientosHechos =
            j.historialEntrenamientos?.filter((h) => h.completado).length || 0;
          const totalEntrenamientos = j.historialEntrenamientos?.length || 0;
          const divisionPrincipal =
            j.divisiones?.find((d) => d.es_principal) ||
            j.divisiones?.[0] || { nombre: j.division || 'Primera' };
          const divisionesSecundarias =
            j.divisiones?.filter((d) => !d.es_principal) || [];

          return (
            <Card key={j.id} className="hover:border-blue-500/50 transition-all group flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <Avatar name={j.nombre_completo} size="md" />
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors">
                        #{j.numero_camiseta} {j.nombre_completo}
                      </h3>
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        {j.posicion}
                      </p>
                    </div>
                  </div>

                  {/* Badge de División Principal */}
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-1 rounded-full border ${
                      getDivisionInfo(divisionPrincipal.nombre).badgeClass
                    }`}
                  >
                    <FiStar className="w-3 h-3 fill-current" />
                    {divisionPrincipal.nombre}
                  </span>
                </div>

                {/* Divisiones a las que pertenece */}
                <div className="p-3 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-100 dark:border-slate-800 space-y-2 mb-4 text-xs">
                  <div>
                    <span className="text-[11px] text-slate-400 font-semibold block mb-1">
                      Divisiones asignadas:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300 border border-blue-200 dark:border-blue-800">
                        ⭐ {divisionPrincipal.nombre} (Principal)
                      </span>
                      {divisionesSecundarias.map((ds) => (
                        <span
                          key={ds.division_id}
                          className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-slate-200/80 text-slate-700 dark:bg-slate-700 dark:text-slate-200"
                        >
                          {ds.nombre}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1 border-t border-slate-200/50 dark:border-slate-700/50">
                    <span className="text-slate-500">Peso actual:</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200">
                      {j.peso_kg ? `${j.peso_kg} kg` : 'Sin registrar'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between">
                    <span className="text-slate-500">Entrenamientos:</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      ✔ {entrenamientosHechos} / {totalEntrenamientos} hechos
                    </span>
                  </div>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-end">
                <Link href={`/preparador/jugadores/${j.id}`} className="w-full">
                  <Button size="sm" variant="outline" className="w-full flex items-center justify-center gap-2">
                    Ver Perfil y Progreso <FiArrowRight />
                  </Button>
                </Link>
              </div>
            </Card>
          );
        })}
      </div>

      {filtrados.length === 0 && (
        <Card className="text-center py-12">
          <p className="text-slate-500 text-sm">No se encontraron jugadores para la división seleccionada.</p>
        </Card>
      )}

      {/* Modal Nuevo Jugador con Selector Múltiple */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Agregar Nuevo Jugador al Plantel" size="md">
        <PlayerForm onSubmit={handleCreatePlayer} onCancel={() => setIsModalOpen(false)} />
      </Modal>
    </div>
  );
}
