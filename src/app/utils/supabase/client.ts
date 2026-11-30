import { createClient } from '@supabase/supabase-js';
import { projectId, publicAnonKey } from './info';

const supabaseUrl = `https://${projectId}.supabase.co`;
const supabaseKey = publicAnonKey;

// Standard singleton pattern for Supabase client
// This relies on ES module caching to ensure only one instance is created
export const supabase = createClient(supabaseUrl, supabaseKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true,
    // In browser context, this defaults to localStorage which is what we want.
    // Explicitly setting storage can sometimes cause issues if window is not fully available.
  }
});

export default supabase;
