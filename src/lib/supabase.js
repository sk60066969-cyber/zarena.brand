import { createClient } from '@supabase/supabase-js';
import { SUPABASE_URL, SUPABASE_ANON_KEY, IS_LIVE } from './config';

/**
 * The Supabase client, or null when the project has not been configured yet.
 * Only the anon (publishable) key belongs here — it is safe in the browser
 * because every table is guarded by Row Level Security. The service_role key
 * must never appear in this project.
 */
export const supabase = IS_LIVE
  ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
    })
  : null;

export function requireLive() {
  if (!supabase) {
    throw new Error(
      'Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file, then restart the dev server.'
    );
  }
  return supabase;
}
