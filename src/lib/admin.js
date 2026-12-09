// ============================================================================
// CAPA DE DATOS DE LA ADMINISTRACIÓN DEL CLUB (sección del preparador)
// ============================================================================
// Las pantallas de /preparador/administracion y el resumen del dashboard no
// hablan con Supabase directo: pasan por acá.
// - Con Supabase configurado: consultas con la sesión del preparador (las políticas
//   RLS y los triggers deciden) y el Route Handler /api/admin/integrantes para crear cuentas.
// - Sin Supabase (modo demo): localStorage vía getStoredData/saveStoredData, igual
//   que el resto de las pantallas, para poder probar todo sin backend.
// Los chequeos de acá (no quitarse el propio rol, no dejar el club sin preparador,
// mínimo una división) son comodidad: en Supabase los vuelve a imponer la base.

import { supabase, supabaseConfigurado } from '@/lib/supabase';
import {
  mockUsuarios,
  mockJugadores,
  mockDivisiones,
  getDivisionInfo,
  getStoredData,
  saveStoredData,
} from '@/data/mockData';
import { ROLES } from '@/lib/permisos';
import { alternarDivision, divisionPrincipal, validarDivisiones } from '@/lib/divisiones';
import { normalizarIntegrante, validarIntegrante } from '@/lib/integrantes';

export const modoDemo = !supabaseConfigurado;

// ---------------------------------------------------------------------------
// Utilidades internas
// ---------------------------------------------------------------------------

