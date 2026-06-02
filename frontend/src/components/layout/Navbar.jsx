import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, Menu, X, LogOut, LayoutDashboard, UserRound } from 'lucide-react'
import { useAuthStore, useCartStore, getTier } from '@/lib/store'
import toast from 'react-hot-toast'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const { user, profile, signOut } = useAuthStore()
  const cartCount = useCartStore(s => s.items.reduce((n, i) => n + i.qty, 0))
  const navigate = useNavigate()
  const location = useLocation()
  const tier = getTier(profile?.points ?? 0)

  const adminPath = profile?.role === 'staff' ? '/staff' : ['admin', 'superadmin'].includes(profile?.role) ? '/admin' : null
  const links = [
    ['/', 'Home'],
    ['/shop', 'Shop'],
    ['/orders', 'Orders', true],
    ['/account', 'Account', true],
  ]

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/12 bg-black/88 backdrop-blur-xl">
      <div className="max-page h-[72px] flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-3 min-w-fit">
          <span className="h-9 w-9 grid place-items-center border border-white bg-white text-black font-display text-sm font-black">ML</span>
          <span className="font-display text-sm sm:text-base font-black tracking-[.18em]">
            MASTER<span className="neon-cyan">LIQUORS</span>
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {links.map(([to, label, auth]) => {
            if (auth && !user) return null
            const active = to === '/' ? location.pathname === '/' : location.pathname.startsWith(to)
            return <Link key={to} to={to} className={`font-mono text-[12px] uppercase tracking-[.16em] ${active ? 'text-white' : 'text-white/55 hover:text-white'}`}>{label}</Link>
          })}
          {adminPath && (
            <Link to={adminPath} className="font-mono text-[12px] uppercase tracking-[.16em] neon-cyan">Control</Link>
          )}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          {user && <span className="hidden md:inline-flex font-mono text-[11px] uppercase text-white/55">{tier} / {profile?.points ?? 0} pts</span>}
          <Link to="/cart" className="relative h-11 w-11 grid place-items-center border border-white/15 text-white/75 hover:text-white hover:border-white/40">
            <ShoppingCart className="h-5 w-5" />
            {cartCount > 0 && <span className="absolute -right-1 -top-1 h-5 min-w-5 px-1 grid place-items-center bg-white text-black font-mono text-[10px] font-black">{cartCount}</span>}
          </Link>
          {user ? (
            <>
              {adminPath && <Link to={adminPath} className="hidden sm:grid h-11 w-11 place-items-center border border-cyan-300/40 text-cyan-200"><LayoutDashboard className="h-4 w-4" /></Link>}
              <button onClick={handleSignOut} className="hidden sm:grid h-11 w-11 place-items-center border border-white/15 text-white/65 hover:text-white" aria-label="Sign out"><LogOut className="h-4 w-4" /></button>
            </>
          ) : (
            <Link to="/login" className="hidden sm:inline-flex btn-ghost"><UserRound className="h-4 w-4" /> Sign in</Link>
          )}
          <button onClick={() => setOpen(!open)} className="lg:hidden h-11 w-11 grid place-items-center border border-white/15" aria-label="Toggle menu">
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>
      {open && (
        <div className="lg:hidden border-t border-white/12 bg-black">
          <div className="max-page py-5 grid gap-3">
            {links.map(([to, label, auth]) => (!auth || user) && <Link key={to} onClick={() => setOpen(false)} to={to} className="font-mono text-sm uppercase tracking-[.14em] text-white/75">{label}</Link>)}
            {adminPath && <Link onClick={() => setOpen(false)} to={adminPath} className="font-mono text-sm uppercase tracking-[.14em] neon-cyan">Control</Link>}
            {user ? <button onClick={handleSignOut} className="text-left font-mono text-sm uppercase tracking-[.14em] text-white/75">Sign out</button> : <Link to="/login" className="font-mono text-sm uppercase tracking-[.14em] text-white">Sign in</Link>}
          </div>
        </div>
      )}
    </header>
  )
}
