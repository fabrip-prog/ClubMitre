// ============================================================================
// POST /api/admin/integrantes — alta de integrantes (solo preparadores)
// ============================================================================
// Crear cuentas en Supabase Auth exige la service_role key, que saltea RLS.
// Por eso vive SOLO acá, del lado del servidor, en SUPABASE_SERVICE_ROLE_KEY
// (nunca en una variable NEXT_PUBLIC_*). Antes de tocar nada se valida el token
// de quien llama y que su fila en `usuarios` sea preparador y esté activa.

import { randomInt } from 'crypto';
import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { normalizarIntegrante, validarIntegrante } from '@/lib/integrantes';

export const dynamic = 'force-dynamic';

function responder(body, status = 200) {
  // La respuesta puede llevar la contraseña temporal: que no quede en ninguna caché.
  return NextResponse.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
}

// Sin caracteres ambiguos (0/O, 1/l/I) para que se pueda dictar o copiar a mano.
const ALFABETO = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
function generarPasswordTemporal(largo = 14) {
  let password = '';
  for (let i = 0; i < largo; i++) password += ALFABETO[randomInt(ALFABETO.length)];
  return password;
}

export async function POST(request) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return responder({ error: 'El alta de integrantes no está configurada en el servidor.' }, 500);
  }

  // 1. Autenticación: token de la sesión de quien llama
  const header = request.headers.get('authorization') || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : '';
  if (!token) return responder({ error: 'Falta el token de sesión.' }, 401);

  const admin = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  // getUser(token) valida el JWT contra Supabase Auth (firma y vencimiento).
  const { data: authData, error: authError } = await admin.auth.getUser(token);
  if (authError || !authData?.user) return responder({ error: 'Sesión inválida o vencida.' }, 401);

  // 2. Autorización: tiene que ser preparador activo según la tabla usuarios
  const { data: llamador, error: errorLlamador } = await admin
    .from('usuarios')
    .select('rol, activo')
    .eq('id', authData.user.id)
    .maybeSingle();
  if (errorLlamador) return responder({ error: 'No se pudo verificar tu rol.' }, 500);
  if (!llamador || llamador.rol !== 'preparador' || llamador.activo === false) {
    return responder({ error: 'Solo un preparador puede dar de alta integrantes.' }, 403);
  }

  // 3. Validación de datos (mismas reglas que el formulario)
  let crudo;
  try {
    crudo = await request.json();
  } catch (e) {
    return responder({ error: 'El cuerpo de la solicitud no es JSON válido.' }, 400);
  }
  const datos = normalizarIntegrante(crudo);
  const errorValidacion = validarIntegrante(datos);
  if (errorValidacion) return responder({ error: errorValidacion }, 400);

  const nombreCompleto = `${datos.nombre} ${datos.apellido}`;
  const passwordTemporal = generarPasswordTemporal();

  // Lo creado se va anotando para poder deshacerlo si algo falla a mitad de camino.
  let usuarioId = null;
  let fichaCreadaId = null;
  let fichaVinculadaId = null;

  const deshacer = async () => {
    // El orden importa: primero lo que depende de la cuenta, al final la cuenta.
    // supabase-js no lanza excepciones: cada paso devuelve { error } y se junta acá.
    const errores = [];
    if (fichaCreadaId) {
      // borra también sus filas de jugador_divisiones (ON DELETE CASCADE)
      const { error } = await admin.from('jugadores').delete().eq('id', fichaCreadaId);
      if (error) errores.push(`ficha ${fichaCreadaId}: ${error.message}`);
    }
    if (fichaVinculadaId) {
      const { error } = await admin.from('jugadores').update({ usuario_id: null }).eq('id', fichaVinculadaId);
      if (error) errores.push(`vínculo ${fichaVinculadaId}: ${error.message}`);
    }
    if (usuarioId) {
      // borra también la fila de usuarios (ON DELETE CASCADE)
      const { error } = await admin.auth.admin.deleteUser(usuarioId);
      if (error) errores.push(`cuenta ${usuarioId}: ${error.message}`);
    }
    if (errores.length) {
      // Que quede en el log del servidor para limpiarlo a mano.
      console.error('Alta de integrante: no se pudo deshacer por completo', errores);
    }
  };

  try {
    // 4. Cuenta en Auth, ya confirmada. El trigger handle_new_user crea la fila
    //    en `usuarios` como jugador; el rol real se setea en el paso siguiente.
    const { data: creado, error: errorAlta } = await admin.auth.admin.createUser({
      email: datos.email,
      password: passwordTemporal,
      email_confirm: true,
      user_metadata: { nombre_completo: nombreCompleto },
    });
    if (errorAlta) {
      const yaExiste = /already|registered|exists/i.test(errorAlta.message || '');
      return responder(
        { error: yaExiste ? 'Ya existe una cuenta con ese email.' : `No se pudo crear la cuenta: ${errorAlta.message}` },
        yaExiste ? 409 : 500
      );
    }
    usuarioId = creado.user.id;

    // 5. Rol elegido (upsert por si el trigger todavía no está instalado)
    const { error: errorPerfil } = await admin
      .from('usuarios')
      .upsert({ id: usuarioId, email: datos.email, nombre_completo: nombreCompleto, rol: datos.rol, activo: true });
    if (errorPerfil) throw new Error(`No se pudo guardar el perfil: ${errorPerfil.message}`);

    // 6. Ficha de jugador: vincular una existente o crear una nueva con sus divisiones
    if (datos.rol === 'jugador') {
      if (datos.jugador_id) {
        const { data: vinculada, error: errorVinculo } = await admin
          .from('jugadores')
          .update({ usuario_id: usuarioId })
          .eq('id', datos.jugador_id)
          .is('usuario_id', null)
          .select('id');
        if (errorVinculo) throw new Error(`No se pudo vincular la ficha: ${errorVinculo.message}`);
        if (!vinculada?.length) throw new Error('La ficha elegida no existe o ya está vinculada a otra cuenta.');
        fichaVinculadaId = datos.jugador_id;
      } else {
        const { data: ficha, error: errorFicha } = await admin
          .from('jugadores')
          .insert({
            usuario_id: usuarioId,
            nombre: datos.nombre,
            apellido: datos.apellido,
            posicion: datos.posicion,
            numero_camiseta: datos.numero_camiseta,
          })
          .select('id')
          .single();
        if (errorFicha) throw new Error(`No se pudo crear la ficha: ${errorFicha.message}`);
        fichaCreadaId = ficha.id;

        const { error: errorDivisiones } = await admin.from('jugador_divisiones').insert(
          datos.divisiones.map((d) => ({
            jugador_id: ficha.id,
            division_id: d.division_id,
            es_principal: d.es_principal,
          }))
        );
        if (errorDivisiones) throw new Error(`No se pudieron asignar las divisiones: ${errorDivisiones.message}`);
      }
    }

    return responder(
      {
        usuario: { id: usuarioId, email: datos.email, nombre_completo: nombreCompleto, rol: datos.rol, activo: true },
        password_temporal: passwordTemporal,
      },
      201
    );
  } catch (err) {
    try {
      await deshacer();
    } catch (errorDeshacer) {
      console.error('Alta de integrante: falló el rollback', { usuarioId, errorDeshacer });
    }
    return responder({ error: err.message || 'No se pudo crear el integrante.' }, 500);
  }
}
