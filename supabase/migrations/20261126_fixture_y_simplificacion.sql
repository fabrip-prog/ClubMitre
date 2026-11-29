-- ============================================================================
-- CLUB MITRE - MIGRACIÓN: FIXTURE Y SIMPLIFICACIÓN
-- ============================================================================

-- 1. Actualización o creación de tabla PARTIDOS
CREATE TABLE IF NOT EXISTS partidos_fixture (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    fecha DATE NOT NULL,
    hora TIME NOT NULL DEFAULT '16:00',
    rival TEXT NOT NULL,
    condicion TEXT NOT NULL DEFAULT 'local' CHECK (condicion IN ('local', 'visitante')),
    lugar TEXT NOT NULL DEFAULT 'Estadio Castiglione',
    categoria TEXT NOT NULL DEFAULT 'Primera',
    division TEXT NOT NULL DEFAULT 'Primera División',
    nota TEXT,
    estado TEXT NOT NULL DEFAULT 'proximo' CHECK (estado IN ('proximo', 'jugado', 'suspendido')),
    goles_favor INTEGER,
    goles_contra INTEGER,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Tabla de PARTICIPACIÓN Y AUTOCRÍTICA DE JUGADORES EN PARTIDOS
CREATE TABLE IF NOT EXISTS partido_participaciones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    partido_id UUID NOT NULL REFERENCES partidos_fixture(id) ON DELETE CASCADE,
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    minutos_jugados INTEGER DEFAULT 90,
    goles INTEGER DEFAULT 0,
    asistencias INTEGER DEFAULT 0,
    tarjetas_amarillas INTEGER DEFAULT 0,
    tarjetas_rojas INTEGER DEFAULT 0,
    -- Autocrítica simple y cotidiana (4 preguntas clave)
    que_hice_bien TEXT,
    que_puedo_mejorar TEXT,
    como_me_senti_fisicamente TEXT,
    objetivo_proximo TEXT,
    -- Comentario / devolución del preparador físico
    comentario_preparador TEXT,
    fecha_comentario_preparador TIMESTAMPTZ,
    completado BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT participacion_unica_jugador_partido UNIQUE (partido_id, jugador_id)
);

-- 3. Tabla de REGISTROS DE PESO Y ENTRENAMIENTOS SIMPLES
CREATE TABLE IF NOT EXISTS progreso_jugador (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    completado_entrenamiento BOOLEAN DEFAULT TRUE,
    rutina_nombre TEXT,
    peso_kg NUMERIC(5,2),
    nota_jugador TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Tabla de DEVOLUCIONES / COMENTARIOS DEL PREPARADOR
CREATE TABLE IF NOT EXISTS comentarios_preparador (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    autor_nombre TEXT NOT NULL DEFAULT 'Prof. Carlos Martínez (PF)',
    fecha DATE NOT NULL DEFAULT CURRENT_DATE,
    tipo TEXT NOT NULL DEFAULT 'general' CHECK (tipo IN ('entrenamiento', 'partido', 'general')),
    comentario TEXT NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. HABILITAR RLS (Row Level Security)
ALTER TABLE partidos_fixture ENABLE ROW LEVEL SECURITY;
ALTER TABLE partido_participaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE progreso_jugador ENABLE ROW LEVEL SECURITY;
ALTER TABLE comentarios_preparador ENABLE ROW LEVEL SECURITY;

-- Políticas de lectura para usuarios autenticados
CREATE POLICY "Lectura de fixture para todos los autenticados"
    ON partidos_fixture FOR SELECT
    TO authenticated
    USING (true);

-- Solo administradores/preparadores pueden crear/editar fixture
CREATE POLICY "Preparadores gestionan fixture"
    ON partidos_fixture FOR ALL
    TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM usuarios
            WHERE usuarios.id = auth.uid() AND usuarios.rol = 'preparador'
        )
    );

-- Jugador ve y edita su propia participación
CREATE POLICY "Jugador gestiona su participacion"
    ON partido_participaciones FOR ALL
    TO authenticated
    USING (
        jugador_id IN (SELECT id FROM jugadores WHERE usuario_id = auth.uid())
        OR EXISTS (
            SELECT 1 FROM usuarios
            WHERE usuarios.id = auth.uid() AND usuarios.rol = 'preparador'
        )
    );
