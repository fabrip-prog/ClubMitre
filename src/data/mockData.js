// ============================================================================
// CLUB MITRE - DATOS MOCK CON SOPORTE PARA MÚLTIPLES DIVISIONES
// ============================================================================

// 1. LISTA ADMINISTRABLE DE DIVISIONES OFICIALES
export const mockDivisiones = [
  {
    id: 'div-primera',
    nombre: 'Primera',
    orden: 1,
    color: 'blue',
    badgeClass: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-300 border-blue-200 dark:border-blue-800',
  },
  {
    id: 'div-sub21',
    nombre: 'Sub21',
    orden: 2,
    color: 'indigo',
    badgeClass: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/40 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800',
  },
  {
    id: 'div-tercera',
    nombre: 'Tercera',
    orden: 3,
    color: 'emerald',
    badgeClass: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  },
  {
    id: 'div-cuarta',
    nombre: 'Cuarta',
    orden: 4,
    color: 'amber',
    badgeClass: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  },
  {
    id: 'div-quinta',
    nombre: 'Quinta',
    orden: 5,
    color: 'purple',
    badgeClass: 'bg-purple-100 text-purple-800 dark:bg-purple-900/40 dark:text-purple-300 border-purple-200 dark:border-purple-800',
  },
  {
    id: 'div-sexta',
    nombre: 'Sexta',
    orden: 6,
    color: 'rose',
    badgeClass: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-300 border-rose-200 dark:border-rose-800',
  },
];

// Helper para obtener datos de una división
export function getDivisionInfo(nombreODivId) {
  if (!nombreODivId) return mockDivisiones[0];
  const found = mockDivisiones.find(
    (d) => d.id === nombreODivId || d.nombre.toLowerCase() === nombreODivId.toLowerCase()
  );
  return found || {
    id: 'div-otro',
    nombre: nombreODivId,
    color: 'slate',
    badgeClass: 'bg-slate-100 text-slate-800 border-slate-200',
  };
}

// 1.b CUENTAS DE USUARIO DEL MODO DEMO (equivalente a la tabla `usuarios`)
// Login sin contraseña: solo existe cuando no hay Supabase configurado.
// "Lautaro Benítez" es una cuenta de jugador sin ficha vinculada, para probar
// el aviso de cuentas sin asignar de la sección Administración del preparador.
export const mockUsuarios = [
  {
    id: '11111111-1111-1111-1111-111111111111',
    email: 'preparador@clubmitre.com',
    nombre_completo: 'Prof. Carlos Martínez (PF)',
    rol: 'preparador',
    activo: true,
    created_at: '2026-11-01T10:05:00.000Z',
  },
  {
    id: '22222222-2222-2222-2222-222222222222',
    email: 'jugador@clubmitre.com',
    nombre_completo: 'Facundo Juárez',
    rol: 'jugador',
    activo: true,
    created_at: '2026-11-01T10:10:00.000Z',
  },
  {
    id: '44444444-4444-4444-4444-444444444444',
    email: 'lautaro@clubmitre.com',
    nombre_completo: 'Lautaro Benítez',
    rol: 'jugador',
    activo: true,
    created_at: '2026-11-28T18:30:00.000Z',
  },
];

