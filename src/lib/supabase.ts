import { createClient } from '@supabase/supabase-js';

const env = typeof import.meta !== 'undefined' ? (import.meta as any).env || {} : {};
const supabaseUrl = env.VITE_SUPABASE_URL || 'https://kupzlqjlfakraatmwebc.supabase.co';
const supabaseAnonKey =
  env.VITE_SUPABASE_ANON_KEY ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Imt1cHpscWpsZmFrcmFhdG13ZWJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5NTY4NDMsImV4cCI6MjEwMTUzMjg0M30.KkhMyYrQspnS0i34ueNye4UrfzyhjuywFBL5GlqTYcI';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});

