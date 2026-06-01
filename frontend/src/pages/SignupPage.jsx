import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { Zap, Eye, EyeOff } from 'lucide-react'

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: '' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const set = (k) => (e) => setForm(prev => ({ ...prev, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password || !form.name) {
      toast.error('Please fill in all required fields')
      return
    }
    setLoading(true)

    try {
      // 1. Create Supabase auth user
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.name } },
      })
      if (error) throw error

      // 2. Call backend to set up profile + handle referral
      await api.post('/auth/register', {
        userId:       data.user.id,
        name:         form.name,
        email:        form.email,
        referralCode: form.referralCode.trim().toUpperCase() || null,
      })

      toast.success('Account created! Check your email to verify.')
      navigate('/shop')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-black bg-grid flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 justify-center mb-10">
          <Zap className="w-4 h-4 text-neon-pink" />
          <span className="font-display text-xs font-bold tracking-widest text-white">
            MASTER<span className="text-neon-pink">LIQUORS</span>
          </span>
        </Link>

        <div className="glass-card p-8">
          <h1 className="font-display text-lg font-bold tracking-widest text-white mb-1">CREATE ACCOUNT</h1>
          <p className="font-body text-xs text-muted mb-8">Join the rewards program</p>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <div>
              <label className="font-mono text-[11px] text-muted tracking-widest block mb-2">FULL NAME *</label>
              <input
                type="text"
                value={form.name}
                onChange={set('name')}
                placeholder="Your name"
                className="input-dark"
                required
              />
            </div>

            <div>
              <label className="font-mono text-[11px] text-muted tracking-widest block mb-2">EMAIL *</label>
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
              <label className="font-mono text-[11px] text-muted tracking-widest block mb-2">PASSWORD *</label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={form.password}
                  onChange={set('password')}
                  placeholder="Min. 8 characters"
                  className="input-dark pr-12"
                  minLength={8}
                  required
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                  onClick={() => setShowPw(!showPw)}
                  aria-label="Toggle password visibility"
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div>
              <label className="font-mono text-[11px] text-muted tracking-widest block mb-2">
                REFERRAL CODE <span className="text-[10px] normal-case font-body">(optional — from your agent)</span>
              </label>
              <input
                type="text"
                value={form.referralCode}
                onChange={set('referralCode')}
                placeholder="e.g. ML-A1"
                className="input-dark font-mono tracking-widest"
                maxLength={10}
              />
              <p className="font-body text-[11px] text-muted mt-1.5">
                If you have one, enter it to connect with your agent. Otherwise leave blank.
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-neon-solid-pink font-display text-xs tracking-widest py-4 mt-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Creating account...' : 'Create account'}
            </button>
          </form>

          <p className="font-body text-xs text-muted text-center mt-6">
            Already have an account?{' '}
            <Link to="/login" className="text-neon-pink hover:text-white transition-colors">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}
