import { createClient } from "@supabase/supabase-js"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY

// Create a mock client for development when env vars are missing
const createMockClient = () => ({
  auth: {
    signUp: () => Promise.resolve({ data: null, error: new Error("Supabase not configured") }),
    signInWithPassword: () => Promise.resolve({ data: null, error: new Error("Supabase not configured") }),
    signOut: () => Promise.resolve({ error: null }),
    getUser: () => Promise.resolve({ data: { user: null }, error: new Error("Supabase not configured") }),
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
  },
  from: () => ({
    select: () => ({
      order: () => ({
        data: null,
        error: new Error("Supabase not configured - using mock data"),
      }),
      eq: () => ({
        single: () => ({
          data: null,
          error: new Error("Supabase not configured - using mock data"),
        }),
      }),
    }),
    insert: () => ({
      data: null,
      error: new Error("Supabase not configured - using mock data"),
    }),
  }),
})

// Enhanced Supabase client with auth configuration
export const supabase = supabaseUrl && supabaseAnonKey 
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
        flowType: 'pkce'
      }
    })
  : (createMockClient() as any)

// Server-side Supabase client (for API routes)
export const createServerSupabaseClient = (authToken?: string) => {
  if (!supabaseUrl || !supabaseAnonKey) {
    return createMockClient() as any
  }

  return createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
    global: {
      headers: authToken ? { Authorization: `Bearer ${authToken}` } : {}
    }
  })
}

export const isSupabaseConfigured = !!(supabaseUrl && supabaseAnonKey)

// Helper to get user from server-side
export async function getServerUser(authToken: string) {
  if (!isSupabaseConfigured) {
    return { user: null, error: new Error("Supabase not configured") }
  }

  const serverClient = createServerSupabaseClient(authToken)
  return await serverClient.auth.getUser(authToken)
}
