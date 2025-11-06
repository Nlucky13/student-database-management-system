import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';
import type { Database } from '../../types/supabase';

// Create a singleton Supabase client for the frontend
let supabaseClient: ReturnType<typeof createClient<Database>> | null = null;

export function getSupabaseClient() {
  if (!supabaseClient) {
    const supabaseUrl = `https://${projectId}.supabase.co`;
    supabaseClient = createClient<Database>(supabaseUrl, publicAnonKey);
  }
  return supabaseClient;
}
