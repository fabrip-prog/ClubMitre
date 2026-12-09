'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, supabaseConfigurado } from '@/lib/supabase';
import { buscarUsuarioDemo, registrarUsuarioDemo } from '@/lib/admin';

const MOCK_KEY = 'mitre_mock_user';
const MENSAJE_SIN_PERFIL = 'Tu cuenta no tiene un perfil habilitado en el club. Avisale al club.';
const MENSAJE_INACTIVA = 'Tu cuenta está pendiente de aprobación o desactivada. Avisale al club.';

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true,
  authError: null,
  modoDemo: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
});

// Busca la fila en `usuarios`. Sin fila o con la cuenta desactivada NO hay acceso
// a ningún panel: antes se asumía "preparador" y cualquiera que se registrara entraba como staff.
async function cargarPerfilSupabase(userId) {
  const { data, error } = await supabase.from('usuarios').select('*').eq('id', userId).maybeSingle();
  if (error || !data) return { error: MENSAJE_SIN_PERFIL };
  if (data.activo === false) return { error: MENSAJE_INACTIVA };
  return { perfil: data };
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState(null);

  const aplicarSesionDemo = useCallback((perfil) => {
    localStorage.setItem(MOCK_KEY, JSON.stringify(perfil));
    setUser({ id: perfil.id, email: perfil.email });
    setProfile(perfil);
  }, []);

  const limpiarSesion = useCallback(() => {
    localStorage.removeItem(MOCK_KEY);
    setUser(null);
    setProfile(null);
  }, []);

  useEffect(() => {
    // ---------------- Modo demo (sin Supabase) ----------------
    if (!supabaseConfigurado) {
      const guardado = localStorage.getItem(MOCK_KEY);
      if (guardado) {
        try {
          // Se relee la cuenta para que los cambios de rol o de estado hechos desde Administración apliquen.
          const actual = buscarUsuarioDemo({ id: JSON.parse(guardado).id });
          if (actual && actual.activo !== false) {
            aplicarSesionDemo(actual);
          } else {
            limpiarSesion();
            if (actual) setAuthError(MENSAJE_INACTIVA);
          }
        } catch (e) {
          limpiarSesion();
        }
      }
      setLoading(false);
      return;
    }

    // ---------------- Modo Supabase ----------------
    // Una sesión demo vieja en localStorage no vale nada con backend real.
    localStorage.removeItem(MOCK_KEY);
    let montado = true;

    const aplicarSesion = async (session) => {
      if (!session?.user) {
        if (montado) {
          setUser(null);
          setProfile(null);
        }
        return;
      }
      const { perfil, error } = await cargarPerfilSupabase(session.user.id);
      if (!montado) return;
      if (error) {
        setAuthError(error);
        setUser(null);
        setProfile(null);
        await supabase.auth.signOut();
        return;
      }
      setUser(session.user);
      setProfile(perfil);
    };

    supabase.auth
      .getSession()
      .then(({ data }) => aplicarSesion(data.session))
      .catch((err) => console.warn('No se pudo leer la sesión de Supabase:', err.message))
      .finally(() => montado && setLoading(false));

    const { data: authListener } = supabase.auth.onAuthStateChange((event, session) => {
      // supabase-js recomienda no esperar otras llamadas de Supabase dentro de este
      // callback (puede trabar el lock de sesión), por eso se difiere.
      setTimeout(() => aplicarSesion(session), 0);
    });

    return () => {
      montado = false;
      authListener?.subscription?.unsubscribe();
    };
  }, [aplicarSesionDemo, limpiarSesion]);

  const signIn = async (email, password) => {
    setAuthError(null);

    if (!supabaseConfigurado) {
      // Login demo sin contraseña: solo existe cuando no hay backend configurado.
      const cuenta = buscarUsuarioDemo({ email });
      if (!cuenta) {
        return { data: null, error: { message: 'En modo demo solo podés entrar con las cuentas de prueba o las que cree un preparador.' } };
      }
      if (cuenta.activo === false) return { data: null, error: { message: MENSAJE_INACTIVA } };
      aplicarSesionDemo(cuenta);
      return { data: { user: cuenta }, error: null };
    }

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { data: null, error };

      const { perfil, error: errorPerfil } = await cargarPerfilSupabase(data.user.id);
      if (errorPerfil) {
        await supabase.auth.signOut();
        return { data: null, error: { message: errorPerfil } };
      }
      // Se setea acá (y no solo en el listener) para que la redirección posterior ya vea la sesión.
      setUser(data.user);
      setProfile(perfil);
      return { data, error: null };
    } catch (err) {
      return { data: null, error: err };
    }
  };

  // Registro público: SIEMPRE crea un jugador. El rol no viaja desde el cliente;
  // en Supabase lo fija el trigger handle_new_user aunque alguien mande otro en los metadatos.
  const signUp = async (email, password, nombre = '') => {
    if (!supabaseConfigurado) {
      try {
        const usuario = registrarUsuarioDemo({ email, nombre });
        return { data: { user: usuario }, error: null };
      } catch (err) {
        return { data: null, error: err };
      }
    }

    try {
      const res = await supabase.auth.signUp({
        email,
        password,
        options: { data: { nombre_completo: nombre } },
      });
      if (res.data?.session) {
        await supabase.auth.signOut();
      }
      return res;
    } catch (err) {
      return { data: null, error: err };
    }
  };

  const signOut = async () => {
    limpiarSesion();
    if (supabaseConfigurado) {
      try {
        await supabase.auth.signOut();
      } catch (e) {
        // Ignorar si no había sesión remota
      }
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        authError,
        modoDemo: !supabaseConfigurado,
        signIn,
        signUp,
        signOut,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
