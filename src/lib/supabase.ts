import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { getLocalDatabaseConfig } from '../services/db-config';

let supabaseInstance: SupabaseClient | null = null;

export function getSupabase(): SupabaseClient {
  if (supabaseInstance) return supabaseInstance;

  const config = getLocalDatabaseConfig();
  if (config.provider === 'supabase' && config.supabaseUrl && config.supabaseAnonKey) {
    supabaseInstance = createClient(config.supabaseUrl, config.supabaseAnonKey, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false
      }
    });
    return supabaseInstance;
  }
  
  throw new Error('Supabase is not configured. Please go to Database Manager and enter your Supabase URL and Anon Key.');
}

export function getSupabaseSafe(): SupabaseClient | null {
  try {
    return getSupabase();
  } catch {
    return null;
  }
}

export function resetSupabaseClient() {
  supabaseInstance = null;
}
