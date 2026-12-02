'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { FiMail, FiLock } from 'react-icons/fi';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, authError, modoDemo } = useAuth();
  const router = useRouter();

  const handleLogin = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error('Completá tu correo y contraseña');
      return;
    }

    setLoading(true);
    const { data, error } = await signIn(email, password);
    setLoading(false);

    if (error) {
      toast.error('Error al iniciar sesión: ' + (error.message || 'Credenciales inválidas'));
    } else {
      toast.success('¡Bienvenido al Club!');
      router.push('/');
    }
  };

  // Solo en modo demo: el login demo ignora la contraseña, se completa para pasar la validación del form.
  const setDemoRole = (role) => {
    setEmail(`${role}@clubmitre.com`);
    setPassword('password123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-red-950">
      <div className="w-full max-w-md bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        {/* Brand con Escudo Oficial */}
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-24 h-24 flex items-center justify-center mb-3">
            <img
              src="/escudo.webp"
              alt="Club Atlético Mitre de San Pedro"
              className="w-24 h-24 object-contain drop-shadow-xl"
            />
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            CLUB ATLÉTICO MITRE
          </h1>
          <p className="text-xs font-bold text-red-600 dark:text-red-400 uppercase tracking-widest mt-1">
            San Pedro
          </p>
        </div>

        {authError && (
          <div className="mb-4 p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 text-xs font-semibold text-amber-800 dark:text-amber-300 text-center">
            {authError}
          </div>
        )}

        {/* Demo Fast Access: no existe con Supabase configurado */}
        {modoDemo && (
          <div className="mb-6 p-3 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50">
            <p className="text-[11px] font-bold text-red-800 dark:text-red-300 text-center uppercase tracking-wider mb-2">
              Accesos Rápidos Demo
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setDemoRole('preparador')}
                className="py-1.5 px-3 rounded-xl text-xs font-bold bg-red-600 text-white hover:bg-red-700 transition-colors shadow-sm"
              >
                ⚽ Como Preparador
              </button>
              <button
                type="button"
                onClick={() => setDemoRole('jugador')}
                className="py-1.5 px-3 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-300 dark:hover:bg-slate-700 transition-colors"
              >
                🏃 Como Jugador
              </button>
            </div>
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleLogin} className="space-y-4">
          <Input
            label="Correo Electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="ejemplo@clubmitre.com"
            icon={<FiMail />}
            required
          />

          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            icon={<FiLock />}
            required
          />

          <Button
            type="submit"
            className="w-full py-3 text-base shadow-lg shadow-red-600/30"
            loading={loading}
          >
            Iniciar Sesión
          </Button>
        </form>
      </div>
    </div>
  );
}