// 2. JUGADORES CON RELACIÓN MUCHOS A MUCHOS A DIVISIONES
// Ejemplo: Facundo Juárez juega en DOS divisiones (Primera y Sub21).
// Ejemplo: Marcos Sánchez juega en UNA sola división (Tercera).
// `usuario_id` vincula la ficha con su cuenta (como jugadores.usuario_id en la base).
export const mockJugadores = [
  {
    id: '1',
    usuario_id: '22222222-2222-2222-2222-222222222222',
    nombre: 'Facundo',
    apellido: 'Juárez',
    nombre_completo: 'Facundo Juárez',
    posicion: 'Extremo',
    numero_camiseta: 7,
    edad: 21,
    altura_cm: 174,
    peso_kg: 71.5,
    pierna_habil: 'Derecha',
    estado: 'activo',
    contacto_emergencia: '+54 385 4123456 (Mamá)',
    datos_medicos: 'Sin observaciones',
    // Relación a múltiples divisiones (Primera como principal, Sub21 como secundaria)
    divisiones: [
      { division_id: 'div-primera', nombre: 'Primera', es_principal: true },
      { division_id: 'div-sub21', nombre: 'Sub21', es_principal: false },
    ],
    historialPeso: [
      { fecha: '28/10/2026', peso: 72.8 },
      { fecha: '04/11/2026', peso: 72.2 },
      { fecha: '11/11/2026', peso: 71.9 },
      { fecha: '18/11/2026', peso: 71.5 },
      { fecha: '25/11/2026', peso: 71.5 },
    ],
    historialEntrenamientos: [
      { id: 'h1', fecha: '25/11/2026', rutina: 'Fuerza & Arranque', completado: true },
      { id: 'h2', fecha: '24/11/2026', rutina: 'Activación Pre-partido', completado: true },
      { id: 'h3', fecha: '22/11/2026', rutina: 'Pases y Cambios de Ritmo', completado: false },
    ],
  },
  {
    id: '2',
    nombre: 'Marcos',
    apellido: 'Sánchez',
    nombre_completo: 'Marcos Sánchez',
    posicion: 'Mediocampista',
    numero_camiseta: 8,
    edad: 24,
    altura_cm: 178,
    peso_kg: 75.0,
    pierna_habil: 'Izquierda',
    estado: 'activo',
    contacto_emergencia: '+54 385 4987654 (Esposa)',
    datos_medicos: 'Sin antecedentes',
    // En una sola división: Tercera
    divisiones: [
      { division_id: 'div-tercera', nombre: 'Tercera', es_principal: true },
    ],
    historialPeso: [
      { fecha: '04/11/2026', peso: 75.5 },
      { fecha: '18/11/2026', peso: 75.0 },
    ],
    historialEntrenamientos: [
      { id: 'h4', fecha: '25/11/2026', rutina: 'Fuerza & Arranque', completado: true },
    ],
  },
  {
    id: '3',
    nombre: 'Gonzalo',
    apellido: 'Albarracín',
    nombre_completo: 'Gonzalo Albarracín',
    posicion: 'Defensor Central',
    numero_camiseta: 2,
    edad: 26,
    altura_cm: 186,
    peso_kg: 82.0,
    pierna_habil: 'Derecha',
    estado: 'activo',
    contacto_emergencia: '+54 385 5223344 (Padre)',
    datos_medicos: 'Operación rodilla izq 2023',
    divisiones: [
      { division_id: 'div-primera', nombre: 'Primera', es_principal: true },
    ],
    historialPeso: [
      { fecha: '25/11/2026', peso: 82.0 },
    ],
    historialEntrenamientos: [
      { id: 'h5', fecha: '25/11/2026', rutina: 'Fuerza & Arranque', completado: true },
    ],
  },
  {
    id: '4',
    nombre: 'Tomás',
    apellido: 'Castro',
    nombre_completo: 'Tomás Castro',
    posicion: 'Lateral Derecho',
    numero_camiseta: 4,
    edad: 20,
    altura_cm: 176,
    peso_kg: 72.0,
    pierna_habil: 'Derecha',
    estado: 'activo',
    contacto_emergencia: '+54 385 4001122 (Padre)',
    datos_medicos: 'Apto médico vigente',
    divisiones: [
      { division_id: 'div-sub21', nombre: 'Sub21', es_principal: true },
      { division_id: 'div-tercera', nombre: 'Tercera', es_principal: false },
    ],
    historialPeso: [
      { fecha: '18/11/2026', peso: 72.0 },
    ],
    historialEntrenamientos: [
      { id: 'h6', fecha: '25/11/2026', rutina: 'Fuerza & Arranque', completado: false },
    ],
  },
  {
    id: '5',
    nombre: 'Luciano',
    apellido: 'Ledesma',
    nombre_completo: 'Luciano Ledesma',
    posicion: 'Arquero',
    numero_camiseta: 1,
    edad: 30,
    altura_cm: 188,
    peso_kg: 84.0,
    pierna_habil: 'Derecha',
    estado: 'activo',
    contacto_emergencia: '+54 385 4778899 (Esposa)',
    datos_medicos: 'Apto médico vigente',
    divisiones: [
      { division_id: 'div-primera', nombre: 'Primera', es_principal: true },
    ],
    historialPeso: [
      { fecha: '25/11/2026', peso: 84.0 },
    ],
    historialEntrenamientos: [
      { id: 'h7', fecha: '25/11/2026', rutina: 'Fuerza & Arranque', completado: true },
    ],
  },
  {
    id: '6',
    nombre: 'David',
    apellido: 'Romero',
    nombre_completo: 'David Romero',
    posicion: 'Delantero Centro',
    numero_camiseta: 9,
    edad: 18,
    altura_cm: 180,
    peso_kg: 74.0,
    pierna_habil: 'Derecha',
    estado: 'activo',
    contacto_emergencia: '+54 385 4332211 (Hermano)',
    datos_medicos: 'Sin observaciones',
    divisiones: [
      { division_id: 'div-cuarta', nombre: 'Cuarta', es_principal: true },
      { division_id: 'div-quinta', nombre: 'Quinta', es_principal: false },
    ],
    historialPeso: [
      { fecha: '25/11/2026', peso: 74.0 },
    ],
    historialEntrenamientos: [
      { id: 'h8', fecha: '25/11/2026', rutina: 'Fuerza & Arranque', completado: true },
    ],
  },
];

