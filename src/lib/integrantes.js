// Normalización y validación del alta de integrantes. Se usa en el formulario,
// en el modo demo y en el Route Handler, para que las reglas sean las mismas
// en el cliente y en el servidor (el servidor siempre vuelve a validar).
import { ROLES } from '@/lib/permisos';
import { validarDivisiones } from '@/lib/divisiones';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizarIntegrante(datos = {}) {
  const rol = datos.rol;
  const esJugador = rol === 'jugador';
  const numero = datos.numero_camiseta;

  return {
    nombre: String(datos.nombre || '').trim(),
    apellido: String(datos.apellido || '').trim(),
    email: String(datos.email || '').trim().toLowerCase(),
    rol,
    // Los datos de ficha solo aplican a jugadores; para otros roles se descartan.
    jugador_id: esJugador && datos.jugador_id ? String(datos.jugador_id) : null,
    posicion: esJugador ? String(datos.posicion || '').trim() : '',
    numero_camiseta: esJugador && numero !== '' && numero != null ? Number(numero) : null,
    divisiones:
      esJugador && Array.isArray(datos.divisiones)
        ? datos.divisiones.map((d) => ({
            division_id: d?.division_id,
            nombre: d?.nombre || '',
            es_principal: Boolean(d?.es_principal),
          }))
        : [],
  };
}

// Devuelve un mensaje de error o null. Espera datos ya normalizados.
export function validarIntegrante(d) {
  if (!d.nombre || !d.apellido) return 'Completá nombre y apellido.';
  if (!EMAIL_RE.test(d.email)) return 'El email no es válido.';
  if (!ROLES.includes(d.rol)) return 'Elegí un rol válido.';

  // Si se vincula una ficha existente, posición/camiseta/divisiones salen de esa ficha.
  if (d.rol === 'jugador' && !d.jugador_id) {
    if (!d.posicion) return 'Elegí la posición del jugador.';
    if (!Number.isInteger(d.numero_camiseta) || d.numero_camiseta < 0 || d.numero_camiseta > 99) {
      return 'El número de camiseta tiene que ser un entero entre 0 y 99.';
    }
    return validarDivisiones(d.divisiones);
  }
  return null;
}
