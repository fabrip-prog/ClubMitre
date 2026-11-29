'use client';

import { useState, useEffect } from 'react';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import Input from '@/components/ui/Input';
import toast from 'react-hot-toast';
import {
  mockFixtureInicial,
  mockParticipacionesIniciales,
  mockJugadores,
  getDivisionInfo,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import {
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiEdit3,
  FiCheckSquare,
  FiMessageSquare,
  FiUser,
  FiRotateCw,
} from 'react-icons/fi';

export default function PartidosJugadorPage() {
  const [jugadores, setJugadores] = useState(mockJugadores);
  const [jugadorIdActivo, setJugadorIdActivo] = useState(mockJugadores[0].id);
  const [fixture, setFixture] = useState(mockFixtureInicial);
  const [participaciones, setParticipaciones] = useState(mockParticipacionesIniciales);
  const [filtroDivision, setFiltroDivision] = useState('todas');

  const [partidoSeleccionado, setPartidoSeleccionado] = useState(null);
  const [isModalCriticaOpen, setIsModalCriticaOpen] = useState(false);

  // Formulario "Completar mi partido"
  const [minutos, setMinutos] = useState(90);
  const [goles, setGoles] = useState(0);
  const [asistencias, setAsistencias] = useState(0);
  const [amarillas, setAmarillas] = useState(0);
  const [rojas, setRojas] = useState(0);
  const [queHiceBien, setQueHiceBien] = useState('');
  const [quePuedoMejorar, setQuePuedoMejorar] = useState('');
  const [comoMeSenti, setComoMeSenti] = useState('');
  const [objetivoProximo, setObjetivoProximo] = useState('');

  useEffect(() => {
    const listJ = getStoredData('jugadores', mockJugadores);
    setJugadores(listJ);
    setFixture(getStoredData('fixture', mockFixtureInicial));
    setParticipaciones(getStoredData('participaciones', mockParticipacionesIniciales));
    if (listJ.length > 0 && !listJ.some((j) => j.id === jugadorIdActivo)) {
      setJugadorIdActivo(listJ[0].id);
    }
  }, []);

  const jugador = jugadores.find((j) => j.id === jugadorIdActivo) || jugadores[0];

  // Nombres de divisiones a las que pertenece el jugador activo
  const misDivisiones = jugador.divisiones || [
    { division_id: 'div-primera', nombre: jugador.division || 'Primera', es_principal: true },
  ];
  const misDivisionesNombres = misDivisiones.map((d) => d.nombre.toLowerCase());

  // El jugador ve ÚNICAMENTE los partidos de las divisiones a las que pertenece
  const partidosDeMisDivisiones = fixture
    .filter((p) => {
      const divPartido = (p.division || p.categoria || '').toLowerCase();
      return misDivisionesNombres.includes(divPartido);
    })
    .sort((a, b) => `${a.fecha}T${a.hora}`.localeCompare(`${b.fecha}T${b.hora}`));

  // Próximos partidos de sus divisiones
  const proximosPartidos = partidosDeMisDivisiones.filter((p) => p.estado === 'proximo');

  // Partidos jugados de sus divisiones
  const partidosJugados = partidosDeMisDivisiones.filter((p) => p.estado === 'jugado');

  // Partidos jugados pendientes de completar por este jugador
  const pendientesDeCompletar = partidosJugados.filter(
    (pj) => !participaciones.some((part) => part.partido_id === pj.id && part.jugador_id === jugador.id)
  );

  // Filtrado del historial según botón de división seleccionado
  const partidosJugadosFiltrados = partidosJugados.filter((p) => {
    if (filtroDivision === 'todas') return true;
    return p.division?.toLowerCase() === filtroDivision.toLowerCase();
  });

  const abrirModalCompletar = (partido) => {
    setPartidoSeleccionado(partido);

    // Si ya lo completó previamente, pre-cargar sus datos para permitir edición
    const existente = participaciones.find(
      (part) => part.partido_id === partido.id && part.jugador_id === jugador.id
    );

    if (existente) {
      setMinutos(existente.minutos);
      setGoles(existente.goles);
      setAsistencias(existente.asistencias);
      setAmarillas(existente.amarillas);
      setRojas(existente.rojas);
      setQueHiceBien(existente.que_hice_bien);
      setQuePuedoMejorar(existente.que_puedo_mejorar);
      setComoMeSenti(existente.como_me_senti_fisicamente);
      setObjetivoProximo(existente.objetivo_proximo);
    } else {
      setMinutos(90);
      setGoles(0);
      setAsistencias(0);
      setAmarillas(0);
      setRojas(0);
      setQueHiceBien('');
      setQuePuedoMejorar('');
      setComoMeSenti('');
      setObjetivoProximo('');
    }

    setIsModalCriticaOpen(true);
  };

  const guardarMiPartido = (e) => {
    e.preventDefault();
    if (!partidoSeleccionado) return;

    const dataParticipacion = {
      id: `part-${partidoSeleccionado.id}-${jugador.id}`,
      partido_id: partidoSeleccionado.id,
      division_id: partidoSeleccionado.division_id,
      division: partidoSeleccionado.division,
      jugador_id: jugador.id,
      jugador_nombre: jugador.nombre_completo,
      dorsal: jugador.numero_camiseta,
      minutos: Number(minutos),
      goles: Number(goles),
      asistencias: Number(asistencias),
      amarillas: Number(amarillas),
      rojas: Number(rojas),
      que_hice_bien: queHiceBien,
      que_puedo_mejorar: quePuedoMejorar,
      como_me_senti_fisicamente: comoMeSenti,
      objetivo_proximo: objetivoProximo,
      comentario_preparador: null,
      completado: true,
    };

    const index = participaciones.findIndex(
      (p) => p.partido_id === partidoSeleccionado.id && p.jugador_id === jugador.id
    );

    let updated;
    if (index >= 0) {
      // Conservar comentario del preparador si existía
      dataParticipacion.comentario_preparador = participaciones[index].comentario_preparador;
      dataParticipacion.fecha_comentario = participaciones[index].fecha_comentario;
      updated = [...participaciones];
      updated[index] = dataParticipacion;
      toast.success('¡Tu autocrítica fue actualizada con éxito!');
    } else {
      updated = [dataParticipacion, ...participaciones];
      toast.success('¡Partido y autocrítica guardados con éxito!');
    }

    setParticipaciones(updated);
    saveStoredData('participaciones', updated);
    setIsModalCriticaOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Selector de Jugador para pruebas en demo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3 bg-slate-100 dark:bg-slate-800/70 rounded-2xl border border-slate-200 dark:border-slate-700">
        <div className="flex items-center gap-2">
          <FiUser className="text-blue-600 w-4 h-4" />
          <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
            Vista del Jugador:
          </span>
        </div>
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          {jugadores.slice(0, 3).map((j) => (
            <button
              key={j.id}
              onClick={() => {
                setJugadorIdActivo(j.id);
                setFiltroDivision('todas');
              }}
              className={`px-3 py-1 rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
                jugador.id === j.id
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              #{j.numero_camiseta} {j.nombre_completo} ({j.divisiones?.map((d) => d.nombre).join(', ')})
            </button>
          ))}
        </div>
      </div>

      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Mis Partidos y Fixture
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          Partidos correspondientes a tus divisiones:{' '}
          {misDivisiones.map((d) => (
            <span
              key={d.division_id}
              className={`inline-block mr-1.5 px-2 py-0.5 rounded text-[11px] font-bold border ${
                getDivisionInfo(d.nombre).badgeClass
              }`}
            >
              {d.nombre} {d.es_principal && '(Principal)'}
            </span>
          ))}
        </p>
      </div>

      {/* AVISO IMPORTANTE DE PARTIDOS JUGADOS SIN COMPLETAR */}
      {pendientesDeCompletar.length > 0 && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-400 dark:border-amber-600 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-sm">
          <div className="flex items-center gap-3">
            <FiAlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
            <div>
              <h4 className="font-extrabold text-sm text-amber-900 dark:text-amber-200">
                ¡Tenés {pendientesDeCompletar.length} partido(s) jugado(s) pendiente de completar!
              </h4>
              <p className="text-xs text-amber-800 dark:text-amber-300">
                Cargá tus minutos, goles y tu autocrítica del partido {pendientesDeCompletar[0]?.division} vs {pendientesDeCompletar[0]?.rival}.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            className="bg-amber-600 hover:bg-amber-700 text-white font-bold whitespace-nowrap"
            onClick={() => abrirModalCompletar(pendientesDeCompletar[0])}
          >
            Completar Ahora
          </Button>
        </div>
      )}

      {/* 1. BLOQUE SUPERIOR: PRÓXIMOS PARTIDOS ORDENADOS POR FECHA Y HORA */}
      {/* Si tiene dos partidos el mismo día (ej. Sub21 a las 14:30 y Primera a las 17:00), se muestran ambos */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <FiClock className="text-blue-600" /> Próximos Partidos ({proximosPartidos.length})
          </h2>
          {proximosPartidos.length > 1 && (
            <span className="text-[11px] font-semibold text-slate-400">
              Ordenados por fecha y horario
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {proximosPartidos.map((p) => {
            const divInfo = getDivisionInfo(p.division);

            return (
              <Card key={p.id} className="border-t-4 border-t-blue-600 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className={`px-2.5 py-0.5 rounded-full text-xs font-black border ${divInfo.badgeClass}`}>
                      {p.division}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                        {p.condicion === 'local' ? '🏠 Local' : '🚌 Visitante'}
                      </span>
                      <Badge variant="warning">{p.hora} hs</Badge>
                    </div>
                  </div>

                  <h3 className="text-lg font-black text-slate-900 dark:text-white mt-1">
                    Mitre ({p.division}) vs {p.rival}
                  </h3>

                  <div className="text-xs text-slate-600 dark:text-slate-300 space-y-1 mt-2.5">
                    <p>📅 <strong>Fecha:</strong> {p.fecha.split('-').reverse().join('/')} a las {p.hora} hs</p>
                    <p>📍 <strong>Cancha:</strong> {p.lugar}</p>
                    {p.nota && (
                      <p className="italic text-slate-500 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-xl mt-1.5">
                        "{p.nota}"
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800 flex justify-between items-center text-[11px] text-slate-400">
                  <span>Convocado para {p.division}</span>
                  <span className="text-blue-600 font-bold">Por disputar</span>
                </div>
              </Card>
            );
          })}

          {proximosPartidos.length === 0 && (
            <Card className="text-center py-6 text-xs text-slate-400">
              No tenés próximos partidos programados en tus divisiones.
            </Card>
          )}
        </div>
      </div>

      {/* 2. HISTORIAL DE PARTIDOS JUGADOS Y AUTOCRÍTICA CON FILTRO POR DIVISIÓN */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-wider flex items-center gap-2">
            <FiCheckCircle className="text-emerald-600" /> Historial de Partidos Jugados
          </h2>

          {/* Filtro por división si tiene más de una */}
          {misDivisiones.length > 1 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              <span className="text-[11px] font-bold text-slate-400 mr-1">Filtrar:</span>
              <button
                onClick={() => setFiltroDivision('todas')}
                className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all ${
                  filtroDivision === 'todas'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                }`}
              >
                Todas
              </button>
              {misDivisiones.map((d) => (
                <button
                  key={d.division_id}
                  onClick={() => setFiltroDivision(d.nombre)}
                  className={`px-2.5 py-1 rounded-xl text-xs font-bold transition-all border ${
                    filtroDivision.toLowerCase() === d.nombre.toLowerCase()
                      ? 'bg-slate-900 text-white dark:bg-white dark:text-slate-900'
                      : getDivisionInfo(d.nombre).badgeClass
                  }`}
                >
                  {d.nombre}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-4">
          {partidosJugadosFiltrados.map((p) => {
            const divInfo = getDivisionInfo(p.division);
            const miParticipacion = participaciones.find(
              (part) => part.partido_id === p.id && part.jugador_id === jugador.id
            );

            return (
              <Card key={p.id} className="border-l-4 border-l-emerald-600">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 font-semibold mb-1">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-black border ${divInfo.badgeClass}`}>
                        {p.division}
                      </span>
                      <span>📅 {p.fecha.split('-').reverse().join('/')}</span>
                      <span>•</span>
                      <span>{p.condicion === 'local' ? 'Local' : 'Visitante'}</span>
                      <span>•</span>
                      <span className="font-bold text-slate-900 dark:text-white">
                        Resultado: Mitre {p.goles_favor ?? 0} - {p.goles_contra ?? 0} {p.rival}
                      </span>
                    </div>

                    <h3 className="text-lg font-black text-slate-900 dark:text-white">
                      vs {p.rival} ({p.division})
                    </h3>

                    {miParticipacion && (
                      <div className="flex flex-wrap items-center gap-2 mt-2">
                        <Badge variant="info">{miParticipacion.minutos} min jugados</Badge>
                        {miParticipacion.goles > 0 && (
                          <Badge variant="success">⚽ {miParticipacion.goles} gol(es)</Badge>
                        )}
                        {miParticipacion.asistencias > 0 && (
                          <Badge variant="warning">👟 {miParticipacion.asistencias} asist.</Badge>
                        )}
                        {miParticipacion.amarillas > 0 && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
                            🟨 {miParticipacion.amarillas} amarilla
                          </span>
                        )}
                        {miParticipacion.rojas > 0 && (
                          <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
                            🟥 Expulsado
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  <div>
                    {miParticipacion ? (
                      <Button
                        size="sm"
                        variant="outline"
                        icon={<FiEdit3 />}
                        onClick={() => abrirModalCompletar(p)}
                      >
                        Editar Mi Partido
                      </Button>
                    ) : (
                      <Button
                        size="sm"
                        variant="primary"
                        icon={<FiCheckSquare />}
                        onClick={() => abrirModalCompletar(p)}
                      >
                        Completar Mi Partido
                      </Button>
                    )}
                  </div>
                </div>

                {/* Autocrítica con las 4 preguntas */}
                {miParticipacion && (
                  <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                        <strong className="text-emerald-600 block">¿Qué hice bien?</strong>
                        <p className="text-slate-700 dark:text-slate-300 mt-0.5">{miParticipacion.que_hice_bien}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                        <strong className="text-amber-600 block">¿Qué puedo mejorar?</strong>
                        <p className="text-slate-700 dark:text-slate-300 mt-0.5">{miParticipacion.que_puedo_mejorar}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                        <strong className="text-blue-600 block">¿Cómo me sentí físicamente?</strong>
                        <p className="text-slate-700 dark:text-slate-300 mt-0.5">{miParticipacion.como_me_senti_fisicamente}</p>
                      </div>
                      <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/60">
                        <strong className="text-purple-600 block">Objetivo para el próximo partido:</strong>
                        <p className="text-slate-700 dark:text-slate-300 mt-0.5">{miParticipacion.objetivo_proximo}</p>
                      </div>
                    </div>

                    {/* Devolución del preparador físico */}
                    {miParticipacion.comentario_preparador && (
                      <div className="mt-3 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/40">
                        <div className="flex items-center gap-2 mb-1">
                          <FiMessageSquare className="w-4 h-4 text-amber-600" />
                          <span className="font-bold text-amber-900 dark:text-amber-200">
                            Devolución del Preparador Físico:
                          </span>
                        </div>
                        <p className="text-slate-700 dark:text-slate-300 italic">
                          "{miParticipacion.comentario_preparador}"
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}

          {partidosJugadosFiltrados.length === 0 && (
            <Card className="text-center py-8 text-xs text-slate-400">
              No hay partidos jugados registrados en esta división.
            </Card>
          )}
        </div>
      </div>

      {/* Modal Completar Mi Partido */}
      <Modal
        isOpen={isModalCriticaOpen}
        onClose={() => setIsModalCriticaOpen(false)}
        title={`Completar Partido: ${partidoSeleccionado?.division} vs ${partidoSeleccionado?.rival}`}
        size="md"
      >
        <form onSubmit={guardarMiPartido} className="space-y-4">
          <div className="grid grid-cols-3 gap-2">
            <Input
              label="Minutos jugados"
              type="number"
              min="0"
              max="120"
              value={minutos}
              onChange={(e) => setMinutos(e.target.value)}
              required
            />
            <Input
              label="Goles"
              type="number"
              min="0"
              value={goles}
              onChange={(e) => setGoles(e.target.value)}
            />
            <Input
              label="Asistencias"
              type="number"
              min="0"
              value={asistencias}
              onChange={(e) => setAsistencias(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Tarjetas Amarillas"
              type="number"
              min="0"
              max="2"
              value={amarillas}
              onChange={(e) => setAmarillas(e.target.value)}
            />
            <Input
              label="Tarjeta Roja"
              type="number"
              min="0"
              max="1"
              value={rojas}
              onChange={(e) => setRojas(e.target.value)}
            />
          </div>

          {/* 4 Preguntas Claras de Autocrítica */}
          <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
            <h4 className="text-xs font-bold uppercase text-slate-500">
              Autocrítica del Partido
            </h4>

            <Input
              label="1. ¿Qué hice bien?"
              type="textarea"
              rows={2}
              value={queHiceBien}
              onChange={(e) => setQueHiceBien(e.target.value)}
              placeholder="Ej: Buena velocidad en los desbordes y atento en las marcas..."
              required
            />

            <Input
              label="2. ¿Qué puedo mejorar?"
              type="textarea"
              rows={2}
              value={quePuedoMejorar}
              onChange={(e) => setQuePuedoMejorar(e.target.value)}
              placeholder="Ej: Bajar más a ayudar al lateral cuando nos atacan..."
              required
            />

            <Input
              label="3. ¿Cómo me sentí físicamente?"
              type="textarea"
              rows={2}
              value={comoMeSenti}
              onChange={(e) => setComoMeSenti(e.target.value)}
              placeholder="Ej: Con buen aire hasta el segundo tiempo, piernas livianas..."
              required
            />

            <Input
              label="4. ¿Qué objetivo me pongo para el próximo partido?"
              type="textarea"
              rows={2}
              value={objetivoProximo}
              onChange={(e) => setObjetivoProximo(e.target.value)}
              placeholder="Ej: Llegar entero a los 90 minutos y tirar mejores centros..."
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            <Button type="button" variant="ghost" onClick={() => setIsModalCriticaOpen(false)}>
              Cancelar
            </Button>
            <Button type="submit">
              Guardar Mi Partido
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
