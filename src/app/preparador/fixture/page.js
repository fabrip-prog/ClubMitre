'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import {
  mockFixtureInicial,
  mockParticipacionesIniciales,
  mockDivisiones,
  getDivisionInfo,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import {
  FiCalendar,
  FiList,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiMessageSquare,
  FiCheckCircle,
  FiClock,
  FiAlertTriangle,
  FiRotateCw,
  FiSend,
} from 'react-icons/fi';
import toast from 'react-hot-toast';

export default function PreparadorFixturePage() {
  const [partidos, setPartidos] = useState(mockFixtureInicial);
  const [participaciones, setParticipaciones] = useState(mockParticipacionesIniciales);
  const [modoVista, setModoVista] = useState('lista'); // 'lista' | 'calendario'
  const [filtroDivision, setFiltroDivision] = useState('Todas');
  const [filtroEstado, setFiltroEstado] = useState('todos');

  // Modal Crear / Editar Partido
  const [isModalPartidoOpen, setIsModalPartidoOpen] = useState(false);
  const [partidoEnEdicion, setPartidoEnEdicion] = useState(null);

  // Form State Partido
  const [fecha, setFecha] = useState('2026-11-29');
  const [hora, setHora] = useState('17:00');
  const [rival, setRival] = useState('');
  const [condicion, setCondicion] = useState('local');
  const [lugar, setLugar] = useState('Estadio Castiglione');
  const [divisionNombre, setDivisionNombre] = useState('Primera');
  const [nota, setNota] = useState('');
  const [estado, setEstado] = useState('proximo'); // 'proximo' | 'jugado' | 'suspendido' | 'reprogramado'
  const [golesFavor, setGolesFavor] = useState('');
  const [golesContra, setGolesContra] = useState('');

  // Modal Ver Respuestas de Jugadores
  const [isModalRespuestasOpen, setIsModalRespuestasOpen] = useState(false);
  const [partidoSeleccionadoParaRespuestas, setPartidoSeleccionadoParaRespuestas] = useState(null);
  const [comentarioTexto, setComentarioTexto] = useState('');
  const [participacionSeleccionada, setParticipacionSeleccionada] = useState(null);

  useEffect(() => {
    setPartidos(getStoredData('fixture', mockFixtureInicial));
    setParticipaciones(getStoredData('participaciones', mockParticipacionesIniciales));
  }, []);

  const abrirCrear = () => {
    setPartidoEnEdicion(null);
    setFecha(new Date().toISOString().split('T')[0]);
    setHora('16:00');
    setRival('');
    setCondicion('local');
    setLugar('Estadio Castiglione');
    setDivisionNombre(filtroDivision !== 'Todas' ? filtroDivision : 'Primera');
    setNota('');
    setEstado('proximo');
    setGolesFavor('');
    setGolesContra('');
    setIsModalPartidoOpen(true);
  };

  const abrirEditar = (p) => {
    setPartidoEnEdicion(p);
    setFecha(p.fecha);
    setHora(p.hora || '16:00');
    setRival(p.rival);
    setCondicion(p.condicion);
    setLugar(p.lugar);
    setDivisionNombre(p.division || 'Primera');
    setNota(p.nota || '');
    setEstado(p.estado);
    setGolesFavor(p.goles_favor !== null && p.goles_favor !== undefined ? p.goles_favor : '');
    setGolesContra(p.goles_contra !== null && p.goles_contra !== undefined ? p.goles_contra : '');
    setIsModalPartidoOpen(true);
  };

  const guardarPartido = (e) => {
    e.preventDefault();
    if (!rival.trim()) return;

    const divInfo = getDivisionInfo(divisionNombre);

    const dataPartido = {
      id: partidoEnEdicion ? partidoEnEdicion.id : `p-${Date.now()}`,
      fecha,
      hora,
      rival,
      condicion,
      lugar,
      division_id: divInfo.id,
      division: divInfo.nombre,
      categoria: divInfo.nombre,
      nota,
      estado,
      goles_favor: golesFavor !== '' ? Number(golesFavor) : null,
      goles_contra: golesContra !== '' ? Number(golesContra) : null,
    };

    let updated;
    if (partidoEnEdicion) {
      updated = partidos.map((p) => (p.id === partidoEnEdicion.id ? dataPartido : p));
      toast.success('Partido actualizado correctamente');
    } else {
      updated = [dataPartido, ...partidos];
      toast.success('¡Nuevo partido programado en el fixture!');
    }

    setPartidos(updated);
    saveStoredData('fixture', updated);
    setIsModalPartidoOpen(false);
  };

  const eliminarPartido = (id) => {
    const updated = partidos.filter((p) => p.id !== id);
    setPartidos(updated);
    saveStoredData('fixture', updated);
    toast.success('Partido eliminado del fixture');
  };

  const abrirRespuestas = (partido) => {
    setPartidoSeleccionadoParaRespuestas(partido);
    setIsModalRespuestasOpen(true);
  };

  const guardarDevolucionPreparador = (partId) => {
    if (!comentarioTexto.trim()) return;
    const updated = participaciones.map((p) => {
      if (p.id === partId) {
        return {
          ...p,
          comentario_preparador: comentarioTexto,
          fecha_comentario: new Date().toLocaleDateString('es-AR'),
        };
      }
      return p;
    });
    setParticipaciones(updated);
    saveStoredData('participaciones', updated);
    setComentarioTexto('');
    setParticipacionSeleccionada(null);
    toast.success('¡Comentario enviado al jugador!');
  };

  // Filtrado compuesto por división y por estado, ordenados cronológicamente
  const partidosFiltrados = partidos
    .filter((p) => {
      const coincideDiv =
        filtroDivision === 'Todas' ||
        p.division?.toLowerCase() === filtroDivision.toLowerCase();
      const coincideEstado = filtroEstado === 'todos' || p.estado === filtroEstado;
      return coincideDiv && coincideEstado;
    })
    .sort((a, b) => {
      const fechaA = `${a.fecha}T${a.hora || '00:00'}`;
      const fechaB = `${b.fecha}T${b.hora || '00:00'}`;
      return fechaA.localeCompare(fechaB);
    });

  // Render del Calendario Mensual con soporte para múltiples partidos el mismo día
  const renderCalendario = () => {
    const fechasConPartidos = {};
    partidosFiltrados.forEach((p) => {
      if (!fechasConPartidos[p.fecha]) fechasConPartidos[p.fecha] = [];
      fechasConPartidos[p.fecha].push(p);
    });

    // Grilla de días (Noviembre 2026: 30 días)
    const dias = Array.from({ length: 30 }, (_, i) => {
      const diaNum = i + 1;
      const diaStr = diaNum < 10 ? `0${diaNum}` : `${diaNum}`;
      const fechaFull = `2026-11-${diaStr}`;
      const partidosDelDia = (fechasConPartidos[fechaFull] || []).sort((a, b) =>
        (a.hora || '00:00').localeCompare(b.hora || '00:00')
      );
      return {
        dia: diaNum,
        fecha: fechaFull,
        partidos: partidosDelDia,
      };
    });

    return (
      <Card title="Calendario Mensual de Partidos - Noviembre 2026">
        <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-slate-400 mb-2">
          <span>Dom</span><span>Lun</span><span>Mar</span><span>Mié</span><span>Jue</span><span>Vie</span><span>Sáb</span>
        </div>
        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {dias.map((d) => (
            <div
              key={d.dia}
              className={`min-h-[105px] sm:min-h-[120px] max-h-[160px] p-1.5 rounded-xl border flex flex-col justify-start overflow-hidden transition-all ${
                d.partidos.length > 0
                  ? 'bg-blue-50/50 dark:bg-slate-800/80 border-blue-200 dark:border-blue-900/60'
                  : 'bg-white dark:bg-slate-900 border-slate-100 dark:border-slate-800'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-400">
                  {d.dia}
                </span>
                {d.partidos.length > 1 && (
                  <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-full bg-blue-600 text-white">
                    {d.partidos.length} partidos
                  </span>
                )}
              </div>

              {/* Lista interna de partidos sin pisarse */}
              <div className="space-y-1 overflow-y-auto no-scrollbar flex-1">
                {d.partidos.map((p) => {
                  const divInfo = getDivisionInfo(p.division);
                  return (
                    <div
                      key={p.id}
                      onClick={() => abrirEditar(p)}
                      className="p-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-bold cursor-pointer hover:border-blue-500 shadow-xs transition-all"
                      title={`${p.division}: vs ${p.rival} (${p.hora} hs)`}
                    >
                      <div className="flex items-center justify-between gap-1 leading-tight mb-0.5">
                        <span className={`px-1 py-0.2 rounded text-[9px] font-extrabold border ${divInfo.badgeClass}`}>
                          {p.division}
                        </span>
                        <span className="text-slate-500 text-[9px]">{p.hora}</span>
                      </div>
                      <p className="truncate text-slate-800 dark:text-slate-200 font-bold">
                        vs {p.rival}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </Card>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Fixture de Partidos
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            Control de partidos por división (Primera, Sub21, Tercera, Cuarta, Quinta, Sexta) y autocríticas
          </p>
        </div>
        <Button onClick={abrirCrear} icon={<FiPlus />}>
          Programar Partido
        </Button>
      </div>

      {/* Barra de Filtros y Vistas */}
      <Card className="p-4 space-y-3">
        {/* Filtro por División */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Filtrar por División:
            </span>
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
              <button
                onClick={() => setModoVista('lista')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  modoVista === 'lista'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <FiList className="w-3.5 h-3.5" /> Lista
              </button>
              <button
                onClick={() => setModoVista('calendario')}
                className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                  modoVista === 'calendario'
                    ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                    : 'text-slate-500'
                }`}
              >
                <FiCalendar className="w-3.5 h-3.5" /> Calendario
              </button>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
            <button
              onClick={() => setFiltroDivision('Todas')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
                filtroDivision === 'Todas'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              Todas las Divisiones
            </button>
            {mockDivisiones.map((d) => (
              <button
                key={d.id}
                onClick={() => setFiltroDivision(d.nombre)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all whitespace-nowrap border ${
                  filtroDivision === d.nombre
                    ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm'
                    : d.badgeClass
                }`}
              >
                {d.nombre}
              </button>
            ))}
          </div>
        </div>

        {/* Filtro por Estado */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-2 border-t border-slate-100 dark:border-slate-800">
          <span className="text-[11px] font-bold text-slate-400 mr-1">Estado:</span>
          {[
            { id: 'todos', label: 'Todos los estados' },
            { id: 'proximo', label: 'Próximos' },
            { id: 'jugado', label: 'Jugados' },
            { id: 'reprogramado', label: 'Reprogramados' },
            { id: 'suspendido', label: 'Suspendidos' },
          ].map((est) => (
            <button
              key={est.id}
              onClick={() => setFiltroEstado(est.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                filtroEstado === est.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {est.label}
            </button>
          ))}
        </div>
      </Card>

      {/* Render según modo de vista */}
      {modoVista === 'calendario' ? (
        renderCalendario()
      ) : (
        <div className="space-y-4">
          {partidosFiltrados.map((p) => {
            const divInfo = getDivisionInfo(p.division);
            const participacionesDelPartido = participaciones.filter(
              (part) => part.partido_id === p.id
            );

            return (
              <Card key={p.id} className="border-l-4 border-l-blue-600">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 mb-2">
                      {/* Badge de División con su color propio */}
                      <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${divInfo.badgeClass}`}>
                        {p.division}
                      </span>

                      <span className="text-xs font-bold text-slate-500">
                        📅 {p.fecha.split('-').reverse().join('/')} • {p.hora} hs
                      </span>

                      <Badge variant="neutral">
                        {p.condicion === 'local' ? '🏠 Local' : '🚌 Visitante'}
                      </Badge>

                      {p.estado === 'proximo' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 border border-amber-200 dark:border-amber-800">
                          <FiClock className="w-3.5 h-3.5" /> Próximo
                        </span>
                      )}
                      {p.estado === 'jugado' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 border border-emerald-200 dark:border-emerald-800">
                          <FiCheckCircle className="w-3.5 h-3.5" /> Jugado ({p.goles_favor ?? 0} - {p.goles_contra ?? 0})
                        </span>
                      )}
                      {p.estado === 'reprogramado' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 border border-indigo-200 dark:border-indigo-800">
                          <FiRotateCw className="w-3.5 h-3.5" /> Reprogramado
                        </span>
                      )}
                      {p.estado === 'suspendido' && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600 border border-rose-200 dark:border-rose-800">
                          <FiAlertTriangle className="w-3.5 h-3.5" /> Suspendido
                        </span>
                      )}
                    </div>

                    <h3 className="text-xl font-black text-slate-900 dark:text-white">
                      Club Mitre ({p.division}) vs {p.rival}
                    </h3>

                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                      📍 <strong>Cancha:</strong> {p.lugar}
                    </p>

                    {p.nota && (
                      <p className="text-xs text-slate-600 dark:text-slate-300 italic mt-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl border border-slate-100 dark:border-slate-800">
                        "{p.nota}"
                      </p>
                    )}
                  </div>

                  {/* Acciones */}
                  <div className="flex flex-wrap sm:flex-col items-center sm:items-end gap-2">
                    {p.estado === 'jugado' && (
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<FiMessageSquare />}
                        onClick={() => abrirRespuestas(p)}
                      >
                        Ver Autocríticas ({participacionesDelPartido.length})
                      </Button>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Button size="sm" variant="outline" icon={<FiEdit2 />} onClick={() => abrirEditar(p)}>
                        Editar
                      </Button>
                      <button
                        onClick={() => eliminarPartido(p.id)}
                        className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors"
                        title="Eliminar partido"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}

          {partidosFiltrados.length === 0 && (
            <Card className="text-center py-12">
              <p className="text-slate-500 text-sm">No se encontraron partidos para los filtros seleccionados.</p>
            </Card>
          )}
        </div>
      )}

      {/* Modal Crear / Editar Partido */}
      <Modal
        isOpen={isModalPartidoOpen}
        onClose={() => setIsModalPartidoOpen(false)}
        title={partidoEnEdicion ? `Editar Partido: ${partidoEnEdicion.division} vs ${partidoEnEdicion.rival}` : 'Programar Nuevo Partido'}
        size="md"
      >
        <form onSubmit={guardarPartido} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
              División del Partido
            </label>
            <select
              value={divisionNombre}
              onChange={(e) => setDivisionNombre(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
            >
              {mockDivisiones.map((d) => (
                <option key={d.id} value={d.nombre}>
                  {d.nombre}
                </option>
              ))}
            </select>
          </div>

          <Input
            label="Equipo Rival"
            value={rival}
            onChange={(e) => setRival(e.target.value)}
            placeholder="Ej: Güemes, Central Córdoba, Chacarita..."
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Fecha"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />
            <Input
              label="Hora"
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Condición
              </label>
              <select
                value={condicion}
                onChange={(e) => setCondicion(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="local">Local</option>
                <option value="visitante">Visitante</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                Estado del Partido
              </label>
              <select
                value={estado}
                onChange={(e) => setEstado(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 rounded-xl px-3 py-2 text-xs font-semibold text-slate-900 dark:text-white"
              >
                <option value="proximo">Próximo</option>
                <option value="jugado">Jugado</option>
                <option value="reprogramado">Reprogramado</option>
                <option value="suspendido">Suspendido</option>
              </select>
            </div>
          </div>

          <Input
            label="Lugar / Cancha"
            value={lugar}
            onChange={(e) => setLugar(e.target.value)}
            placeholder="Ej: Estadio Castiglione / Cancha Auxiliar"
            required
          />

          {/* Resultado final si fue jugado */}
          {estado === 'jugado' && (
            <div className="p-3 bg-blue-50 dark:bg-blue-950/30 rounded-2xl border border-blue-200 dark:border-blue-900/40 space-y-2">
              <label className="block text-xs font-bold text-blue-900 dark:text-blue-300">
                Resultado Final
              </label>
              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Goles Club Mitre"
                  type="number"
                  min="0"
                  value={golesFavor}
                  onChange={(e) => setGolesFavor(e.target.value)}
                />
                <Input
                  label="Goles Rival"
                  type="number"
                  min="0"
                  value={golesContra}
                  onChange={(e) => setGolesContra(e.target.value)}
                />
              </div>
            </div>
          )}

          <Input
            label="Nota opcional / Convocatoria"
            type="textarea"
            rows={2}
            value={nota}
            onChange={(e) => setNota(e.target.value)}
            placeholder="Ej: Convocatoria 1 hora antes con indumentaria oficial..."
          />

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsModalPartidoOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              Guardar Partido
            </Button>
          </div>
        </form>
      </Modal>

      {/* Modal Ver Autocríticas y Dejar Devolución */}
      <Modal
        isOpen={isModalRespuestasOpen}
        onClose={() => {
          setIsModalRespuestasOpen(false);
          setParticipacionSeleccionada(null);
        }}
        title={`Autocríticas: ${partidoSeleccionadoParaRespuestas?.division} vs ${partidoSeleccionadoParaRespuestas?.rival}`}
        size="lg"
      >
        <div className="space-y-4">
          {participaciones.filter((p) => p.partido_id === partidoSeleccionadoParaRespuestas?.id).length > 0 ? (
            participaciones
              .filter((p) => p.partido_id === partidoSeleccionadoParaRespuestas?.id)
              .map((part) => (
                <div
                  key={part.id}
                  className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                        #{part.dorsal} {part.jugador_nombre}
                      </h4>
                      <p className="text-xs text-slate-500">
                        ⏱️ {part.minutos} min jugados • ⚽ {part.goles} goles • 👟 {part.asistencias} asistencias
                      </p>
                    </div>
                    <Badge variant="success">✔ Autocrítica Completa</Badge>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                      <strong className="text-emerald-600 block mb-0.5">¿Qué hice bien?</strong>
                      <p className="text-slate-700 dark:text-slate-300">{part.que_hice_bien}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                      <strong className="text-amber-600 block mb-0.5">¿Qué puedo mejorar?</strong>
                      <p className="text-slate-700 dark:text-slate-300">{part.que_puedo_mejorar}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                      <strong className="text-blue-600 block mb-0.5">¿Cómo me sentí físicamente?</strong>
                      <p className="text-slate-700 dark:text-slate-300">{part.como_me_senti_fisicamente}</p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                      <strong className="text-purple-600 block mb-0.5">Objetivo próximo partido:</strong>
                      <p className="text-slate-700 dark:text-slate-300">{part.objetivo_proximo}</p>
                    </div>
                  </div>

                  {/* Devolución del Preparador */}
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700">
                    {part.comentario_preparador ? (
                      <div className="p-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40 text-xs">
                        <span className="font-bold text-amber-900 dark:text-amber-200 block mb-1">
                          Tu devolución ({part.fecha_comentario}):
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 italic">"{part.comentario_preparador}"</p>
                      </div>
                    ) : (
                      <div>
                        {participacionSeleccionada?.id === part.id ? (
                          <div className="space-y-2 mt-2">
                            <Input
                              type="textarea"
                              rows={2}
                              placeholder="Escribí una devolución para este jugador..."
                              value={comentarioTexto}
                              onChange={(e) => setComentarioTexto(e.target.value)}
                            />
                            <div className="flex justify-end gap-2">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setParticipacionSeleccionada(null)}
                              >
                                Cancelar
                              </Button>
                              <Button
                                size="sm"
                                icon={<FiSend />}
                                onClick={() => guardarDevolucionPreparador(part.id)}
                              >
                                Enviar Devolución
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            size="sm"
                            variant="outline"
                            icon={<FiMessageSquare />}
                            onClick={() => {
                              setParticipacionSeleccionada(part);
                              setComentarioTexto('');
                            }}
                          >
                            Dejar Devolución al Jugador
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              ))
          ) : (
            <p className="text-xs text-slate-500 py-8 text-center">
              Ningún jugador ha cargado su autocrítica para este partido aún.
            </p>
          )}
        </div>
      </Modal>
    </div>
  );
}
