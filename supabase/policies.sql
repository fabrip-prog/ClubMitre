-- ============================================================================
-- CLUB MITRE - POLÍTICAS DE SEGURIDAD (ROW LEVEL SECURITY - RLS)
-- ============================================================================

-- Habilitar RLS en todas las tablas
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE jugadores ENABLE ROW LEVEL SECURITY;
ALTER TABLE ejercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE rutinas ENABLE ROW LEVEL SECURITY;
ALTER TABLE rutina_ejercicios ENABLE ROW LEVEL SECURITY;
ALTER TABLE asignaciones ENABLE ROW LEVEL SECURITY;
ALTER TABLE registros_entrenamiento ENABLE ROW LEVEL SECURITY;
ALTER TABLE evaluaciones_fisicas ENABLE ROW LEVEL SECURITY;
ALTER TABLE lesiones ENABLE ROW LEVEL SECURITY;
ALTER TABLE asistencias ENABLE ROW LEVEL SECURITY;
ALTER TABLE partidos ENABLE ROW LEVEL SECURITY;
ALTER TABLE autocriticas ENABLE ROW LEVEL SECURITY;
ALTER TABLE objetivos ENABLE ROW LEVEL SECURITY;
ALTER TABLE comentarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE notificaciones ENABLE ROW LEVEL SECURITY;

-- Helper function: verifica si el usuario autenticado es preparador físico
CREATE OR REPLACE FUNCTION es_preparador()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM usuarios
    WHERE id = auth.uid() AND rol = 'preparador'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Helper function: obtiene el jugador_id asociado al usuario autenticado
CREATE OR REPLACE FUNCTION mi_jugador_id()
RETURNS UUID AS $$
DECLARE
  v_jugador_id UUID;
BEGIN
  SELECT id INTO v_jugador_id FROM jugadores WHERE usuario_id = auth.uid() LIMIT 1;
  RETURN v_jugador_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 1. USUARIOS
CREATE POLICY "Lectura para autenticados" ON usuarios FOR SELECT TO authenticated USING (true);
CREATE POLICY "Edicion de propio perfil" ON usuarios FOR UPDATE TO authenticated USING (auth.uid() = id);

-- 2. CATEGORIAS
CREATE POLICY "Lectura de categorias publica/autenticada" ON categorias FOR SELECT TO authenticated USING (true);
CREATE POLICY "Gestion total de categorias para preparadores" ON categorias FOR ALL TO authenticated USING (es_preparador());

-- 3. JUGADORES
CREATE POLICY "Preparadores ven todos los jugadores" ON jugadores FOR SELECT TO authenticated USING (es_preparador());
CREATE POLICY "Jugador ve su propio perfil" ON jugadores FOR SELECT TO authenticated USING (usuario_id = auth.uid());
CREATE POLICY "Preparadores administran jugadores" ON jugadores FOR ALL TO authenticated USING (es_preparador());
CREATE POLICY "Jugador actualiza datos permitidos de su perfil" ON jugadores FOR UPDATE TO authenticated USING (usuario_id = auth.uid());

-- 4. EJERCICIOS Y RUTINAS
CREATE POLICY "Lectura de biblioteca de ejercicios" ON ejercicios FOR SELECT TO authenticated USING (true);
CREATE POLICY "Preparadores administran ejercicios" ON ejercicios FOR ALL TO authenticated USING (es_preparador());

CREATE POLICY "Lectura de rutinas" ON rutinas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Preparadores administran rutinas" ON rutinas FOR ALL TO authenticated USING (es_preparador());

CREATE POLICY "Lectura de rutina_ejercicios" ON rutina_ejercicios FOR SELECT TO authenticated USING (true);
CREATE POLICY "Preparadores administran rutina_ejercicios" ON rutina_ejercicios FOR ALL TO authenticated USING (es_preparador());

-- 5. ASIGNACIONES
CREATE POLICY "Preparadores ven y gestionan asignaciones" ON asignaciones FOR ALL TO authenticated USING (es_preparador());
CREATE POLICY "Jugadores ven sus asignaciones" ON asignaciones FOR SELECT TO authenticated USING (
    jugador_id = mi_jugador_id() OR categoria_id = (SELECT categoria_id FROM jugadores WHERE id = mi_jugador_id())
);

-- 6. REGISTROS DE ENTRENAMIENTO (PROGRESO)
CREATE POLICY "Preparadores ven registros" ON registros_entrenamiento FOR SELECT TO authenticated USING (es_preparador());
CREATE POLICY "Jugadores gestionan sus propios registros" ON registros_entrenamiento FOR ALL TO authenticated USING (jugador_id = mi_jugador_id());

-- 7. EVALUACIONES FÍSICAS
CREATE POLICY "Preparadores administran evaluaciones" ON evaluaciones_fisicas FOR ALL TO authenticated USING (es_preparador());
CREATE POLICY "Jugadores ven sus evaluaciones" ON evaluaciones_fisicas FOR SELECT TO authenticated USING (jugador_id = mi_jugador_id());

-- 8. LESIONES Y ASISTENCIAS
CREATE POLICY "Preparadores administran lesiones" ON lesiones FOR ALL TO authenticated USING (es_preparador());
CREATE POLICY "Jugadores ven sus lesiones" ON lesiones FOR SELECT TO authenticated USING (jugador_id = mi_jugador_id());

CREATE POLICY "Preparadores gestionan asistencia" ON asistencias FOR ALL TO authenticated USING (es_preparador());
CREATE POLICY "Jugadores ven su asistencia" ON asistencias FOR SELECT TO authenticated USING (jugador_id = mi_jugador_id());

-- 9. PARTIDOS Y AUTOCRÍTICAS
CREATE POLICY "Preparadores administran partidos" ON partidos FOR ALL TO authenticated USING (es_preparador());
CREATE POLICY "Jugadores gestionan sus partidos" ON partidos FOR ALL TO authenticated USING (jugador_id = mi_jugador_id());

CREATE POLICY "Preparadores leen autocriticas" ON autocriticas FOR SELECT TO authenticated USING (es_preparador());
CREATE POLICY "Jugadores gestionan sus autocriticas" ON autocriticas FOR ALL TO authenticated USING (jugador_id = mi_jugador_id());

-- 10. OBJETIVOS Y COMENTARIOS
CREATE POLICY "Preparadores y jugadores leen objetivos" ON objetivos FOR SELECT TO authenticated USING (es_preparador() OR jugador_id = mi_jugador_id());
CREATE POLICY "Jugadores y preparadores crean y editan objetivos" ON objetivos FOR ALL TO authenticated USING (es_preparador() OR jugador_id = mi_jugador_id());

CREATE POLICY "Lectura de comentarios correspondientes" ON comentarios FOR SELECT TO authenticated USING (es_preparador() OR jugador_id = mi_jugador_id());
CREATE POLICY "Creacion de comentarios por autor" ON comentarios FOR INSERT TO authenticated WITH CHECK (auth.uid() = autor_id);

-- 11. NOTIFICACIONES
CREATE POLICY "Cada usuario gestiona sus notificaciones" ON notificaciones FOR ALL TO authenticated USING (usuario_id = auth.uid());
