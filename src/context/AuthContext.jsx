'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

const AuthContext = createContext({
  user: null,
  profile: null,
  loading: true,
  signIn: async () => {},
  signUp: async () => {},
  signOut: async () => {},
  setMockSession: () => {},
});

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar si hay sesión local simulada o en localStorage
    const storedMock = localStorage.getItem('mitre_mock_user');
    if (storedMock) {
      try {
        const parsed = JSON.parse(storedMock);
        setUser({ id: parsed.id, email: parsed.email });
        setProfile(parsed);
        setLoading(false);
        return;
      } catch (e) {
        localStorage.removeItem('mitre_mock_user');
      }
    }

    // Inicializar listener de Supabase auth si está configurado
    const checkSupabaseAuth = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          const { data: userProfile } = await supabase
            .from('usuarios')
            .select('*')
            .eq('id', session.user.id)
            .single();
          setProfile(userProfile || { rol: 'preparador', nombre_completo: session.user.email });
        }
      } catch (err) {
        console.warn('Supabase no conectado aún o en modo demo:', err.message);
      } finally {
        setLoading(false);
      }
    };

    checkSupabaseAuth();

    const { data: authListener } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        setUser(session.user);
        const { data: userProfile } = await supabase
          .from('usuarios')
          .select('*')
          .eq('id', session.user.id)
          .single();
        setProfile(userProfile || { rol: 'preparador', nombre_completo: session.user.email });
      } else if (!localStorage.getItem('mitre_mock_user')) {
        setUser(null);
        setProfile(null);
      }
    });

    return () => {
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  const setMockSession = (mockData) => {
    localStorage.setItem('mitre_mock_user', JSON.stringify(mockData));
    setUser({ id: mockData.id, email: mockData.email });
    setProfile(mockData);
  };

  const signIn = async (email, password) => {
    // Soporte directo para credenciales demo sin necesidad de conexión inmediata a Supabase
    if (email === 'preparador@clubmitre.com') {
      const mock = {
        id: '11111111-1111-1111-1111-111111111111',
        email,
        nombre_completo: 'Prof. Carlos Martínez (PF)',
        rol: 'preparador',
      };
      setMockSession(mock);
      return { data: { user: mock }, error: null };
    }

    if (email === 'jugador@clubmitre.com') {
      const mock = {
        id: '22222222-2222-2222-2222-222222222222',
        email,
        nombre_completo: 'Facundo Juárez',
        rol: 'jugador',
        posicion: 'Extremo',
        numero: 7,
      };
      setMockSession(mock);
      return { data: { user: mock }, error: null };
    }

    // Intento con Supabase
    try {
      const res = await supabase.auth.signInWithPassword({ email, password });
      return res;
    } catch (err) {
      return { data: null, error: err };
    }
  };

  const signUp = async (email, password, rol = 'jugador', nombre = '') => {
    try {
      const res = await supabase.auth.signUp({
        email,
        password,
        options: { data: { rol, nombre_completo: nombre } },
      });
      return res;
    } catch (err) {
      return { data: null, error: err };
    }
  };

  const signOut = async () => {
    localStorage.removeItem('mitre_mock_user');
    setUser(null);
    setProfile(null);
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // Ignorar si no había sesión remota
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signIn, signUp, signOut, setMockSession }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
