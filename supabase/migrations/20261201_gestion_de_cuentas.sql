-- ============================================================================
-- CLUB MITRE - MIGRACIÓN: GESTIÓN DE CUENTAS, ROLES Y DIVISIONES
-- ============================================================================
-- Dos roles: 'preparador' y 'jugador'. El preparador administra el club
-- (usuarios, roles, divisiones y altas); el jugador solo ve lo suyo.
-- Orden completo sobre una base vacía: schema.sql → policies.sql →
-- 20261126_fixture_y_simplificacion.sql → 20261127_multiples_divisiones.sql →
-- este archivo. Es re-ejecutable: usa CREATE OR REPLACE / DROP ... IF EXISTS.

-- ----------------------------------------------------------------------------
-- 1. ESTADO DE LA CUENTA (activar / desactivar)
-- ----------------------------------------------------------------------------
ALTER TABLE usuarios ADD COLUMN IF NOT EXISTS activo BOOLEAN NOT NULL DEFAULT TRUE;

-- ----------------------------------------------------------------------------
-- 2. FUNCIONES DE ROL (SECURITY DEFINER)
-- ----------------------------------------------------------------------------
-- Leen `usuarios` salteando RLS, así las políticas de la propia tabla `usuarios`
-- pueden usarlas sin recursión. search_path fijo para que no se las pueda
-- engañar con objetos de otro esquema.

-- Misma función de policies.sql (la usan casi todas sus políticas), ahora con
-- search_path fijo y sin contar cuentas desactivadas.
CREATE OR REPLACE FUNCTION public.es_preparador()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM usuarios
    WHERE id = auth.uid() AND rol = 'preparador' AND activo
  );
$$;

-- Misma función de policies.sql, ahora ignorando cuentas desactivadas.
CREATE OR REPLACE FUNCTION public.mi_jugador_id()
RETURNS UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT j.id
  FROM jugadores j
  JOIN usuarios u ON u.id = j.usuario_id
  WHERE j.usuario_id = auth.uid() AND u.activo
  LIMIT 1;
$$;

-- ----------------------------------------------------------------------------
-- 3. UNA CUENTA ↔ UNA FICHA
-- ----------------------------------------------------------------------------
-- mi_jugador_id() asume una sola ficha por cuenta. Si ya hubiera datos que lo
-- violan, no se rompe la migración: se avisa y se saltea el índice.
DO $$
BEGIN
  IF EXISTS (
    SELECT usuario_id FROM jugadores
    WHERE usuario_id IS NOT NULL
    GROUP BY usuario_id HAVING COUNT(*) > 1
  ) THEN
    RAISE NOTICE 'Hay cuentas vinculadas a más de una ficha: no se creó jugadores_usuario_unico. Corregilo y volvé a correr este bloque.';
  ELSE
    CREATE UNIQUE INDEX IF NOT EXISTS jugadores_usuario_unico
      ON jugadores (usuario_id) WHERE usuario_id IS NOT NULL;
  END IF;
END $$;

-- ----------------------------------------------------------------------------
-- 4. FILA EN `usuarios` PARA CADA CUENTA NUEVA DE AUTH
-- ----------------------------------------------------------------------------
-- El rol se fija acá y SIEMPRE es 'jugador', con activo = false (pendiente de
-- aprobación): se ignora cualquier "rol" que el cliente mande en los metadatos
-- del signUp (el registro es público). Solo un preparador lo aprueba luego, o
-- el Route Handler de alta lo crea ya activo.
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.usuarios (id, email, nombre_completo, rol, activo)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NULLIF(TRIM(NEW.raw_user_meta_data ->> 'nombre_completo'), ''), split_part(NEW.email, '@', 1)),
    'jugador',
    false
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Cuentas que ya existían en Auth sin fila en `usuarios` (antes del trigger):
-- entran como jugador. Antes la app las trataba como preparador; ahora un
-- preparador tiene que asignarles el rol correcto desde Administración.
INSERT INTO public.usuarios (id, email, nombre_completo, rol)
SELECT
  au.id,
  au.email,
  COALESCE(NULLIF(TRIM(au.raw_user_meta_data ->> 'nombre_completo'), ''), split_part(au.email, '@', 1)),
  'jugador'
FROM auth.users au
WHERE au.email IS NOT NULL
  AND NOT EXISTS (SELECT 1 FROM public.usuarios u WHERE u.id = au.id)
ON CONFLICT DO NOTHING;

