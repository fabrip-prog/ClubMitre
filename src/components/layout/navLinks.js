import {
  FiHome,
  FiUsers,
  FiClipboard,
  FiCalendar,
  FiUser,
  FiCheckCircle,
  FiShield,
  FiUserPlus,
  FiLayers,
} from 'react-icons/fi';

// Menús por panel, compartidos por Sidebar (escritorio) y MobileNav (celular).
// `seccion` en un ítem dibuja un título de grupo antes de él.
const ICONO = 'w-5 h-5';

const preparadorLinks = [
  { href: '/preparador', label: 'Inicio', icon: <FiHome className={ICONO} /> },
  { href: '/preparador/jugadores', label: 'Plantel de Jugadores', icon: <FiUsers className={ICONO} /> },
  { href: '/preparador/rutinas', label: 'Rutinas de Entrenamiento', icon: <FiClipboard className={ICONO} /> },
  { href: '/preparador/fixture', label: 'Fixture de Partidos', icon: <FiCalendar className={ICONO} /> },
  {
    href: '/preparador/administracion/usuarios',
    label: 'Usuarios y Roles',
    icon: <FiShield className={ICONO} />,
    seccion: 'Administración',
  },
  { href: '/preparador/administracion/integrantes', label: 'Nuevo Integrante', icon: <FiUserPlus className={ICONO} /> },
  { href: '/preparador/administracion/divisiones', label: 'Divisiones', icon: <FiLayers className={ICONO} /> },
];

const jugadorLinks = [
  { href: '/jugador', label: 'Inicio', icon: <FiHome className={ICONO} /> },
  { href: '/jugador/rutinas', label: 'Mis Rutinas', icon: <FiClipboard className={ICONO} /> },
  { href: '/jugador/progreso', label: 'Mi Progreso y Peso', icon: <FiCheckCircle className={ICONO} /> },
  { href: '/jugador/partidos', label: 'Mis Partidos', icon: <FiCalendar className={ICONO} /> },
  { href: '/jugador/perfil', label: 'Mi Perfil', icon: <FiUser className={ICONO} /> },
];

export const SUBTITULO_PANEL = {
  preparador: 'Preparación Física',
  jugador: 'Portal Jugador',
};

export function getNavLinks(panel) {
  return panel === 'preparador' ? preparadorLinks : jugadorLinks;
}
