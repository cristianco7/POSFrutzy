import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Shared by every device: orders, flavors and reading the menu. Never signed in.
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
})

// Holds the administrator session. It is separate so that signing in never
// changes the permissions used to take orders on that device.
export const adminClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: { storageKey: 'frutzy-admin', detectSessionInUrl: false },
})
