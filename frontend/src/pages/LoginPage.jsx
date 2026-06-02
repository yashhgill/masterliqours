import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { useAuthStore } from '@/lib/store'
import toast from 'react-hot-toast'
import { Eye, EyeOff, Mail } from 'lucide-react'

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '', role: 'customer' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const { fetchProfile, signInWithGoogle, previewAs } = useAuthStore()
  const navigate = useNavigate()
  const location = useLocation()

  const destinationFor = (role) => role === 'staff' ? '/staff' : ['admin', 'superadmin'].includes(role) ? '/admin' : (location.state?.from || '/shop')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (!isSupabaseConfigured) {
        previewAs(form.role)
        toast.success(`Previewing as ${form.role}`)
        navigate(destinationFor(form.role))
        return
      }
      const { data, error } = await supabase.auth.signInWithPassword({ email: form.email, password: form.password })
      if (error) throw error
      const profile = await fetchProfile(data.user.id)
      toast.success('Welcome back')
      navigate(destinationFor(profile?.role))
    } catch (err) {
      toast.error(err.message || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogle = async () => {
    if (!isSupabaseConfigured) {
      previewAs(form.role)
      toast.success(`Previewing as ${form.role}`)
      navigate(destinationFor(form.role))
      return
    }
    const { error } = await signInWithGoogle(form.role)
    if (error) toast.error(error.message)
  }

  return (
    <div className="page-shell grid lg:grid-cols-[.95fr_1.05fr] min-h-screen">
      <section className="hidden lg:flex grid-noise border-r border-white/12 p-12 items-end">
        <div>
          <Link to="/" className="font-display text-sm tracking-[.2em] font-black">MASTER<span className="neon-cyan">LIQUORS</span></Link>
          <h1 className="mt-10 font-display text-7xl font-black uppercase leading-[.86]">Role based<br /><span className="neon-word">sign in</span></h1>
          <p className="mt-6 max-w-lg text-white/65">Customers shop and earn. Staff confirm payments. Admins control stock, orders, team access, and newsletters.</p>
        </div>
      </section>
      <section className="flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md">
          <Link to="/" className="lg:hidden block mb-8 font-display text-sm tracking-[.2em] font-black text-center">MASTER<span className="neon-cyan">LIQUORS</span></Link>
          <div className="panel p-6 sm:p-8">
            <h1 className="font-display text-3xl font-black uppercase">Sign in</h1>
            <p className="mt-2 text-sm text-white/55">Use Google or email. Admin and staff roles are determined from your profile role.</p>

            <div className="grid grid-cols-3 gap-2 mt-6">
              {['customer', 'staff', 'admin'].map(role => (
                <button key={role} type="button" onClick={() => setForm(prev => ({ ...prev, role }))} className={`min-h-10 border font-mono text-[10px] uppercase tracking-[.1em] ${form.role === role ? 'bg-white text-black border-white' : 'border-white/16 text-white/55'}`}>{role}</button>
              ))}
            </div>

            <button onClick={handleGoogle} className="mt-5 btn-primary w-full"><Mail className="h-4 w-4" /> Continue with Google</button>

            <div className="my-6 flex items-center gap-3 text-white/35 font-mono text-[11px] uppercase tracking-[.14em]"><span className="h-px flex-1 bg-white/12" />or email<span className="h-px flex-1 bg-white/12" /></div>

            <form onSubmit={handleSubmit} className="grid gap-4">
              <input className="input-dark" type="email" value={form.email} onChange={e => setForm(prev => ({ ...prev, email: e.target.value }))} placeholder="you@email.com" required={isSupabaseConfigured} />
              <div className="relative">
                <input className="input-dark pr-12" type={showPw ? 'text' : 'password'} value={form.password} onChange={e => setForm(prev => ({ ...prev, password: e.target.value }))} placeholder="Password" required={isSupabaseConfigured} />
                <button type="button" onClick={() => setShowPw(!showPw)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45" aria-label="Toggle password">{showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
              </div>
              <button disabled={loading} className="btn-ghost w-full disabled:opacity-50">{loading ? 'Signing in...' : isSupabaseConfigured ? 'Sign in' : 'Preview role'}</button>
            </form>

            {!isSupabaseConfigured && <p className="mt-4 text-xs text-cyan-100/75">Preview mode is active because Supabase is not fully configured.</p>}
            <p className="mt-6 text-center text-sm text-white/50">No account? <Link to="/signup" className="text-white underline underline-offset-4">Create one</Link></p>
          </div>
        </div>
      </section>
    </div>
  )
}
