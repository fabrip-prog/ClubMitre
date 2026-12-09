-- ============================================================================
-- CLUB MITRE - MIGRACIÓN: REGISTRO PÚBLICO PENDIENTE DE APROBACIÓN
-- ============================================================================
-- Las cuentas creadas por el registro público (/registro) arrancan con
-- activo = false, por lo que no pueden iniciar sesión hasta que un preparador
-- las apruebe desde Administración. Las altas internas (/api/admin/integrantes)
-- siguen creando cuentas activas directamente con activo = true.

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
