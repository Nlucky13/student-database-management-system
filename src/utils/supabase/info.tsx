/* Configuration file for Supabase credentials */

// Extract project ID from Supabase URL
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
export const projectId = supabaseUrl.replace('https://', '').split('.')[0];
export const publicAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';