function nuevoId(prefijo) {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
  return `${prefijo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

// Convierte errores de PostgREST/Postgres en mensajes para mostrar en un toast.
function traducirError(error) {
  if (!error) return new Error('Error desconocido.');
  // P0001 = RAISE EXCEPTION de nuestros triggers/funciones: el mensaje ya está en español.
  if (error.code === 'P0001') return new Error(error.message);
  if (error.code === '42501') return new Error('No tenés permiso para hacer esto.');
  if (error.code === '23505') return new Error('Ese dato ya está en uso (registro duplicado).');
  return new Error(error.message || 'Error al comunicarse con la base de datos.');
}

// Una versión anterior tenía un rol "admin" separado; esas cuentas guardadas pasan a preparador.
function leerUsuariosDemo() {
  return getStoredData('usuarios', mockUsuarios).map((u) => (u.rol === 'admin' ? { ...u, rol: 'preparador' } : u));
}

function guardarUsuariosDemo(lista) {
  saveStoredData('usuarios', lista);
}

// Las fichas guardadas antes de que existiera `usuario_id` no tienen el campo:
// se completa desde los mocks para no romper los datos demo existentes.
// Un `null` explícito significa "desvinculada a propósito" y se respeta.
function leerJugadoresDemo() {
  return getStoredData('jugadores', mockJugadores).map((j) => {
    if (j.usuario_id !== undefined) return j;
    const original = mockJugadores.find((m) => m.id === j.id);
    return { ...j, usuario_id: original?.usuario_id ?? null };
  });
}

function guardarJugadoresDemo(lista) {
  saveStoredData('jugadores', lista);
}

// Forma común de una ficha para las pantallas de administración (demo y Supabase).
function normalizarFichaDemo(j) {
  let divisiones = j.divisiones;
  if (!divisiones?.length && (j.division || j.categoria)) {
    const info = getDivisionInfo(j.division || j.categoria);
    divisiones = [{ division_id: info.id, nombre: info.nombre, es_principal: true }];
  }
  return {
    id: j.id,
    usuario_id: j.usuario_id ?? null,
    nombre: j.nombre || '',
    apellido: j.apellido || '',
    nombre_completo: j.nombre_completo || `${j.nombre || ''} ${j.apellido || ''}`.trim(),
    posicion: j.posicion || '',
    numero_camiseta: j.numero_camiseta ?? null,
    divisiones: divisiones || [],
  };
}

// ---------------------------------------------------------------------------
// Lecturas
// ---------------------------------------------------------------------------

export async function listarUsuarios() {
  if (modoDemo) return leerUsuariosDemo();

  const { data, error } = await supabase
    .from('usuarios')
    .select('id, email, nombre_completo, rol, activo, created_at')
    .order('nombre_completo');
  if (error) throw traducirError(error);
  return data;
}

export async function listarJugadores() {
  if (modoDemo) return leerJugadoresDemo().map(normalizarFichaDemo);

  const { data, error } = await supabase
    .from('jugadores')
    .select(
      'id, usuario_id, nombre, apellido, posicion, numero_camiseta, jugador_divisiones(division_id, es_principal, divisiones(nombre, orden))'
    )
    .order('apellido');
  if (error) throw traducirError(error);

  return data.map((j) => ({
    id: j.id,
    usuario_id: j.usuario_id,
    nombre: j.nombre,
    apellido: j.apellido,
    nombre_completo: `${j.nombre} ${j.apellido}`.trim(),
    posicion: j.posicion,
    numero_camiseta: j.numero_camiseta,
    divisiones: (j.jugador_divisiones || [])
      .slice()
      .sort((a, b) => (a.divisiones?.orden ?? 0) - (b.divisiones?.orden ?? 0))
      .map((jd) => ({
        division_id: jd.division_id,
        nombre: jd.divisiones?.nombre || '',
        es_principal: jd.es_principal,
      })),
  }));
}

export async function listarDivisiones() {
  if (modoDemo) return mockDivisiones;

  const { data, error } = await supabase
    .from('divisiones')
    .select('id, nombre, orden, color')
    .order('orden');
  if (error) throw traducirError(error);
  return data;
}

// Todo lo que necesitan las pantallas de administración, en paralelo.
export async function cargarDatosAdmin() {
  const [usuarios, jugadores, divisiones] = await Promise.all([
    listarUsuarios(),
    listarJugadores(),
    listarDivisiones(),
  ]);
  return { usuarios, jugadores, divisiones };
}

export function fichaDeUsuario(jugadores, usuarioId) {
  return jugadores.find((j) => j.usuario_id === usuarioId) || null;
}

// Cuenta de jugador SIN ASIGNAR = activa y sin ficha, o con ficha pero sin divisiones.
export function cuentasSinAsignar(usuarios, jugadores) {
  return usuarios
    .filter((u) => u.rol === 'jugador' && u.activo !== false)
    .map((u) => ({ usuario: u, ficha: fichaDeUsuario(jugadores, u.id) }))
    .filter(({ ficha }) => !ficha || ficha.divisiones.length === 0);
}

// Para el portal del jugador: ¿la cuenta tiene ficha con al menos una división?
export async function obtenerAsignacion(usuarioId) {
  if (modoDemo) {
    const ficha = leerJugadoresDemo().find((j) => j.usuario_id === usuarioId);
    return { jugadorId: ficha?.id || null, asignado: Boolean(ficha?.divisiones?.length) };
  }

  const { data, error } = await supabase
    .from('jugadores')
    .select('id, jugador_divisiones(division_id)')
    .eq('usuario_id', usuarioId)
    .maybeSingle();
  if (error) throw traducirError(error);
  return { jugadorId: data?.id || null, asignado: Boolean(data?.jugador_divisiones?.length) };
}

// ---------------------------------------------------------------------------
// Roles y estado de cuentas
// ---------------------------------------------------------------------------

// Devuelve el motivo por el que un cambio de cuenta no se permite, o null.
export function motivoBloqueoCambio(usuarios, objetivo, cambios, actorId) {
  const rolNuevo = cambios.rol ?? objetivo.rol;
  const activoNuevo = cambios.activo ?? objetivo.activo !== false;

  if (objetivo.id === actorId && (rolNuevo !== objetivo.rol || !activoNuevo)) {
    return 'No podés cambiar tu propio rol ni desactivar tu propia cuenta.';
  }

  // El preparador es quien administra: si se fuera el último, nadie podría volver a dar permisos.
  const dejaDeSerPreparadorActivo =
    objetivo.rol === 'preparador' && objetivo.activo !== false && (rolNuevo !== 'preparador' || !activoNuevo);
  if (dejaDeSerPreparadorActivo) {
    const otrosPreparadores = usuarios.filter(
      (u) => u.rol === 'preparador' && u.activo !== false && u.id !== objetivo.id
    );
    if (otrosPreparadores.length === 0) return 'Tiene que quedar al menos un preparador activo en el club.';
  }
  return null;
}

async function actualizarCuenta(usuarioId, cambios, actorId) {
  const usuarios = await listarUsuarios();
  const objetivo = usuarios.find((u) => u.id === usuarioId);
  if (!objetivo) throw new Error('No encontramos esa cuenta.');

  const motivo = motivoBloqueoCambio(usuarios, objetivo, cambios, actorId);
  if (motivo) throw new Error(motivo);

  if (modoDemo) {
    const actualizado = { ...objetivo, ...cambios };
    guardarUsuariosDemo(usuarios.map((u) => (u.id === usuarioId ? actualizado : u)));
    return actualizado;
  }

  const { data, error } = await supabase
    .from('usuarios')
    .update(cambios)
    .eq('id', usuarioId)
    .select('id, email, nombre_completo, rol, activo, created_at');
  if (error) throw traducirError(error);
  // RLS filtra en silencio: 0 filas = la política no dejó tocar esa cuenta.
  if (!data?.length) throw new Error('No tenés permiso para modificar esa cuenta.');
  return data[0];
}

export async function cambiarRol(usuarioId, nuevoRol, actorId) {
  if (!ROLES.includes(nuevoRol)) throw new Error('Rol inválido.');
  return actualizarCuenta(usuarioId, { rol: nuevoRol }, actorId);
}

export async function cambiarEstadoCuenta(usuarioId, activo, actorId) {
  return actualizarCuenta(usuarioId, { activo: Boolean(activo) }, actorId);
}

// ---------------------------------------------------------------------------
// Alta de integrantes
// ---------------------------------------------------------------------------

// Devuelve { usuario, passwordTemporal }. En modo demo no hay contraseña (el login demo no la pide).
export async function crearIntegrante(datosCrudos) {
  const datos = normalizarIntegrante(datosCrudos);
  const error = validarIntegrante(datos);
  if (error) throw new Error(error);

  if (!modoDemo) {
    const {
      data: { session },
    } = await supabase.auth.getSession();
    if (!session) throw new Error('Tu sesión expiró. Volvé a iniciar sesión.');

    const res = await fetch('/api/admin/integrantes', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${session.access_token}`,
      },
      body: JSON.stringify(datos),
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(body.error || 'No se pudo crear el integrante.');
    return { usuario: body.usuario, passwordTemporal: body.password_temporal };
  }

  const usuarios = leerUsuariosDemo();
  if (usuarios.some((u) => u.email.toLowerCase() === datos.email)) {
    throw new Error('Ya existe una cuenta con ese email.');
  }

  const usuario = {
    id: nuevoId('u'),
    email: datos.email,
    nombre_completo: `${datos.nombre} ${datos.apellido}`,
    rol: datos.rol,
    activo: true,
    created_at: new Date().toISOString(),
  };

  if (datos.rol === 'jugador') {
    let jugadores = leerJugadoresDemo();
    if (datos.jugador_id) {
      const ficha = jugadores.find((j) => j.id === datos.jugador_id);
      if (!ficha) throw new Error('No encontramos la ficha elegida.');
      if (ficha.usuario_id) throw new Error('Esa ficha ya está vinculada a otra cuenta.');
      jugadores = jugadores.map((j) => (j.id === datos.jugador_id ? { ...j, usuario_id: usuario.id } : j));
    } else {
      const principal = divisionPrincipal(datos.divisiones);
      // Misma forma que las fichas que crea /preparador/jugadores, para que esas pantallas la lean igual.
      jugadores = [
        {
          id: nuevoId('j'),
          usuario_id: usuario.id,
          nombre: datos.nombre,
          apellido: datos.apellido,
          nombre_completo: usuario.nombre_completo,
          numero_camiseta: datos.numero_camiseta,
          posicion: datos.posicion,
          edad: '',
          altura_cm: '',
          peso_kg: '',
          pierna_habil: 'Derecha',
          estado: 'activo',
          contacto_emergencia: '',
          datos_medicos: '',
          divisiones: datos.divisiones,
          division: principal.nombre,
          categoria: principal.nombre,
          historialPeso: [],
          historialEntrenamientos: [],
        },
        ...jugadores,
      ];
    }
    guardarJugadoresDemo(jugadores);
  }

  guardarUsuariosDemo([...usuarios, usuario]);
  return { usuario, passwordTemporal: null };
}

