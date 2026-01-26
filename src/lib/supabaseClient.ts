import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    // Warn only, don't crash, so the app can run (auth will fail gracefully or show setup needed)
    console.warn('Missing Supabase Environment Variables: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY');
}

export const supabase = createClient(
    supabaseUrl || '',
    supabaseAnonKey || ''
);
