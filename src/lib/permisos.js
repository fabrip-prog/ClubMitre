// ============================================================================
// PERMISOS POR ROL (único lugar donde se definen en el front)
// ============================================================================
//
// Hay dos roles. El preparador controla todo el club: además del trabajo físico
// tiene la sección "Administración" (usuarios, roles, divisiones y altas).
//
// | Acción                    | preparador | jugador |
// |---------------------------|:----------:|:-------:|
// | ver_panel_preparador      |     ✔      |         |
// | gestionar_plantel         |     ✔      |         |
// | gestionar_rutinas         |     ✔      |         |
// | gestionar_fixture         |     ✔      |         |
// | cargar_evaluaciones       |     ✔      |         |
// | dar_devoluciones          |     ✔      |         |
// | gestionar_usuarios        |     ✔      |         |
// | cambiar_roles             |     ✔      |         |
// | activar_cuentas           |     ✔      |         |
// | gestionar_divisiones      |     ✔      |         |
// | alta_integrantes          |     ✔      |         |
// | vincular_cuentas          |     ✔      |         |
// | ver_panel_jugador         |            |    ✔    |
// | cargar_mi_progreso        |            |    ✔    |
// | cargar_autocritica        |            |    ✔    |
//
// IMPORTANTE: esto es solo comodidad de interfaz (qué menús y pantallas se muestran).
// La barrera real son las políticas RLS de Supabase y el Route Handler de
// /api/admin/integrantes, que vuelven a validar el rol del lado del servidor.

export const ROLES = ['preparador', 'jugador'];

export const ETIQUETAS_ROL = {
  preparador: 'Preparador',
  jugador: 'Jugador',
};

// Variante del componente Badge para mostrar cada rol
export const VARIANTE_ROL = {
  preparador: 'info',
  jugador: 'neutral',
};

export const MATRIZ_PERMISOS = {
  preparador: [
    'ver_panel_preparador',
    'gestionar_plantel',
    'gestionar_rutinas',
    'gestionar_fixture',
    'cargar_evaluaciones',
    'dar_devoluciones',
    'gestionar_usuarios',
    'cambiar_roles',
    'activar_cuentas',
    'gestionar_divisiones',
    'alta_integrantes',
    'vincular_cuentas',
  ],
  jugador: ['ver_panel_jugador', 'cargar_mi_progreso', 'cargar_autocritica'],
};

export function puede(rol, accion) {
  return Boolean(MATRIZ_PERMISOS[rol]?.includes(accion));
}

// Panel al que se manda a cada rol después del login. null = sin acceso a ningún panel.
export function panelInicial(rol) {
  if (puede(rol, 'ver_panel_preparador')) return '/preparador';
  if (puede(rol, 'ver_panel_jugador')) return '/jugador';
  return null;
}
