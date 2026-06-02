import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnon = import.meta.env.VITE_SUPABASE_ANON_KEY

export const isSupabaseConfigured = Boolean(
  supabaseUrl &&
  supabaseAnon &&
  supabaseUrl.startsWith('https://') &&
  !supabaseUrl.includes('your-project')
)

const createOfflineAuth = () => ({
  async getSession() {
    return { data: { session: null }, error: null }
  },
  onAuthStateChange() {
    return { data: { subscription: { unsubscribe() {} } } }
  },
  async signInWithPassword() {
    return { data: null, error: new Error('Supabase is not configured for password sign in.') }
  },
  async signUp() {
    return { data: null, error: new Error('Supabase is not configured for account creation.') }
  },
  async signInWithOAuth() {
    return { data: null, error: new Error('Supabase is not configured for Google sign in.') }
  },
  async signOut() {
    return { error: null }
  },
})

const createOfflineQuery = () => {
  const query = {
    select: () => query,
    eq: () => query,
    ilike: () => query,
    order: () => query,
    limit: () => query,
    single: async () => ({ data: null, error: new Error('Supabase is not configured.') }),
    insert: async () => ({ data: null, error: new Error('Supabase is not configured.') }),
    update: () => query,
    then: (resolve) => resolve({ data: [], error: null }),
  }
  return query
}

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnon, {
      auth: {
        autoRefreshToken: true,
        persistSession: true,
        detectSessionInUrl: true,
      },
    })
  : {
      auth: createOfflineAuth(),
      from: () => createOfflineQuery(),
      rpc: async () => ({ data: null, error: new Error('Supabase is not configured.') }),
    }
