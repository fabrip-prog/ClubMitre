import { createClient } from '@supabase/supabase-js';

// Si no hay URL configurada la app corre en "modo demo": todo se guarda en localStorage
// y existe el login sin contraseña con las cuentas de prueba. Con Supabase configurado,
// ese atajo desaparece (ver AuthContext).
export const supabaseConfigurado = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://placeholder-project.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'placeholder-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
  },
});
