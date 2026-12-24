import 'server-only'

import { createClient } from '@supabase/supabase-js'

// Client do Supabase com service role key. Usado APENAS no servidor (server actions).
// Nunca expõe essa key no browser; persistSession desativado pois não gerenciamos sessão de usuário aqui.
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
  {
    auth: { persistSession: false },
  }
)
