import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { ShoppingCart, User, Menu, X, Zap } from 'lucide-react'
import { useAuthStore, useCartStore, getTier } from '@/lib/store'
import toast from 'react-hot-toast'

export default function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, profile, signOut } = useAuthStore()
  const cartCount = useCartStore(s => s.items.reduce((n, i) => n + i.qty, 0))
  const navigate  = useNavigate()
  const location  = useLocation()

  const tier = profile?.points ? getTier(profile.points) : 'silver'
  const tierColor = { silver: 'text-muted', gold: 'text-neon-yellow', platinum: 'text-neon-cyan' }[tier]

  const handleSignOut = async () => {
    await signOut()
    toast.success('Signed out')
    navigate('/')
  }

  const navLinks = [
    { to: '/shop',    label: 'Shop' },
    { to: '/orders',  label: 'Orders', auth: true },
    { to: '/account', label: 'Account', auth: true },
  ]

  const adminLink = profile?.role === 'staff'
    ? { to: '/staff', label: 'Staff Portal' }
    : ['admin','superadmin'].includes(profile?.role)
    ? { to: '/admin', label: 'Admin' }
    : null

  return (
    <nav className="sticky top-0 z-50 bg-black/90 backdrop-blur border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <Zap className="w-5 h-5 text-neon-pink group-hover:text-neon-cyan transition-colors" />
            <span className="font-display text-sm font-bold tracking-widest text-white group-hover:text-neon-pink transition-colors">
              MASTER<span className="text-neon-pink">LIQUORS</span>
            </span>
          </Link>

          {/* Desktop links */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map(link => {
              if (link.auth && !user) return null
              const active = location.pathname.startsWith(link.to)
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`font-body text-sm tracking-wide transition-colors ${
                    active ? 'text-neon-pink' : 'text-muted hover:text-white'
                  }`}
                >
                  {link.label}
                </Link>
              )
            })}
            {adminLink && (
              <Link
                to={adminLink.to}
                className="font-body text-sm tracking-wide text-neon-cyan hover:text-white transition-colors"
              >
                {adminLink.label}
              </Link>
            )}
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-4">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 text-muted hover:text-white transition-colors">
              <ShoppingCart className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-neon-pink text-black text-[10px] font-bold flex items-center justify-center">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {/* Auth */}
            {user ? (
              <div className="hidden md:flex items-center gap-3">
                <span className={`font-mono text-xs ${tierColor}`}>
                  {profile?.points ?? 0} pts
                </span>
                <button
                  onClick={handleSignOut}
                  className="font-body text-sm text-muted hover:text-neon-pink transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-3">
                <Link to="/login"  className="font-body text-sm text-muted hover:text-white transition-colors">Login</Link>
                <Link to="/signup" className="btn-neon-solid-pink text-xs py-2 px-4">Sign up</Link>
              </div>
            )}

            {/* Mobile hamburger */}
            <button
              className="md:hidden p-2 text-muted hover:text-white"
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden border-t border-border bg-darkgray animate-slide-up">
          <div className="px-4 py-4 flex flex-col gap-4">
            {navLinks.map(link => {
              if (link.auth && !user) return null
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className="text-sm text-muted hover:text-white transition-colors"
                  onClick={() => setMenuOpen(false)}
                >
                  {link.label}
                </Link>
              )
            })}
            {adminLink && (
              <Link
                to={adminLink.to}
                className="text-sm text-neon-cyan"
                onClick={() => setMenuOpen(false)}
              >
                {adminLink.label}
              </Link>
            )}
            {user ? (
              <button onClick={handleSignOut} className="text-left text-sm text-muted hover:text-neon-pink">
                Sign out
              </button>
            ) : (
              <>
                <Link to="/login"  onClick={() => setMenuOpen(false)} className="text-sm text-muted">Login</Link>
                <Link to="/signup" onClick={() => setMenuOpen(false)} className="btn-neon-solid-pink text-center text-xs py-2">Sign up</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
