import { Link } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import { Zap, Star, Truck, Shield } from 'lucide-react'

const CATEGORIES = [
  { label: 'Whisky',     color: 'neon-yellow', icon: '🥃', slug: 'whisky' },
  { label: 'Vodka',      color: 'neon-cyan',   icon: '🍸', slug: 'vodka' },
  { label: 'Rum',        color: 'neon-pink',   icon: '🍹', slug: 'rum' },
  { label: 'Beer',       color: 'neon-green',  icon: '🍺', slug: 'beer' },
  { label: 'Wine',       color: 'neon-purple', icon: '🍷', slug: 'wine' },
  { label: 'Gin',        color: 'neon-orange', icon: '🌿', slug: 'gin' },
]

const PERKS = [
  { icon: <Truck className="w-6 h-6" />,   title: 'Fast delivery',  desc: 'Same-day within KL' },
  { icon: <Star  className="w-6 h-6" />,   title: 'Earn points',    desc: '1 point per RM spent' },
  { icon: <Shield className="w-6 h-6" />,  title: 'Verified stock', desc: 'Authentic guaranteed' },
  { icon: <Zap   className="w-6 h-6" />,   title: 'Instant quotes', desc: 'WhatsApp confirmation' },
]

export default function HomePage() {
  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      {/* Hero */}
      <section className="relative overflow-hidden bg-grid min-h-[90vh] flex flex-col items-center justify-center text-center px-4">
        {/* Ambient glows */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-neon-pink opacity-5 blur-3xl pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-neon-cyan opacity-5 blur-3xl pointer-events-none" />

        <p className="font-mono text-neon-pink text-xs tracking-[0.3em] uppercase mb-6 animate-fade-in">
          Malaysia's premier liquor delivery
        </p>

        <h1 className="font-display font-black text-5xl md:text-7xl lg:text-8xl text-white leading-none mb-6 animate-slide-up">
          MASTER<br />
          <span className="text-neon-pink" style={{textShadow: '0 0 40px rgba(255,45,120,0.6)'}}>
            LIQUORS
          </span>
        </h1>

        <p className="font-body text-muted text-lg md:text-xl max-w-md mb-10 animate-fade-in">
          Order premium spirits online. Earn points. Get rewarded.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 animate-slide-up">
          <Link to="/shop" className="btn-neon-solid-pink text-sm px-8 py-4 font-display tracking-widest">
            Shop Now
          </Link>
          <Link to="/signup" className="btn-neon-cyan text-sm px-8 py-4 font-display tracking-widest">
            Join & Earn
          </Link>
        </div>

        {/* Scroll hint */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 opacity-40">
          <div className="w-px h-8 bg-gradient-to-b from-transparent to-neon-pink" />
          <p className="font-mono text-[10px] text-neon-pink tracking-widest">SCROLL</p>
        </div>
      </section>

      {/* Category grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="font-display text-xl font-bold tracking-widest text-white mb-2">Shop by category</h2>
        <div className="w-12 h-px bg-neon-pink mb-10" />

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {CATEGORIES.map(cat => (
            <Link
              key={cat.slug}
              to={`/shop?category=${cat.slug}`}
              className="glass-card p-6 flex flex-col items-center gap-3 group hover:border-neon-pink transition-all duration-300 hover:-translate-y-1"
            >
              <span className="text-3xl">{cat.icon}</span>
              <span className={`font-display text-xs font-medium tracking-widest text-${cat.color} group-hover:opacity-80 transition-opacity`}>
                {cat.label.toUpperCase()}
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Perks */}
      <section className="border-t border-border py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {PERKS.map((perk, i) => (
              <div key={i} className="flex flex-col items-center text-center gap-3">
                <div className="text-neon-pink">{perk.icon}</div>
                <p className="font-display text-xs tracking-widest text-white">{perk.title.toUpperCase()}</p>
                <p className="font-body text-xs text-muted">{perk.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Points / Loyalty teaser */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="glass-card p-8 md:p-12 flex flex-col md:flex-row items-center gap-8">
          <div className="flex-1">
            <p className="font-mono text-neon-cyan text-xs tracking-widest mb-3">LOYALTY REWARDS</p>
            <h2 className="font-display text-2xl md:text-3xl font-bold text-white mb-4">
              Earn points.<br />Unlock perks.
            </h2>
            <p className="font-body text-muted mb-6">
              Every ringgit you spend earns points. Hit Gold for RM50 off shipping. Reach Platinum for 3% off everything.
            </p>
            <Link to="/signup" className="btn-neon-cyan text-xs">
              Create account →
            </Link>
          </div>
          <div className="flex gap-6">
            {[
              { tier: 'Silver',   pts: '0',    badge: 'badge-silver',   color: 'text-muted' },
              { tier: 'Gold',     pts: '2,000', badge: 'badge-gold',     color: 'text-neon-yellow' },
              { tier: 'Platinum', pts: '5,000', badge: 'badge-platinum', color: 'text-neon-cyan' },
            ].map(t => (
              <div key={t.tier} className="glass-card p-5 flex flex-col items-center gap-2 min-w-[90px]">
                <span className={`font-display text-xs font-bold ${t.color}`}>{t.tier.toUpperCase()}</span>
                <span className="font-mono text-[10px] text-muted">{t.pts} pts</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <span className="font-display text-xs tracking-widest text-muted">MASTER<span className="text-neon-pink">LIQUORS</span> © 2026</span>
          <div className="flex gap-6">
            <Link to="/shop" className="font-body text-xs text-muted hover:text-white transition-colors">Shop</Link>
            <Link to="/signup" className="font-body text-xs text-muted hover:text-white transition-colors">Join</Link>
          </div>
          <p className="font-mono text-[10px] text-muted">masterliquors.my</p>
        </div>
      </footer>
    </div>
  )
}
