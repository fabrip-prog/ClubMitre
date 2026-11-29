'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Button from '@/components/ui/Button';
import toast from 'react-hot-toast';
import { FiMail, FiLock, FiUser } from 'react-icons/fi';
import Link from 'next/link';

export default function RegistroPage() {
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rol, setRol] = useState('jugador');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();

  const handleRegister = async (e) => {
    e.preventDefault();
    if (!nombre || !email || !password) {
      toast.error('Completá todos los campos requeridos');
      return;
    }

    setLoading(true);
    const { data, error } = await signUp(email, password, rol, nombre);
    setLoading(false);

    if (error) {
      toast.error('Error al registrar usuario: ' + error.message);
    } else {
      toast.success('¡Registro exitoso! Iniciá sesión con tus datos.');
      router.push('/login');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950">
      <div className="w-full max-w-md bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl backdrop-blur-xl">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="w-14 h-14 rounded-2xl bg-blue-600 flex items-center justify-center text-white text-2xl font-black mb-2 shadow-lg shadow-blue-600/30">
            M
          </div>
          <h1 className="text-xl font-black text-slate-900 dark:text-white">Crear Nueva Cuenta</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400">Club Atlético Mitre — Gestión Física</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-3.5">
          <Input
            label="Nombre y Apellido"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            placeholder="Ej: Facundo Juárez"
            icon={<FiUser />}
            required
          />

          <Input
            label="Correo Electrónico"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="usuario@clubmitre.com"
            icon={<FiMail />}
            required
          />

          <Input
            label="Contraseña"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Mínimo 6 caracteres"
            icon={<FiLock />}
            required
          />

          <Select
            label="Tipo de Usuario (Rol)"
            value={rol}
            onChange={(e) => setRol(e.target.value)}
            options={[
              { value: 'jugador', label: '🏃 Jugador de Fútbol' },
              { value: 'preparador', label: '⚽ Preparador Físico / Cuerpo Técnico' },
            ]}
          />

          <Button type="submit" loading={loading} className="w-full mt-4" size="lg">
            Registrarse
          </Button>
        </form>

        <div className="mt-6 text-center text-xs text-slate-500 dark:text-slate-400">
          ¿Ya tenés cuenta?{' '}
          <Link href="/login" className="text-blue-600 dark:text-blue-400 font-bold hover:underline">
            Iniciá sesión acá
          </Link>
        </div>
      </div>
    </div>
  );
}
