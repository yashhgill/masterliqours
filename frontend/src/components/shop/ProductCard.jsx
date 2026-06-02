import { Link } from 'react-router-dom'
import { Plus, Zap } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import toast from 'react-hot-toast'

const accentByCategory = {
  whisky: 'from-amber-300/30 to-white/5',
  vodka: 'from-cyan-300/30 to-white/5',
  rum: 'from-pink-400/30 to-white/5',
  beer: 'from-lime-300/30 to-white/5',
  wine: 'from-fuchsia-300/30 to-white/5',
  gin: 'from-emerald-300/30 to-white/5',
  other: 'from-white/25 to-white/5',
}

export default function ProductCard({ product }) {
  const addItem = useCartStore(s => s.addItem)
  const soldOut = Number(product.stock) === 0

  const handleAdd = (event) => {
    event.preventDefault()
    event.stopPropagation()
    if (soldOut) return
    addItem(product)
    toast.success(`${product.name} added to cart`)
  }

  return (
    <Link to={`/shop/${product.id}`} className="group panel scanline block overflow-hidden transition duration-300 hover:-translate-y-1 hover:border-cyan-300/50">
      <div className={`relative aspect-[4/4.5] bg-gradient-to-br ${accentByCategory[product.category] || accentByCategory.other} grid place-items-center`}>
        {product.image_url ? (
          <img src={product.image_url} alt={product.name} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
        ) : (
          <div className="w-full px-6">
            <div className="product-bottle" />
            <div className="mx-auto -mt-16 w-[58%] max-w-[166px] border border-white bg-black px-2 py-3 text-center">
              <p className="font-display text-[10px] tracking-[.2em] text-white">MASTER</p>
              <p className="font-mono text-[9px] uppercase tracking-[.18em] text-cyan-200">{product.category}</p>
            </div>
          </div>
        )}
        {product.label && <span className="absolute left-3 top-3 bg-white px-2.5 py-1 font-mono text-[10px] font-black uppercase tracking-[.1em] text-black">{product.label}</span>}
        {product.stock <= 5 && product.stock > 0 && <span className="absolute right-3 top-3 border border-pink-300 bg-black/65 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[.1em] text-pink-200">Low</span>}
        {soldOut && <div className="absolute inset-0 grid place-items-center bg-black/72 font-display text-xs tracking-[.22em] text-white">SOLD OUT</div>}
      </div>
      <div className="p-4 sm:p-5">
        <div className="mb-2 flex items-center justify-between gap-3">
          <p className="font-mono text-[10px] uppercase tracking-[.18em] text-white/45">{product.category}</p>
          <Zap className="h-3.5 w-3.5 text-cyan-200 opacity-60" />
        </div>
        <h3 className="min-h-[42px] text-[15px] font-semibold leading-snug text-white">{product.name}</h3>
        <p className="mt-1 font-mono text-[11px] text-white/45">{product.volume || 'Bottle'}</p>
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="font-display text-lg font-black text-white">RM {Number(product.price).toFixed(2)}</span>
          <button onClick={handleAdd} disabled={soldOut} className="h-10 w-10 grid place-items-center border border-white bg-white text-black transition hover:shadow-[0_0_22px_rgba(0,245,255,.45)] disabled:opacity-40" aria-label={`Add ${product.name} to cart`}>
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>
    </Link>
  )
}
