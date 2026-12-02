-- ============================================================================
-- CLUB MITRE - MIGRACIÓN: MÚLTIPLES DIVISIONES POR JUGADOR
-- ============================================================================

-- 1. TABLA DIVISIONES (Administrable y extensible)
CREATE TABLE IF NOT EXISTS divisiones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    nombre TEXT NOT NULL UNIQUE,
    orden INTEGER NOT NULL DEFAULT 1,
    color TEXT DEFAULT 'blue',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insertar divisiones oficiales del club
INSERT INTO divisiones (nombre, orden, color) VALUES
    ('Primera', 1, 'blue'),
    ('Sub21', 2, 'indigo'),
    ('Tercera', 3, 'emerald'),
    ('Cuarta', 4, 'amber'),
    ('Quinta', 5, 'purple'),
    ('Sexta', 6, 'rose')
ON CONFLICT (nombre) DO UPDATE SET orden = EXCLUDED.orden, color = EXCLUDED.color;

-- 2. TABLA RELACIONAL JUGADOR - DIVISIONES (Muchos a Muchos)
CREATE TABLE IF NOT EXISTS jugador_divisiones (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    jugador_id UUID NOT NULL REFERENCES jugadores(id) ON DELETE CASCADE,
    division_id UUID NOT NULL REFERENCES divisiones(id) ON DELETE CASCADE,
    es_principal BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    CONSTRAINT jugador_division_unica UNIQUE (jugador_id, division_id)
);

-- 3. MIGRACIÓN DE DATOS EXISTENTES
-- Migrar la división actual de los jugadores a la nueva relación sin perder datos.
-- Las columnas jugadores.categoria / jugadores.division solo existen en bases
-- creadas con un esquema viejo (ninguna migración las crea). En una base nueva
-- este bloque no hace nada; por eso la consulta se arma dinámicamente y solo
-- con las columnas que existan.
DO $$
DECLARE
    r RECORD;
    div_id UUID;
    tiene_categoria BOOLEAN;
    tiene_division BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'jugadores' AND column_name = 'categoria'
    ) INTO tiene_categoria;
    SELECT EXISTS (
        SELECT 1 FROM information_schema.columns
        WHERE table_schema = 'public' AND table_name = 'jugadores' AND column_name = 'division'
    ) INTO tiene_division;

    IF NOT tiene_categoria AND NOT tiene_division THEN
        RAISE NOTICE 'jugadores no tiene columnas categoria/division: no hay datos viejos para migrar.';
        RETURN;
    END IF;

    FOR r IN EXECUTE format(
        'SELECT id, %s AS categoria, %s AS division FROM jugadores',
        CASE WHEN tiene_categoria THEN 'categoria::text' ELSE 'NULL::text' END,
        CASE WHEN tiene_division THEN 'division::text' ELSE 'NULL::text' END
    ) LOOP
        CONTINUE WHEN r.categoria IS NULL AND r.division IS NULL;

        -- Buscar coincidencia o asignar 'Primera' por defecto
        SELECT id INTO div_id FROM divisiones
        WHERE LOWER(nombre) = LOWER(r.division)
           OR LOWER(nombre) = LOWER(r.categoria)
           OR LOWER(r.categoria) LIKE '%' || LOWER(nombre) || '%'
        LIMIT 1;

        IF div_id IS NULL THEN
            SELECT id INTO div_id FROM divisiones WHERE nombre = 'Primera' LIMIT 1;
        END IF;

        IF div_id IS NOT NULL THEN
            INSERT INTO jugador_divisiones (jugador_id, division_id, es_principal)
            VALUES (r.id, div_id, true)
            ON CONFLICT (jugador_id, division_id) DO UPDATE SET es_principal = true;
        END IF;
    END LOOP;
END $$;

-- 4. ACTUALIZAR TABLA PARTIDOS PARA VINCULAR CON DIVISION_ID
ALTER TABLE partidos_fixture
    ADD COLUMN IF NOT EXISTS division_id UUID REFERENCES divisiones(id) ON DELETE SET NULL,
    ADD COLUMN IF NOT EXISTS estado_partido TEXT DEFAULT 'proximo' CHECK (estado_partido IN ('proximo', 'jugado', 'suspendido', 'reprogramado'));

-- 5. POLÍTICAS DE SEGURIDAD (RLS)
ALTER TABLE divisiones ENABLE ROW LEVEL SECURITY;
ALTER TABLE jugador_divisiones ENABLE ROW LEVEL SECURITY;

-- Todos los usuarios autenticados pueden consultar las divisiones
CREATE POLICY "Lectura de divisiones para todos los autenticados"
    ON divisiones FOR SELECT TO authenticated USING (true);

-- Solo administradores/preparadores pueden gestionar divisiones
CREATE POLICY "Preparadores administran divisiones"
    ON divisiones FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM usuarios WHERE usuarios.id = auth.uid() AND usuarios.rol = 'preparador'
        )
    );

-- Lectura de jugador_divisiones
CREATE POLICY "Lectura de jugador_divisiones"
    ON jugador_divisiones FOR SELECT TO authenticated USING (true);

-- Administradores gestionan jugador_divisiones
CREATE POLICY "Preparadores gestionan jugador_divisiones"
    ON jugador_divisiones FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM usuarios WHERE usuarios.id = auth.uid() AND usuarios.rol = 'preparador'
        )
    );

-- Regla de partido: un jugador solo puede interactuar con partidos de sus divisiones
CREATE POLICY "Jugador completa partidos de sus divisiones"
    ON partido_participaciones FOR ALL TO authenticated
    USING (
        EXISTS (
            SELECT 1 FROM usuarios WHERE usuarios.id = auth.uid() AND usuarios.rol = 'preparador'
        )
        OR (
            jugador_id IN (SELECT id FROM jugadores WHERE usuario_id = auth.uid())
            AND partido_id IN (
                SELECT pf.id FROM partidos_fixture pf
                JOIN jugador_divisiones jd ON jd.division_id = pf.division_id
                WHERE jd.jugador_id IN (SELECT id FROM jugadores WHERE usuario_id = auth.uid())
            )
        )
    );
