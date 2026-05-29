import { createClient } from '@supabase/supabase-js';

// TODO: Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in web/.env
// These must match the Supabase project used by the native app.
const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const url = SUPABASE_URL ?? 'https://placeholder.supabase.co';
const key = SUPABASE_ANON_KEY ?? 'placeholder-key';

export const supabase = createClient(url, key, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
  },
});

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