// ---------------------------------------------------------------------------
// Divisiones y vínculo cuenta ↔ ficha
// ---------------------------------------------------------------------------

// Reemplaza todas las divisiones de un jugador (mínimo una, exactamente una principal).
export async function asignarDivisiones(jugadorId, seleccion) {
  const error = validarDivisiones(seleccion);
  if (error) throw new Error(error);
  const principal = divisionPrincipal(seleccion);

  if (modoDemo) {
    const jugadores = leerJugadoresDemo();
    if (!jugadores.some((j) => j.id === jugadorId)) throw new Error('No encontramos esa ficha.');
    guardarJugadoresDemo(
      jugadores.map((j) =>
        j.id === jugadorId
          ? { ...j, divisiones: seleccion, division: principal.nombre, categoria: principal.nombre }
          : j
      )
    );
    return;
  }

  // RPC atómica: borra/inserta en una sola transacción y corre con la sesión del
  // usuario (SECURITY INVOKER), así que RLS sigue decidiendo quién puede.
  const { error: rpcError } = await supabase.rpc('asignar_divisiones', {
    p_jugador_id: jugadorId,
    p_division_ids: seleccion.map((d) => d.division_id),
    p_principal_id: principal.division_id,
  });
  if (rpcError) throw traducirError(rpcError);
}

