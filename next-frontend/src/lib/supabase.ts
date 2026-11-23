import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || 'https://iildadurpjfqojssqlqo.supabase.co';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || 'sb_publishable_CXaQdrliSQ-SV7h2yL0aRg_d6VhXHw-';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || 'sb_secret_diwEsbYGPCcigyZYd9-iRw_Fq5wmE5a';

// Client for public operations (read-only or authenticated)
export const supabase = createClient(supabaseUrl, supabaseAnonKey);

// Server/Admin client (bypasses RLS for secure backend sync, products & orders management)
export const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
  },
});
