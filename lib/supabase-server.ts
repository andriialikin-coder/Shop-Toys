import { createClient } from '@supabase/supabase-js';

// Server-side клієнт: використовується тільки в Server Components / Route Handlers
// Не передається в браузер
export const supabaseServer = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
  {
    auth: {
      persistSession: false,
    },
  }
);