export async function agregarADivision(ficha, division) {
  if (ficha.divisiones.some((d) => d.division_id === division.id)) return;
  const { seleccion } = alternarDivision(ficha.divisiones, division);
  return asignarDivisiones(ficha.id, seleccion);
}

export async function quitarDeDivision(ficha, division) {
  const { seleccion, error } = alternarDivision(ficha.divisiones, division);
  if (error) throw new Error(error);
  return asignarDivisiones(ficha.id, seleccion);
}

export async function vincularJugador(jugadorId, usuarioId) {
  if (modoDemo) {
    const usuario = leerUsuariosDemo().find((u) => u.id === usuarioId);
    if (!usuario) throw new Error('No encontramos esa cuenta.');
    if (usuario.rol !== 'jugador') throw new Error('Solo se pueden vincular cuentas con rol jugador.');

    const jugadores = leerJugadoresDemo();
    const ficha = jugadores.find((j) => j.id === jugadorId);
    if (!ficha) throw new Error('No encontramos esa ficha.');
    if (ficha.usuario_id) throw new Error('Esa ficha ya está vinculada a otra cuenta.');
    if (jugadores.some((j) => j.usuario_id === usuarioId)) {
      throw new Error('Esa cuenta ya está vinculada a otra ficha.');
    }
    guardarJugadoresDemo(jugadores.map((j) => (j.id === jugadorId ? { ...j, usuario_id: usuarioId } : j)));
    return;
  }

  // Solo vincula si la ficha está libre; el índice único de jugadores.usuario_id
  // impide que una cuenta quede atada a dos fichas.
  const { data, error } = await supabase
    .from('jugadores')
    .update({ usuario_id: usuarioId })
    .eq('id', jugadorId)
    .is('usuario_id', null)
    .select('id');
  if (error) {
    if (error.code === '23505') throw new Error('Esa cuenta ya está vinculada a otra ficha.');
    throw traducirError(error);
  }
  if (!data?.length) throw new Error('La ficha ya está vinculada o no tenés permiso para editarla.');
}

export async function desvincularJugador(jugadorId) {
  if (modoDemo) {
    const jugadores = leerJugadoresDemo();
    guardarJugadoresDemo(jugadores.map((j) => (j.id === jugadorId ? { ...j, usuario_id: null } : j)));
    return;
  }

  const { data, error } = await supabase
    .from('jugadores')
    .update({ usuario_id: null })
    .eq('id', jugadorId)
    .select('id');
  if (error) throw traducirError(error);
  if (!data?.length) throw new Error('No tenés permiso para editar esa ficha.');
}

// ---------------------------------------------------------------------------
// Sesión del modo demo (la usa AuthContext; no existe con Supabase configurado)
// ---------------------------------------------------------------------------

export function buscarUsuarioDemo({ id, email }) {
  const correo = email?.trim().toLowerCase();
  return (
    leerUsuariosDemo().find((u) => (id && u.id === id) || (correo && u.email.toLowerCase() === correo)) || null
  );
}

// Registro público en modo demo: siempre rol jugador y pendiente de aprobación (activo: false).
export function registrarUsuarioDemo({ email, nombre }) {
  const usuarios = leerUsuariosDemo();
  const correo = email.trim().toLowerCase();
  if (usuarios.some((u) => u.email.toLowerCase() === correo)) {
    throw new Error('Ya existe una cuenta con ese email.');
  }
  const usuario = {
    id: nuevoId('u'),
    email: correo,
    nombre_completo: nombre.trim() || correo.split('@')[0],
    rol: 'jugador',
    activo: false,
    created_at: new Date().toISOString(),
  };
  guardarUsuariosDemo([...usuarios, usuario]);
  return usuario;
}
