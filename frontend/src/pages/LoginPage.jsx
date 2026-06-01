import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { fetchProfile } = useAuthStore()
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: form.email,
        password: form.password,
      })
      if (error) throw error

      await fetchProfile(data.user.id)

      const { profile } = useAuthStore.getState()
      toast.success(`Welcome back!`)

      if (['admin','superadmin'].includes(profile?.role)) navigate('/admin')
      else if (profile?.role === 'staff') navigate('/staff')
      else navigate('/shop')
    } catch (err) {
      toast.error(err.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black bg-grid flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center gap-2 justify-center mb-10">
          <Zap className="w-4 h-4 text-neon-pink" />
          <span className="font-display text-xs font-bold tracking-widest text-white">
            MASTER<span className="text-neon-pink">LIQUORS</span>
          </span>
        </Link>

        <div className="glass-card p-8">
          <h1 className="font-display text-lg font-bold tracking-widest text-white mb-1">SIGN IN</h1>
          <p className="font-body text-xs text-muted mb-8">Welcome back</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="font-mono text-[11px] text-muted tracking-widest block mb-2">EMAIL</label>
              <input
                type="email"
                value={form.email}
                onChange={set('email')}
                placeholder="you@email.com"
                className="input-dark"
                required
              />
            </div>

            <div>
              <label className="font-mono text-[11px] text-muted tracking-widest block mb-2">PASSWORD</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="••••••••"
                  className="input-dark pr-12"
                  required
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                  onClick={() => setShowPw(!showPw)}
                  aria-label="Toggle password"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-neon-solid-pink font-display text-xs tracking-widest py-4 mt-2 disabled:opacity-50"
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <p className="font-body text-xs text-muted text-center mt-6">
            No account?{' '}
            <Link to="/signup" className="text-neon-pink hover:text-white transition-colors">Create one</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