// 3. FIXTURE DE PARTIDOS MULTI-DIVISIÓN
// Incluye partidos en distintos días y horarios, y partidos el MISMO DÍA en distintos horarios (ej: Primera y Sub21).
// Estados: 'proximo' | 'jugado' | 'suspendido' | 'reprogramado'
export const mockFixtureInicial = [
  // Domingo 29/11/2026: Doble jornada (Sub21 a las 14:30 hs y Primera a las 17:00 hs)
  {
    id: 'p1',
    fecha: '2026-11-29',
    hora: '17:00',
    rival: 'Güemes',
    condicion: 'local',
    lugar: 'Estadio Castiglione',
    division_id: 'div-primera',
    division: 'Primera',
    nota: 'Clásico santiagueño de Primera. Presentarse 15:30 hs.',
    estado: 'proximo',
    goles_favor: null,
    goles_contra: null,
  },
  {
    id: 'p1-sub21',
    fecha: '2026-11-29',
    hora: '14:30',
    rival: 'Güemes (Sub21)',
    condicion: 'local',
    lugar: 'Estadio Castiglione',
    division_id: 'div-sub21',
    division: 'Sub21',
    nota: 'Preliminar de Sub21 antes de Primera.',
    estado: 'proximo',
    goles_favor: null,
    goles_contra: null,
  },
  // Partido jugado de Primera
  {
    id: 'p2',
    fecha: '2026-11-22',
    hora: '16:30',
    rival: 'Chacarita Juniors',
    condicion: 'visitante',
    lugar: 'Estadio Chacarita (San Martín)',
    division_id: 'div-primera',
    division: 'Primera',
    nota: 'Cancha rápida, pasto húmedo.',
    estado: 'jugado',
    goles_favor: 2,
    goles_contra: 1,
  },
  // Partido jugado de Sub21
  {
    id: 'p2-sub21',
    fecha: '2026-11-21',
    hora: '10:00',
    rival: 'Chacarita Juniors (Sub21)',
    condicion: 'visitante',
    lugar: 'Predio Chacarita',
    division_id: 'div-sub21',
    division: 'Sub21',
    nota: 'Torneo Juveniles Sub21.',
    estado: 'jugado',
    goles_favor: 3,
    goles_contra: 2,
  },
  // Partido jugado de Tercera
  {
    id: 'p3-tercera',
    fecha: '2026-11-21',
    hora: '15:30',
    rival: 'Central Córdoba (Tercera)',
    condicion: 'local',
    lugar: 'Cancha Auxiliar Mitre',
    division_id: 'div-tercera',
    division: 'Tercera',
    nota: 'Fecha 12 Torneo Local.',
    estado: 'jugado',
    goles_favor: 1,
    goles_contra: 0,
  },
  // Partido reprogramado de Cuarta
  {
    id: 'p4-cuarta',
    fecha: '2026-12-05',
    hora: '09:00',
    rival: 'Sarmiento de La Banda',
    condicion: 'visitante',
    lugar: 'Estadio Sarmiento',
    division_id: 'div-cuarta',
    division: 'Cuarta',
    nota: 'Reprogramado para el sábado siguiente por lluvia.',
    estado: 'reprogramado',
    goles_favor: null,
    goles_contra: null,
  },
  // Partido suspendido de Quinta
  {
    id: 'p5-quinta',
    fecha: '2026-11-14',
    hora: '11:00',
    rival: 'Comercio Central Unidos',
    condicion: 'local',
    lugar: 'Cancha Auxiliar Mitre',
    division_id: 'div-quinta',
    division: 'Quinta',
    nota: 'Suspendido por falta de ambulancia.',
    estado: 'suspendido',
    goles_favor: null,
    goles_contra: null,
  },
  // Próximo de Sexta
  {
    id: 'p6-sexta',
    fecha: '2026-12-06',
    hora: '10:00',
    rival: 'Unión Santiago',
    condicion: 'local',
    lugar: 'Predio El Zanjón',
    division_id: 'div-sexta',
    division: 'Sexta',
    nota: 'Última fecha del torneo formativo.',
    estado: 'proximo',
    goles_favor: null,
    goles_contra: null,
  },
];

