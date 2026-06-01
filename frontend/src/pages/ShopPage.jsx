import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import ProductCard from '@/components/shop/ProductCard'
import { supabase } from '@/lib/supabase'
import { Search } from 'lucide-react'

const CATEGORIES = ['all','whisky','vodka','rum','beer','wine','gin']

export default function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [loading,  setLoading]  = useState(true)
  const [search,   setSearch]   = useState('')

  const cat = searchParams.get('category') || 'all'

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      let q = supabase.from('products').select('*').eq('active', true).order('name')
      if (cat !== 'all') q = q.eq('category', cat)
      if (search) q = q.ilike('name', `%${search}%`)
      const { data } = await q
      setProducts(data || [])
      setLoading(false)
    }
    const t = setTimeout(load, search ? 300 : 0)
    return () => clearTimeout(t)
  }, [cat, search])

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-display text-2xl font-bold tracking-widest text-white mb-1">SHOP</h1>
        <div className="w-8 h-px bg-neon-pink mb-8" />

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          {/* Search */}
          <div className="relative flex-1 max-w-xs">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder="Search products..."
              className="input-dark pl-10"
            />
          </div>

          {/* Category tabs */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(c => (
              <button
                key={c}
                onClick={() => setSearchParams(c === 'all' ? {} : { category: c })}
                className={`font-mono text-[11px] tracking-widest px-3 py-1.5 rounded border transition-all ${
                  cat === c
                    ? 'border-neon-pink text-neon-pink bg-neon-pink/10'
                    : 'border-border text-muted hover:border-white hover:text-white'
                }`}
              >
                {c.toUpperCase()}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="glass-card h-72 animate-pulse" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-display text-sm text-muted tracking-widest">NO PRODUCTS FOUND</p>
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {products.map(p => <ProductCard key={p.id} product={p} />)}
          </div>
        )}
      </div>
    </div>
  )
}
