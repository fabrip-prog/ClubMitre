-- ============================================================================
-- CLUB MITRE - DATOS SEMILLA (SEED DATA)
-- ============================================================================

-- NOTA: Los IDs de auth.users deben existir o crearse desde el panel de Supabase Auth
-- Para propósitos de este script de prueba usamos UUIDs fijos simulados

DO $$
DECLARE
    v_prep_id UUID := '11111111-1111-1111-1111-111111111111';
    v_jug_id  UUID := '22222222-2222-2222-2222-222222222222';
    v_cat_primera UUID;
    v_cat_reserva UUID;
    v_jugador1 UUID;
    v_jugador2 UUID;
    v_jugador3 UUID;
    v_ej1 UUID;
    v_ej2 UUID;
    v_ej3 UUID;
    v_ej4 UUID;
    v_ej5 UUID;
    v_rutina1 UUID;
    v_asig1 UUID;
    v_partido1 UUID;
BEGIN
    -- 1. Categorías
    INSERT INTO categorias (nombre, descripcion)
    VALUES
        ('Primera División', 'Plantel profesional masculino de Primera'),
        ('Reserva', 'División Reserva y Proyección')
    ON CONFLICT (nombre) DO UPDATE SET descripcion = EXCLUDED.descripcion
    RETURNING id INTO v_cat_primera;

    SELECT id INTO v_cat_reserva FROM categorias WHERE nombre = 'Reserva';

    -- 2. Jugadores (Plantel del Club Atlético Mitre)
    INSERT INTO jugadores (nombre, apellido, fecha_nacimiento, posicion, pierna_habil, altura_cm, peso_kg, numero_camiseta, contacto_emergencia, datos_medicos, estado, categoria_id)
    VALUES
        ('Facundo', 'Juárez', '1998-04-12', 'Extremo', 'Derecha', 174, 71.5, 7, '+54 385 4123456 (Mamá)', 'Alergia a AINEs', 'activo', v_cat_primera)
    RETURNING id INTO v_jugador1;

    INSERT INTO jugadores (nombre, apellido, fecha_nacimiento, posicion, pierna_habil, altura_cm, peso_kg, numero_camiseta, contacto_emergencia, datos_medicos, estado, categoria_id)
    VALUES
        ('Marcos', 'Sánchez', '1995-09-20', 'Mediocampista', 'Izquierda', 178, 75.0, 8, '+54 385 4987654 (Esposa)', 'Sin antecedentes', 'activo', v_cat_primera)
    RETURNING id INTO v_jugador2;

    INSERT INTO jugadores (nombre, apellido, fecha_nacimiento, posicion, pierna_habil, altura_cm, peso_kg, numero_camiseta, contacto_emergencia, datos_medicos, estado, categoria_id)
    VALUES
        ('Gonzalo', 'Albarracín', '2001-02-15', 'Defensor Central', 'Derecha', 186, 82.0, 2, '+54 385 5223344 (Padre)', 'Operación meniscos rodilla izq 2023', 'activo', v_cat_primera)
    RETURNING id INTO v_jugador3;

    -- 3. Biblioteca de Ejercicios
    INSERT INTO ejercicios (nombre, descripcion, grupo_muscular, video_url)
    VALUES ('Sentadilla Trasera con Barra', 'Sentadilla profunda con carga axial controlando valgo de rodilla', 'Piernas', 'https://youtube.com/watch?v=mock1')
    RETURNING id INTO v_ej1;

    INSERT INTO ejercicios (nombre, descripcion, grupo_muscular, video_url)
    VALUES ('Press Banca Plano', 'Empuje horizontal pectoral con retracción escapular', 'Pectorales', 'https://youtube.com/watch?v=mock2')
    RETURNING id INTO v_ej2;

    INSERT INTO ejercicios (nombre, descripcion, grupo_muscular, video_url)
    VALUES ('Sprint 30 metros Lanzado', 'Aceleración máxima con salida en movimiento', 'Cardio / Aeróbico', 'https://youtube.com/watch?v=mock3')
    RETURNING id INTO v_ej3;

    INSERT INTO ejercicios (nombre, descripcion, grupo_muscular, video_url)
    VALUES ('Plancha Frontal con Desestabilización', 'Antiextensión lumbar con apoyo en fitball', 'Core', 'https://youtube.com/watch?v=mock4')
    RETURNING id INTO v_ej4;

    INSERT INTO ejercicios (nombre, descripcion, grupo_muscular, video_url)
    VALUES ('Nordic Hamstring Curl', 'Fuerza excéntrica de isquiotibiales para prevención de desgarros', 'Piernas', 'https://youtube.com/watch?v=mock5')
    RETURNING id INTO v_ej5;

    -- 4. Rutina y Ejercicios
    INSERT INTO rutinas (nombre, descripcion, tipo)
    VALUES ('Microciclo 4 - Potencia y Velocidad', 'Sesión MD-2 orientada a fuerza explosiva y sprints cortos', 'velocidad')
    RETURNING id INTO v_rutina1;

    INSERT INTO rutina_ejercicios (rutina_id, ejercicio_id, orden, series, repeticiones, carga_kg, descanso_seg, notas)
    VALUES
        (v_rutina1, v_ej1, 1, 4, '6-8', 95.0, 90, 'Velocidad concéntrica máxima'),
        (v_rutina1, v_ej3, 2, 5, '30m', 0, 120, 'Recuperación completa entre pasadas'),
        (v_rutina1, v_ej5, 3, 3, '5 reps', 0, 60, 'Descenso controlado en 4 segundos'),
        (v_rutina1, v_ej4, 4, 3, '40 seg', 0, 45, 'Mantener pelvis neutra');

    -- 5. Asignación a Primera División
    INSERT INTO asignaciones (rutina_id, categoria_id, fecha_inicio, fecha_fin, estado)
    VALUES (v_rutina1, v_cat_primera, CURRENT_DATE - INTERVAL '3 days', CURRENT_DATE + INTERVAL '4 days', 'activa')
    RETURNING id INTO v_asig1;

    -- 6. Evaluaciones Físicas Históricas (Evolución de Facundo Juárez)
    INSERT INTO evaluaciones_fisicas (jugador_id, fecha, salto_vertical_cm, sprint_20m_seg, sprint_30m_seg, cooper_metros, fuerza_maxima_kg, flexibilidad_cm, peso_kg, grasa_porcentaje, imc, vo2max, notas)
    VALUES
        (v_jugador1, CURRENT_DATE - INTERVAL '60 days', 41.5, 2.98, 4.05, 3100, 110.0, 14.0, 72.8, 11.2, 24.0, 54.5, 'Test de inicio de pretemporada'),
        (v_jugador1, CURRENT_DATE - INTERVAL '30 days', 43.0, 2.92, 3.98, 3220, 115.0, 15.5, 72.0, 10.5, 23.8, 56.0, 'Mesociclo de carga completa'),
        (v_jugador1, CURRENT_DATE,                     45.2, 2.85, 3.89, 3350, 120.0, 16.0, 71.5, 9.8,  23.6, 58.2, 'Test previo a inicio de torneo');

    -- Evaluaciones de Marcos Sánchez
    INSERT INTO evaluaciones_fisicas (jugador_id, fecha, salto_vertical_cm, sprint_20m_seg, sprint_30m_seg, cooper_metros, fuerza_maxima_kg, flexibilidad_cm, peso_kg, grasa_porcentaje, imc, vo2max, notas)
    VALUES
        (v_jugador2, CURRENT_DATE, 39.0, 3.05, 4.15, 3450, 105.0, 18.0, 75.0, 10.1, 23.7, 61.0, 'Excelente capacidad aeróbica');

    -- 7. Registro de Entrenamiento (Progreso del Jugador)
    INSERT INTO registros_entrenamiento (jugador_id, asignacion_id, fecha, percepcion_esfuerzo, estado_animo, calidad_sueno, dolor_molestias, notas)
    VALUES
        (v_jugador1, v_asig1, CURRENT_DATE - INTERVAL '1 day', 8, 9, 8, 'Leve sobrecarga en gemelo derecho post-sprints', 'Muy buena sensación en la sentadilla pesada');

    -- 8. Partidos y Autocrítica
    INSERT INTO partidos (jugador_id, rival, fecha, minutos_jugados, goles, asistencias, tarjetas_amarillas, tarjetas_rojas, posicion_jugada, rendimiento_percibido, notas)
    VALUES
        (v_jugador1, 'Güemes (Clásico Santiagueño)', CURRENT_DATE - INTERVAL '7 days', 84, 1, 1, 1, 0, 'Extremo Derecho', 9, 'Gol de contragolpe en el minuto 62')
    RETURNING id INTO v_partido1;

    INSERT INTO autocriticas (partido_id, jugador_id, que_hice_bien, que_debo_mejorar, decisiones_distintas, nivel_fisico, objetivo_proximo)
    VALUES
        (v_partido1, v_jugador1, 'Velocidad en las transiciones ofensivas y presión alta constante.', 'Manejo de tiempos en el segundo tiempo cuando íbamos ganando.', 'Haber buscado el pase atrás en el minuto 35 en lugar de rematar sin ángulo.', 9, 'Mantener la intensidad física los 90 minutos');

    -- 9. Objetivos Personales
    INSERT INTO objetivos (jugador_id, titulo, descripcion, fecha_limite, progreso, estado)
    VALUES
        (v_jugador1, 'Bajar tiempo en 30m a menos de 3.85s', 'Entrenamiento específico de aceleración y fuerza reactiva', CURRENT_DATE + INTERVAL '30 days', 75, 'en_progreso'),
        (v_jugador1, 'Alcanzar 10% grasa corporal', 'Plan nutricional con el departamento médico del club', CURRENT_DATE + INTERVAL '15 days', 90, 'en_progreso');

    -- 10. Comentarios / Feedback del Preparador
    INSERT INTO comentarios (jugador_id, tipo, contenido)
    VALUES
        (v_jugador1, 'progreso', 'Excelente progresión en el salto vertical (+3.7cm este mes). Cuidar la descarga de gemelo.'),
        (v_jugador1, 'partido', 'Gran despliegue táctico en el clásico. Terminaste entero físicamente.');

    -- 11. Asistencia
    INSERT INTO asistencias (jugador_id, fecha, presente, llegada_tarde, notas)
    VALUES
        (v_jugador1, CURRENT_DATE - INTERVAL '2 days', TRUE, FALSE, 'Completó sesión completa'),
        (v_jugador2, CURRENT_DATE - INTERVAL '2 days', TRUE, FALSE, 'Sesión completa'),
        (v_jugador3, CURRENT_DATE - INTERVAL '2 days', TRUE, TRUE, 'Demora justificada 10min tránsito');

    -- 12. Notificaciones de Prueba
    INSERT INTO notificaciones (usuario_id, titulo, mensaje, tipo, leida)
    VALUES
        (v_jug_id, 'Nueva Rutina Asignada', 'Se te asignó el Microciclo 4 - Potencia y Velocidad', 'rutina', FALSE),
        (v_jug_id, 'Nuevo Feedback del PF', 'El Prof. Martínez dejó una devolución en tu último test físico', 'feedback', FALSE);

END $$;
