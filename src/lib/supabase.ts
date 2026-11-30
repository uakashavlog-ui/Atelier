import { createClient, SupabaseClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL?.trim();
const key = [
  import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined,
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY as string | undefined,
].map((value) => value?.trim()).find((value): value is string => Boolean(value));

const validUrl = (() => {
  if (!url || !key) return false;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.hostname === 'localhost';
  } catch {
    return false;
  }
})();

export const isSupabaseConfigured = validUrl;
export const supabase: SupabaseClient | null = isSupabaseConfigured ? createClient(url!, key!) : null;