// 4. PARTICIPACIONES Y AUTOCRÍTICAS DE JUGADORES EN PARTIDOS
export const mockParticipacionesIniciales = [
  // Facundo Juárez en partido de Primera vs Chacarita (p2)
  {
    id: 'part-p2-j1',
    partido_id: 'p2',
    division_id: 'div-primera',
    division: 'Primera',
    jugador_id: '1',
    jugador_nombre: 'Facundo Juárez',
    dorsal: 7,
    minutos: 85,
    goles: 1,
    asistencias: 1,
    amarillas: 0,
    rojas: 0,
    que_hice_bien: 'Ataqué bien los espacios a la espalda del lateral y definí rápido en el gol.',
    que_puedo_mejorar: 'Manejar mejor el aire en los últimos 10 minutos para no apresurar los pases.',
    como_me_senti_fisicamente: 'Muy bien en velocidad, piernas un poco pesadas sobre el final.',
    objetivo_proximo: 'Llegar con resto a los 90 minutos y ayudar más al 4 en la marca.',
    comentario_preparador: 'Gran partido Facu. Se notó la potencia en los arranques.',
    fecha_comentario: '23/11/2026',
    completado: true,
  },
  // Facundo Juárez en partido de Sub21 vs Chacarita Sub21 (p2-sub21)
  {
    id: 'part-p2sub21-j1',
    partido_id: 'p2-sub21',
    division_id: 'div-sub21',
    division: 'Sub21',
    jugador_id: '1',
    jugador_nombre: 'Facundo Juárez',
    dorsal: 7,
    minutos: 70,
    goles: 2,
    asistencias: 0,
    amarillas: 0,
    rojas: 0,
    que_hice_bien: 'Aproveché las pelotas paradas y estuve preciso mano a mano.',
    que_puedo_mejorar: 'Descargar antes cuando me doblan la marca.',
    como_me_senti_fisicamente: 'Fresco y muy cómodo.',
    objetivo_proximo: 'Mantener la eficacia de cara al arco.',
    comentario_preparador: 'Excelente nivel para liderar al grupo Sub21.',
    fecha_comentario: '22/11/2026',
    completado: true,
  },
  // Marcos Sánchez en partido de Tercera (p3-tercera)
  {
    id: 'part-p3tercera-j2',
    partido_id: 'p3-tercera',
    division_id: 'div-tercera',
    division: 'Tercera',
    jugador_id: '2',
    jugador_nombre: 'Marcos Sánchez',
    dorsal: 8,
    minutos: 90,
    goles: 0,
    asistencias: 1,
    amarillas: 1,
    rojas: 0,
    que_hice_bien: 'Distribución en el medio y orden táctico.',
    que_puedo_mejorar: 'No cometer faltas tácticas tan lejos del área.',
    como_me_senti_fisicamente: 'Excelente todo el partido.',
    objetivo_proximo: 'Pisar más el área rival y buscar remates de media distancia.',
    comentario_preparador: 'Muy parejo tu rendimiento físico los 90 minutos, Marcos.',
    fecha_comentario: '22/11/2026',
    completado: true,
  },
];

