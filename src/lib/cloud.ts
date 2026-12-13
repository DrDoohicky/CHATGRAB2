import { createClient } from '@supabase/supabase-js';
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
// Cloud accounts are outside this browser-local release candidate until tenant and asset boundaries are independently verified.
const enabled = import.meta.env.VITE_ENABLE_EXPERIMENTAL_CLOUD_ACCOUNTS === 'true';
export const cloud = enabled && url && key ? createClient(url, key, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true } }) : null;
export type Profile = { display_name: string; companion_name: string };
