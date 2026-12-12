import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://quztapmqxtuwzeqcctem.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_dOJ_HqA5j1-_btkSmkq0ig_A7ivyEFZ';
const supabaseServiceRole = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();

export const hasServiceRoleKey = Boolean(supabaseServiceRole);

// Cliente público para lectura
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Cliente administrador para API Routes en Next.js (bypass RLS y subida a Storage)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceRole || supabaseAnonKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});

