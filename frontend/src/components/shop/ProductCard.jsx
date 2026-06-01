import { Link } from 'react-router-dom'
import { ShoppingCart, Plus } from 'lucide-react'
import { useCartStore } from '@/lib/store'
import toast from 'react-hot-toast'

export default function ProductCard({ product }) {
  const addItem = useCartStore(s => s.addItem)

  const handleAdd = (e) => {
    e.preventDefault()
    addItem(product)
    toast.success(`${product.name} added to cart`)
  }

  return (
    <Link
      to={`/shop/${product.id}`}
      className="glass-card group flex flex-col overflow-hidden hover:border-neon-pink/40 transition-all duration-300 hover:-translate-y-1"
    >
      {/* Image */}
      <div className="relative aspect-square bg-surface overflow-hidden">
        {product.image_url ? (
          <img
            src={product.image_url}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-4xl">🍶</div>
        )}

        {/* Stock badge */}
        {product.stock <= 5 && product.stock > 0 && (
          <span className="absolute top-2 left-2 font-mono text-[10px] px-2 py-0.5 bg-neon-orange/20 border border-neon-orange text-neon-orange rounded">
            LOW STOCK
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
            <span className="font-display text-xs text-muted tracking-widest">SOLD OUT</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        <p className="font-mono text-[10px] text-muted tracking-widest">{product.category?.toUpperCase()}</p>
        <h3 className="font-body text-sm font-medium text-white leading-tight line-clamp-2">{product.name}</h3>
        {product.volume && (
          <p className="font-mono text-[10px] text-muted">{product.volume}</p>
        )}

        <div className="flex items-center justify-between mt-auto pt-2">
          <span className="font-display text-base font-bold text-neon-pink">
            RM {Number(product.price).toFixed(2)}
          </span>
          <button
            onClick={handleAdd}
            disabled={product.stock === 0}
            className="p-2 rounded border border-border text-muted hover:border-neon-pink hover:text-neon-pink transition-all disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label={`Add ${product.name} to cart`}
          >
            <Plus className="w-4 h-4" />
          </button>
        </div>
      </div>
    </Link>
  )
}