export const mockRutinasIniciales = [
  {
    id: '1',
    nombre: 'Rutina del Día: Fuerza y Velocidad',
    nota: 'Hacer foco en la postura y descansar 1 minuto entre series.',
    asignacionTipo: 'plantel',
    asignacionDestino: 'Todo el Plantel',
    fechaCreacion: '25/11/2026',
    ejercicios: [
      { id: 'e1', nombre: 'Sentadillas', series: 4, reps: '10', nota: 'Buena profundidad, espalda derecha' },
      { id: 'e2', nombre: 'Piques cortos (20 mts)', series: 5, reps: '1 pasada', nota: 'Aceleración al 100%' },
      { id: 'e3', nombre: 'Abdominales y espinales', series: 3, reps: '20', nota: 'Ritmo constante' },
      { id: 'e4', nombre: 'Elongación y movilidad', series: 1, reps: '10 min', nota: 'Tren inferior' },
    ],
  },
  {
    id: '2',
    nombre: 'Activación Previa al Partido',
    nota: 'Trabajo suave para soltar piernas antes del fin de semana.',
    asignacionTipo: 'division',
    asignacionDestino: 'Primera',
    fechaCreacion: '24/11/2026',
    ejercicios: [
      { id: 'e5', nombre: 'Trote suave y movilidad articular', series: 1, reps: '12 min', nota: 'Suave' },
      { id: 'e6', nombre: 'Cambios de dirección con cono', series: 4, reps: '4 giros', nota: 'Sin forzar' },
      { id: 'e7', nombre: 'Rondos / Pases a 2 toques', series: 3, reps: '5 min', nota: 'Buena precisión' },
    ],
  },
];

export const mockComentariosJugador = [
  {
    id: 'c1',
    jugador_id: '1',
    autor: 'Prof. Carlos Martínez (PF)',
    fecha: '24/11/2026',
    tipo: 'Entrenamiento',
    texto: 'Muy buena intensidad en la rutina de arranque. Te mantuviste prolijo en las series.',
  },
  {
    id: 'c2',
    jugador_id: '1',
    autor: 'Prof. Carlos Martínez (PF)',
    fecha: '23/11/2026',
    tipo: 'Partido',
    texto: 'Excelente autocrítica del partido vs Chacarita. Coincido con regular el esfuerzo en los cierres.',
  },
  {
    id: 'c3',
    jugador_id: '2',
    autor: 'Prof. Carlos Martínez (PF)',
    fecha: '24/11/2026',
    tipo: 'General',
    texto: 'Venís muy constante con el peso y las rutinas completadas en Tercera. A seguir con ese compromiso.',
  },
];

// Helper con localStorage para mantener interactividad viva en demo
export function getStoredData(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  try {
    const item = localStorage.getItem(`mitre_${key}`);
    return item ? JSON.parse(item) : fallback;
  } catch (e) {
    return fallback;
  }
}

export function saveStoredData(key, value) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(`mitre_${key}`, JSON.stringify(value));
  } catch (e) {
    console.error('Error saving to localStorage', e);
  }
}
