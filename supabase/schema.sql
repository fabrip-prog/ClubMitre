-- ============================================================================
-- CLUB MITRE - ESQUEMA DE BASE DE DATOS (SUPABASE / POSTGRESQL)
-- ============================================================================

-- EXTENSIONES
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- TIPOS ENUMERADOS
CREATE TYPE rol_usuario AS ENUM ('preparador', 'jugador');
CREATE TYPE estado_jugador AS ENUM ('activo', 'lesionado', 'suspendido');
CREATE TYPE tipo_rutina AS ENUM ('fuerza', 'resistencia', 'velocidad', 'flexibilidad', 'mixta', 'readaptacion');
CREATE TYPE estado_asignacion AS ENUM ('activa', 'completada', 'cancelada');
CREATE TYPE gravedad_lesion AS ENUM ('leve', 'moderada', 'grave');
CREATE TYPE estado_objetivo AS ENUM ('pendiente', 'en_progreso', 'completado');
CREATE TYPE tipo_comentario AS ENUM ('progreso', 'partido', 'general');
CREATE TYPE tipo_notificacion AS ENUM ('rutina', 'aviso', 'recordatorio', 'feedback');

-- 1. USUARIOS (Vinculado a auth.users de Supabase)
CREATE TABLE IF NOT EXISTS usuarios (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT UNIQUE NOT NULL,
    nombre_completo TEXT NOT NULL,
    rol rol_usuario NOT NULL DEFAULT 'jugador',
    avatar_url TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. CATEGORIAS / DIVISIONES
CREATE TABLE IF NOT EXISTS categorias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL UNIQUE,
    descripcion TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. JUGADORES
CREATE TABLE IF NOT EXISTS jugadores (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    categoria_id UUID REFERENCES categorias(id) ON DELETE SET NULL,
    nombre TEXT NOT NULL,
    apellido TEXT NOT NULL,
    fecha_nacimiento DATE,
    posicion TEXT NOT NULL, -- 'Arquero', 'Defensor Central', 'Lateral', 'Mediocampista', 'Extremo', 'Delantero'
    pierna_habil TEXT DEFAULT 'Derecha', -- 'Derecha', 'Izquierda', 'Ambas'
    altura_cm NUMERIC(5,2),
    peso_kg NUMERIC(5,2),
    numero_camiseta INTEGER,
    contacto_emergencia TEXT,
    datos_medicos TEXT,
    foto_url TEXT,
    estado estado_jugador DEFAULT 'activo',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. BIBLIOTECA DE EJERCICIOS
CREATE TABLE IF NOT EXISTS ejercicios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    grupo_muscular TEXT NOT NULL, -- 'Piernas', 'Pectorales', 'Espalda', 'Core', 'Cardio / Aeróbico', 'Fullbody'
    video_url TEXT,
    imagen_url TEXT,
    created_by UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. RUTINAS
CREATE TABLE IF NOT EXISTS rutinas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL,
    descripcion TEXT,
    tipo tipo_rutina NOT NULL DEFAULT 'mixta',
    created_by UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. EJERCICIOS DE LA RUTINA
CREATE TABLE IF NOT EXISTS rutina_ejercicios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rutina_id UUID NOT NULL REFERENCES rutinas(id) ON DELETE CASCADE,
    ejercicio_id UUID NOT NULL REFERENCES ejercicios(id) ON DELETE CASCADE,
    orden INTEGER DEFAULT 1,
    series INTEGER DEFAULT 3,
    repeticiones TEXT DEFAULT '10-12',
    carga_kg NUMERIC(6,2) DEFAULT 0,
    descanso_seg INTEGER DEFAULT 60,
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 7. ASIGNACIONES DE RUTINAS
CREATE TABLE IF NOT EXISTS asignaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    rutina_id UUID NOT NULL REFERENCES rutinas(id) ON DELETE CASCADE,
    jugador_id UUID REFERENCES jugadores(id) ON DELETE CASCADE,
    categoria_id UUID REFERENCES categorias(id) ON DELETE CASCADE,
    fecha_inicio DATE NOT NULL DEFAULT CURRENT_DATE,
    fecha_fin DATE,
    estado estado_asignacion DEFAULT 'activa',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT asignacion_destinatario_check CHECK (jugador_id IS NOT NULL OR categoria_id IS NOT NULL)
);

-- 8. REGISTROS DE ENTRENAMIENTO (PROGRESO)
CREATE TABLE IF NOT EXISTS registros_entrenamiento (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    asignacion_id UUID REFERENCES asignaciones(id) ON DELETE SET NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    ejercicios_completados JSONB DEFAULT '[]'::jsonb, -- [{ejercicio_id, completado: true, carga_kg: 50, reps: 10}]
    percepcion_esfuerzo INTEGER CHECK (percepcion_esfuerzo BETWEEN 1 AND 10), -- RPE 1-10
    estado_animo INTEGER CHECK (estado_animo BETWEEN 1 AND 10),
    calidad_sueno INTEGER CHECK (calidad_sueno BETWEEN 1 AND 10),
    dolor_molestias TEXT,
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. EVALUACIONES FÍSICAS (TESTS)
CREATE TABLE IF NOT EXISTS evaluaciones_fisicas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    evaluador_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    salto_vertical_cm NUMERIC(5,2),
    sprint_20m_seg NUMERIC(4,2),
    sprint_30m_seg NUMERIC(4,2),
    cooper_metros INTEGER,
    fuerza_maxima_kg NUMERIC(6,2),
    flexibilidad_cm NUMERIC(5,2),
    peso_kg NUMERIC(5,2),
    grasa_porcentaje NUMERIC(4,2),
    imc NUMERIC(4,2),
    vo2max NUMERIC(5,2),
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 10. LESIONES
CREATE TABLE IF NOT EXISTS lesiones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    tipo TEXT NOT NULL, -- Desgarro, Esguince, Contractura, etc.
    zona_cuerpo TEXT NOT NULL, -- Isquiotibiales, Cuádriceps, Tobillo, Rodilla, etc.
    fecha_inicio DATE NOT NULL,
    fecha_alta DATE,
    gravedad gravedad_lesion NOT NULL DEFAULT 'moderada',
    en_readaptacion BOOLEAN DEFAULT FALSE,
    tratamiento TEXT,
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 11. ASISTENCIAS
CREATE TABLE IF NOT EXISTS asistencias (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    presente BOOLEAN DEFAULT TRUE,
    llegada_tarde BOOLEAN DEFAULT FALSE,
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT asistencia_unica_dia UNIQUE (jugador_id, fecha)
);

-- 12. PARTIDOS
CREATE TABLE IF NOT EXISTS partidos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    rival TEXT NOT NULL,
    fecha DATE NOT NULL,
    minutos_jugados INTEGER DEFAULT 90,
    goles INTEGER DEFAULT 0,
    asistencias INTEGER DEFAULT 0,
    tarjetas_amarillas INTEGER DEFAULT 0,
    tarjetas_rojas INTEGER DEFAULT 0,
    posicion_jugada TEXT,
    rendimiento_percibido INTEGER CHECK (rendimiento_percibido BETWEEN 1 AND 10),
    notas TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 13. AUTOCRÍTICAS DE PARTIDO
CREATE TABLE IF NOT EXISTS autocriticas (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partido_id UUID REFERENCES partidos(id) ON DELETE CASCADE,
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    que_hice_bien TEXT,
    que_debo_mejorar TEXT,
    decisiones_distintas TEXT,
    nivel_fisico INTEGER CHECK (nivel_fisico BETWEEN 1 AND 10),
    objetivo_proximo TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 14. OBJETIVOS PERSONALES
CREATE TABLE IF NOT EXISTS objetivos (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    descripcion TEXT,
    fecha_limite DATE,
    progreso INTEGER DEFAULT 0 CHECK (progreso BETWEEN 0 AND 100),
    estado estado_objetivo DEFAULT 'en_progreso',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 15. COMENTARIOS Y FEEDBACK
CREATE TABLE IF NOT EXISTS comentarios (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    autor_id UUID REFERENCES usuarios(id) ON DELETE SET NULL,
    tipo tipo_comentario DEFAULT 'general',
    contenido TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 16. NOTIFICACIONES
CREATE TABLE IF NOT EXISTS notificaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    usuario_id UUID NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
    titulo TEXT NOT NULL,
    mensaje TEXT NOT NULL,
    tipo tipo_notificacion DEFAULT 'aviso',
    leida BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ÍNDICES RECOMENDADOS
CREATE INDEX IF NOT EXISTS idx_jugadores_usuario ON jugadores(usuario_id);
CREATE INDEX IF NOT EXISTS idx_jugadores_categoria ON jugadores(categoria_id);
CREATE INDEX IF NOT EXISTS idx_evaluaciones_jugador ON evaluaciones_fisicas(jugador_id);
CREATE INDEX IF NOT EXISTS idx_registros_jugador ON registros_entrenamiento(jugador_id);
CREATE INDEX IF NOT EXISTS idx_lesiones_jugador ON lesiones(jugador_id);
CREATE INDEX IF NOT EXISTS idx_partidos_jugador ON partidos(jugador_id);
CREATE INDEX IF NOT EXISTS idx_notificaciones_usuario ON notificaciones(usuario_id, leida);
