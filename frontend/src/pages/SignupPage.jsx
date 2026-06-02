import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import api from '@/lib/api'
import { useAuthStore } from '@/lib/store'
import toast from 'react-hot-toast'
import { Mail } from 'lucide-react'

export default function SignupPage() {
  const [form, setForm] = useState({ name: '', email: '', password: '', referralCode: '' })
  const [loading, setLoading] = useState(false)
  const { signInWithGoogle, previewAs } = useAuthStore()
  const navigate = useNavigate()

  const handleGoogle = async () => {
    if (!isSupabaseConfigured) {
      previewAs('customer')
      navigate('/shop')
      return
    }
    const { error } = await signInWithGoogle('customer')
    if (error) toast.error(error.message)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (!isSupabaseConfigured) {
        previewAs('customer')
        toast.success('Preview customer account created')
        navigate('/shop')
        return
      }
      const { data, error } = await supabase.auth.signUp({
        email: form.email,
        password: form.password,
        options: { data: { full_name: form.name, referral_code: form.referralCode.trim().toUpperCase() || null } },
      })
      if (error) throw error
      await api.post('/auth/register', {
        userId: data.user.id,
        name: form.name,
        email: form.email,
        referralCode: form.referralCode.trim().toUpperCase() || null,
      })
      toast.success('Account created. Check your email if confirmation is enabled.')
      navigate('/shop')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="page-shell grid lg:grid-cols-[1.05fr_.95fr] min-h-screen">
      <section className="flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md">
          <Link to="/" className="block mb-8 font-display text-sm tracking-[.2em] font-black text-center">MASTER<span className="neon-cyan">LIQUORS</span></Link>
          <div className="panel p-6 sm:p-8">
            <h1 className="font-display text-3xl font-black uppercase">Create account</h1>
            <p className="mt-2 text-sm text-white/55">Customers can use Google or email. Referral codes connect them to a staff agent.</p>
            <button onClick={handleGoogle} className="mt-6 btn-primary w-full"><Mail className="h-4 w-4" /> Continue with Google</button>
            <div className="my-6 flex items-center gap-3 text-white/35 font-mono text-[11px] uppercase tracking-[.14em]"><span className="h-px flex-1 bg-white/12" />or email<span className="h-px flex-1 bg-white/12" /></div>
            <form onSubmit={handleSubmit} className="grid gap-4">
              <input className="input-dark" value={form.name} onChange={e => setForm(prev => ({ ...prev, name: e.target.value }))} placeholder="Full name" required />
              <input className="input-dark" type="email" value={form.email} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))} placeholder="you@email.com" required={isSupabaseConfigured} />
              <input className="input-dark" type="password" minLength={8} value={form.password} onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))} placeholder="Password, min 8 characters" required={isSupabaseConfigured} />
              <input className="input-dark font-mono uppercase" value={form.referralCode} onChange={e => setForm(prev => ({ ...prev, referralCode: e.target.value }))} placeholder="Referral code, e.g. ML-A1" maxLength={10} />
              <button disabled={loading} className="btn-ghost w-full disabled:opacity-50">{loading ? 'Creating...' : isSupabaseConfigured ? 'Create account' : 'Preview account'}</button>
            </form>
            <p className="mt-6 text-center text-sm text-white/50">Already in? <Link to="/login" className="text-white underline underline-offset-4">Sign in</Link></p>
          </div>
        </div>
      </section>
      <section className="hidden lg:flex grid-noise border-l border-white/12 p-12 items-end">
        <div>
          <h2 className="font-display text-7xl font-black uppercase leading-[.86]">Rewards<br /><span className="neon-word">and routing</span></h2>
          <p className="mt-6 max-w-lg text-white/65">No referral? The backend assigns the least-loaded available staff, using AI when configured and deterministic fallback when it is not.</p>
        </div>
      </section>
    </div>
  )
}