-- ----------------------------------------------------------------------------
-- 5. QUIÉN PUEDE CAMBIAR QUÉ EN `usuarios`
-- ----------------------------------------------------------------------------
-- No alcanza con privilegios por columna: el preparador también usa el rol
-- `authenticated`, igual que un jugador. Por eso un trigger BEFORE UPDATE.
-- Es SECURITY INVOKER a propósito: `current_user` es el rol de quien ejecuta.
--   * 'authenticated' / 'anon' → pedido desde la app: se aplican las reglas.
--   * 'postgres' (SQL Editor) / 'service_role' (Route Handler) → contexto de
--     confianza. Así se crea el primer preparador a mano desde el SQL Editor.
CREATE OR REPLACE FUNCTION public.proteger_campos_usuario()
RETURNS TRIGGER
LANGUAGE plpgsql
SET search_path = public
AS $$
DECLARE
  v_otros_preparadores INTEGER;
BEGIN
  IF current_user IN ('authenticated', 'anon') THEN
    -- email e id reflejan auth.users: no se editan desde la app.
    IF NEW.id IS DISTINCT FROM OLD.id
       OR NEW.email IS DISTINCT FROM OLD.email
       OR NEW.created_at IS DISTINCT FROM OLD.created_at THEN
      RAISE EXCEPTION 'No se puede modificar el email ni el identificador de la cuenta desde la app.';
    END IF;

    IF NEW.rol IS DISTINCT FROM OLD.rol OR NEW.activo IS DISTINCT FROM OLD.activo THEN
      IF NOT public.es_preparador() THEN
        RAISE EXCEPTION 'Solo un preparador puede cambiar el rol o el estado de una cuenta.';
      END IF;
      IF OLD.id = auth.uid() THEN
        RAISE EXCEPTION 'No podés cambiar tu propio rol ni desactivar tu propia cuenta.';
      END IF;
    END IF;
  END IF;

  -- Para cualquier contexto (también el SQL Editor): siempre tiene que quedar
  -- un preparador activo, que es quien administra el club.
  IF OLD.rol = 'preparador' AND OLD.activo AND (NEW.rol <> 'preparador' OR NOT NEW.activo) THEN
    -- Serializa dos bajas simultáneas para que no pasen las dos.
    PERFORM pg_advisory_xact_lock(hashtext('club_mitre_preparadores'));
    SELECT COUNT(*) INTO v_otros_preparadores
    FROM usuarios
    WHERE rol = 'preparador' AND activo AND id <> OLD.id;
    IF v_otros_preparadores = 0 THEN
      RAISE EXCEPTION 'No se puede dejar el club sin ningún preparador activo.';
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS usuarios_proteger_campos ON usuarios;
CREATE TRIGGER usuarios_proteger_campos
  BEFORE UPDATE ON usuarios
  FOR EACH ROW EXECUTE FUNCTION public.proteger_campos_usuario();

-- ----------------------------------------------------------------------------
-- 6. POLÍTICAS DE `usuarios`
-- ----------------------------------------------------------------------------
-- Antes: cualquier autenticado leía a todos y editaba su fila completa (rol incluido).
DROP POLICY IF EXISTS "Lectura para autenticados" ON usuarios;
DROP POLICY IF EXISTS "Edicion de propio perfil" ON usuarios;
DROP POLICY IF EXISTS "Usuarios: ver la propia fila o preparador" ON usuarios;
DROP POLICY IF EXISTS "Usuarios: editar el propio perfil" ON usuarios;
DROP POLICY IF EXISTS "Usuarios: el preparador edita cualquier cuenta" ON usuarios;

CREATE POLICY "Usuarios: ver la propia fila o preparador"
  ON usuarios FOR SELECT TO authenticated
  USING (id = auth.uid() OR public.es_preparador());

-- Nombre y avatar. rol/activo/email los frena el trigger de arriba.
CREATE POLICY "Usuarios: editar el propio perfil"
  ON usuarios FOR UPDATE TO authenticated
  USING (id = auth.uid())
  WITH CHECK (id = auth.uid());

CREATE POLICY "Usuarios: el preparador edita cualquier cuenta"
  ON usuarios FOR UPDATE TO authenticated
  USING (public.es_preparador())
  WITH CHECK (public.es_preparador());

-- Sin políticas de INSERT/DELETE: las filas las crea el trigger de Auth y se
-- borran en cascada al borrar la cuenta.

-- ----------------------------------------------------------------------------
-- 7. JUGADORES
-- ----------------------------------------------------------------------------
-- Sus políticas de policies.sql ya usan es_preparador(): no hay que tocarlas.

-- ----------------------------------------------------------------------------
-- 8. DIVISIONES Y JUGADOR_DIVISIONES
-- ----------------------------------------------------------------------------
-- Estas políticas preguntaban rol = 'preparador' a mano (sin mirar si la cuenta
-- está activa); se recrean con es_preparador().
DROP POLICY IF EXISTS "Preparadores administran divisiones" ON divisiones;
CREATE POLICY "Preparadores administran divisiones"
  ON divisiones FOR ALL TO authenticated
  USING (public.es_preparador())
  WITH CHECK (public.es_preparador());

