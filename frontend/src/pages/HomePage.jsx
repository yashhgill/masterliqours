import { Link } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import ProductCard from '@/components/shop/ProductCard'
import { demoProducts } from '@/lib/demoData'
import { ArrowRight, BadgeCheck, Clock3, MessageCircle, Sparkles, Truck } from 'lucide-react'

const categories = ['whisky', 'vodka', 'rum', 'beer', 'wine', 'gin']
const proof = [
  ['Same-day KL', 'Agent-led delivery'],
  ['Google login', 'Customer, staff, admin'],
  ['AI assignment', 'Referral or smart routing'],
  ['Rewards', 'Gold and Platinum perks'],
]

export default function HomePage() {
  return (
    <div className="page-shell">
      <Navbar />
      <main>
        <section className="grid-noise min-h-[calc(100vh-72px)] flex items-center border-b border-white/12">
          <div className="max-page py-12 lg:py-16 grid lg:grid-cols-[1.04fr_.96fr] gap-10 lg:gap-14 items-center">
            <div>
              <h1 className="mobile-hero-title font-display text-6xl sm:text-7xl lg:text-8xl xl:text-[9rem] leading-[.82] font-black tracking-[.03em]">
                MASTER<br /><span className="neon-word">LIQUORS</span>
              </h1>
              <p className="mt-7 max-w-xl text-base sm:text-xl mobile-hero-copy text-white/72 break-words">
                Premium bottles, party bundles, and late-night delivery coordinated by real agents with AI-backed routing.
              </p>
              <div className="mt-9 flex flex-col sm:flex-row gap-3">
                <Link to="/shop" className="btn-primary">Shop bottles <ArrowRight className="h-4 w-4" /></Link>
                <Link to="/signup" className="btn-ghost">Join rewards</Link>
              </div>
            </div>

            <div className="mobile-hero-preview relative min-w-0">
              <div className="panel scanline p-4 sm:p-6">
                <div className="ink-panel p-4 sm:p-6 overflow-hidden">
                  <div className="flex items-center justify-between border-b border-black pb-4">
                    <div>
                      <p className="font-mono text-[11px] uppercase tracking-[.18em] text-black/55">Tonight's signal</p>
                      <p className="font-display text-2xl font-black">Bottle Drop</p>
                    </div>
                    <Sparkles className="h-8 w-8" />
                  </div>
                  <div className="grid grid-cols-2 gap-3 pt-5">
                    {demoProducts.slice(0, 4).map((product) => (
                      <div key={product.id} className="min-w-0 border border-black bg-black text-white p-3">
                        <div className="aspect-square grid place-items-center bg-white/10 mb-3"><div className="product-bottle !max-w-[74px]" /></div>
                        <p className="font-mono text-[9px] uppercase tracking-[.16em] text-cyan-200">{product.category}</p>
                        <p className="mt-1 text-xs font-bold leading-tight min-h-8">{product.name}</p>
                        <p className="mt-2 font-display text-sm">RM {product.price}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="max-page py-8 border-b border-white/12 grid grid-cols-2 lg:grid-cols-4 gap-px bg-white/12">
          {proof.map(([value, label]) => (
            <div key={value} className="bg-black px-4 py-6">
              <p className="font-display text-lg font-black text-white">{value}</p>
              <p className="font-mono text-[11px] uppercase tracking-[.14em] text-white/45 mt-1">{label}</p>
            </div>
          ))}
        </section>

        <section className="max-page py-14 lg:py-20">
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-8">
            <div>
              <h2 className="font-display text-3xl md:text-5xl font-black uppercase">Shop by signal</h2>
              <p className="mt-3 text-white/58 max-w-xl">Fast category lanes inspired by liquor-store browsing, tuned for Master Liquors delivery.</p>
            </div>
            <Link to="/shop" className="btn-ghost self-start md:self-auto">View all</Link>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-px bg-white/14">
            {categories.map((cat) => (
              <Link key={cat} to={`/shop?category=${cat}`} className="group bg-black p-5 sm:p-6 min-h-36 flex flex-col justify-between hover:bg-white hover:text-black transition">
                <span className="font-mono text-[11px] uppercase tracking-[.16em] text-white/45 group-hover:text-black/55">Category</span>
                <span className="font-display text-lg font-black uppercase">{cat}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="border-y border-white/12 bg-white text-black">
          <div className="max-page py-12 lg:py-16 grid md:grid-cols-3 gap-px bg-black">
            {[
              [Clock3, 'Order online', 'Customers browse, earn rewards, and place delivery orders.'],
              [MessageCircle, 'Pay by agent', 'Assigned staff confirms stock and sends WhatsApp QR payment details.'],
              [BadgeCheck, 'Admin control', 'Admins manage products, staff, pending pool, newsletters, and order status.'],
            ].map(([Icon, title, copy]) => (
              <div key={title} className="bg-white p-6 lg:p-8 min-h-56">
                <Icon className="h-7 w-7 mb-8" />
                <h3 className="font-display text-xl font-black uppercase">{title}</h3>
                <p className="mt-3 text-black/62">{copy}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="max-page py-14 lg:py-20">
          <div className="mb-8 flex items-center justify-between gap-4">
            <h2 className="font-display text-3xl md:text-5xl font-black uppercase">Featured drops</h2>
            <Truck className="hidden sm:block h-8 w-8 neon-cyan" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {demoProducts.slice(0, 4).map(product => <ProductCard key={product.id} product={product} />)}
          </div>
        </section>
      </main>
    </div>
  )
}
