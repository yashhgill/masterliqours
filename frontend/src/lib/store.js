import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { supabase, isSupabaseConfigured } from './supabase'

const demoProfiles = {
  customer: {
    id: 'demo-customer',
    full_name: 'Customer Preview',
    email: 'customer@masterliquors.my',
    role: 'customer',
    points: 1240,
    tier: 'silver',
  },
  staff: {
    id: 'demo-staff',
    full_name: 'Staff Preview',
    email: 'staff@masterliquors.my',
    role: 'staff',
    points: 0,
    tier: 'silver',
    staff: { referral_code: 'ML-A1', stock_zone: 'North KL', active_order_count: 12 },
  },
  admin: {
    id: 'demo-admin',
    full_name: 'Admin Preview',
    email: 'admin@masterliquors.my',
    role: 'admin',
    points: 0,
    tier: 'silver',
  },
  superadmin: {
    id: 'demo-superadmin',
    full_name: 'Superadmin Preview',
    email: 'superadmin@masterliquors.my',
    role: 'superadmin',
    points: 0,
    tier: 'silver',
  },
}

export const useAuthStore = create((set, get) => ({
  user: null,
  profile: null,
  loading: true,
  ready: false,
  demoMode: !isSupabaseConfigured,

  init: async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession()
      if (session?.user) {
        set({ user: session.user })
        await get().fetchProfile(session.user.id)
      } else if (get().demoMode) {
        const savedRole = localStorage.getItem('ml-demo-role')
        if (savedRole && demoProfiles[savedRole]) {
          set({ user: { id: demoProfiles[savedRole].id, email: demoProfiles[savedRole].email }, profile: demoProfiles[savedRole] })
        }
      }

      supabase.auth.onAuthStateChange(async (_event, session) => {
        set({ user: session?.user ?? null })
        if (session?.user) await get().fetchProfile(session.user.id)
        else set({ profile: null })
      })
    } finally {
      set({ loading: false, ready: true })
    }
  },

  fetchProfile: async (userId) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*, staff(*)')
      .eq('id', userId)
      .single()

    if (!error && data) set({ profile: data })
    return data
  },

  signInWithGoogle: async (roleHint = 'customer') => {
    localStorage.setItem('ml-intended-role', roleHint)
    const redirectTo = new URL('/auth/callback', window.location.origin).toString()
    return supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo,
        queryParams: { prompt: 'select_account' },
      },
    })
  },

  previewAs: (role = 'customer') => {
    const profile = demoProfiles[role] || demoProfiles.customer
    localStorage.setItem('ml-demo-role', profile.role)
    set({ user: { id: profile.id, email: profile.email }, profile })
  },

  signOut: async () => {
    localStorage.removeItem('ml-demo-role')
    await supabase.auth.signOut()
    set({ user: null, profile: null })
  },
}))

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, qty = 1) => {
        const items = get().items
        const existing = items.find(i => i.id === product.id)
        if (existing) {
          set({ items: items.map(i => i.id === product.id ? { ...i, qty: i.qty + qty } : i) })
        } else {
          set({ items: [...items, { ...product, qty }] })
        }
      },
      removeItem: (id) => set({ items: get().items.filter(i => i.id !== id) }),
      updateQty: (id, qty) => {
        if (qty <= 0) { get().removeItem(id); return }
        set({ items: get().items.map(i => i.id === id ? { ...i, qty } : i) })
      },
      clearCart: () => set({ items: [] }),
      get total() {
        return get().items.reduce((sum, i) => sum + Number(i.price) * i.qty, 0)
      },
      get count() {
        return get().items.reduce((sum, i) => sum + i.qty, 0)
      },
    }),
    { name: 'ml-cart' }
  )
)

export const getTier = (points) => {
  if (points >= 5000) return 'platinum'
  if (points >= 2000) return 'gold'
  return 'silver'
}

export const getShippingDiscount = (points) => {
  if (points >= 5000) return 100
  if (points >= 2000) return 50
  return 0
}

export const getProductDiscount = (points) => points >= 5000 ? 0.03 : 0