-- Antes cualquier autenticado (y el registro es abierto) podía listar a qué
-- división pertenece cada jugador, incluidas las inferiores. Ahora: el
-- preparador, o el jugador sus propias filas (las necesita la política de partidos).
DROP POLICY IF EXISTS "Lectura de jugador_divisiones" ON jugador_divisiones;
DROP POLICY IF EXISTS "Jugador_divisiones: preparador o el propio jugador" ON jugador_divisiones;
CREATE POLICY "Jugador_divisiones: preparador o el propio jugador"
  ON jugador_divisiones FOR SELECT TO authenticated
  USING (public.es_preparador() OR jugador_id = public.mi_jugador_id());

DROP POLICY IF EXISTS "Preparadores gestionan jugador_divisiones" ON jugador_divisiones;
CREATE POLICY "Preparadores gestionan jugador_divisiones"
  ON jugador_divisiones FOR ALL TO authenticated
  USING (public.es_preparador())
  WITH CHECK (public.es_preparador());

-- Reemplazo atómico de las divisiones de un jugador (lo usa Administración → Divisiones).
-- SECURITY INVOKER: corre con la sesión de quien llama, así que RLS sigue mandando.
CREATE OR REPLACE FUNCTION public.asignar_divisiones(
  p_jugador_id UUID,
  p_division_ids UUID[],
  p_principal_id UUID
)
RETURNS VOID
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  IF current_user IN ('authenticated', 'anon') AND NOT public.es_preparador() THEN
    RAISE EXCEPTION 'Solo un preparador puede asignar divisiones.';
  END IF;
  IF p_division_ids IS NULL OR cardinality(p_division_ids) = 0 THEN
    RAISE EXCEPTION 'El jugador tiene que pertenecer al menos a una división.';
  END IF;
  IF p_principal_id IS NULL OR NOT (p_principal_id = ANY (p_division_ids)) THEN
    RAISE EXCEPTION 'La división principal tiene que estar entre las asignadas.';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM jugadores WHERE id = p_jugador_id) THEN
    RAISE EXCEPTION 'No existe la ficha de jugador indicada.';
  END IF;

  DELETE FROM jugador_divisiones
  WHERE jugador_id = p_jugador_id
    AND NOT (division_id = ANY (p_division_ids));

  INSERT INTO jugador_divisiones (jugador_id, division_id, es_principal)
  SELECT DISTINCT p_jugador_id, d.division_id, d.division_id = p_principal_id
  FROM unnest(p_division_ids) AS d(division_id)
  ON CONFLICT (jugador_id, division_id) DO UPDATE SET es_principal = EXCLUDED.es_principal;
END;
$$;

REVOKE ALL ON FUNCTION public.asignar_divisiones(UUID, UUID[], UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.asignar_divisiones(UUID, UUID[], UUID) TO authenticated, service_role;

-- ----------------------------------------------------------------------------
-- 9. FIXTURE Y PARTICIPACIONES: mismas reglas, con es_preparador()
-- ----------------------------------------------------------------------------
DROP POLICY IF EXISTS "Preparadores gestionan fixture" ON partidos_fixture;
CREATE POLICY "Preparadores gestionan fixture"
  ON partidos_fixture FOR ALL TO authenticated
  USING (public.es_preparador())
  WITH CHECK (public.es_preparador());

DROP POLICY IF EXISTS "Jugador gestiona su participacion" ON partido_participaciones;
CREATE POLICY "Jugador gestiona su participacion"
  ON partido_participaciones FOR ALL TO authenticated
  USING (jugador_id = public.mi_jugador_id() OR public.es_preparador());

DROP POLICY IF EXISTS "Jugador completa partidos de sus divisiones" ON partido_participaciones;
CREATE POLICY "Jugador completa partidos de sus divisiones"
  ON partido_participaciones FOR ALL TO authenticated
  USING (
    public.es_preparador()
    OR (
      jugador_id = public.mi_jugador_id()
      AND partido_id IN (
        SELECT pf.id FROM partidos_fixture pf
        JOIN jugador_divisiones jd ON jd.division_id = pf.division_id
        WHERE jd.jugador_id = public.mi_jugador_id()
      )
    )
  );

-- ----------------------------------------------------------------------------
-- 10. POLÍTICAS CON USING (true) QUE QUEDAN COMO ESTÁN (decisión documentada)
-- ----------------------------------------------------------------------------
-- Con registro abierto cualquiera pasa a ser `authenticated`. Se revisaron y se
-- dejan porque son catálogos sin datos personales:
--   * categorias (policies.sql): nombres de categorías del modelo viejo.
--   * ejercicios, rutinas, rutina_ejercicios (policies.sql): biblioteca de
--     entrenamiento genérica; no dice a quién se le asigna (eso está en
--     `asignaciones`, que sí está restringida).
--   * partidos_fixture (20261126): fixture del club, información pública.
--   * divisiones (20261127): catálogo de las seis divisiones.
-- Se cerró jugador_divisiones (sección 8) porque sí expone pertenencia de jugadores.
