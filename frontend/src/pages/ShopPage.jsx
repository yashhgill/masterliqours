import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import ProductCard from '@/components/shop/ProductCard'
import { supabase, isSupabaseConfigured } from '@/lib/supabase'
import { demoProducts } from '@/lib/demoData'
import { Search, SlidersHorizontal } from 'lucide-react'

const categories = ['all', 'whisky', 'vodka', 'rum', 'beer', 'wine', 'gin', 'other']

export default function ShopPage() {
  const [params, setParams] = useSearchParams()
  const [products, setProducts] = useState(demoProducts)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [search, setSearch] = useState('')
  const [sort, setSort] = useState('featured')
  const cat = params.get('category') || 'all'

  useEffect(() => {
    let ignore = false
    const load = async () => {
      if (!isSupabaseConfigured) { setProducts(demoProducts); setLoading(false); return }
      setLoading(true)
      let q = supabase.from('products').select('*').eq('active', true).order('name')
      if (cat !== 'all') q = q.eq('category', cat)
      if (search) q = q.ilike('name', `%${search}%`)
      const { data, error } = await q
      if (!ignore) {
        setProducts(error || !data?.length ? demoProducts : data)
        setLoading(false)
      }
    }
    const timer = setTimeout(load, search ? 220 : 0)
    return () => { ignore = true; clearTimeout(timer) }
  }, [cat, search])

  const visible = useMemo(() => {
    const filtered = products.filter(p => (cat === 'all' || p.category === cat) && p.name.toLowerCase().includes(search.toLowerCase()))
    return [...filtered].sort((a, b) => {
      if (sort === 'price-low') return Number(a.price) - Number(b.price)
      if (sort === 'price-high') return Number(b.price) - Number(a.price)
      if (sort === 'stock') return Number(b.stock) - Number(a.stock)
      return 0
    })
  }, [products, cat, search, sort])

  return (
    <div className="page-shell">
      <Navbar />
      <main className="max-page py-10 lg:py-14">
        <div className="mb-8 grid lg:grid-cols-[1fr_auto] gap-6 items-end">
          <div>
            <h1 className="font-display text-5xl md:text-7xl font-black uppercase leading-none">Shop</h1>
            <p className="mt-3 max-w-2xl text-white/58">Browse fast like a liquor shelf: category lanes, live search, and quick add-to-cart.</p>
          </div>
          <div className="panel px-4 py-3 font-mono text-[11px] uppercase tracking-[.14em] text-white/55">
            {isSupabaseConfigured ? 'Live Supabase stock' : 'Preview stock'}
          </div>
        </div>

        <div className="panel p-3 lg:p-4 mb-8 grid lg:grid-cols-[minmax(240px,360px)_1fr_auto] gap-3">
          <label className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
            <input className="input-dark pl-10" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search whisky, vodka, bundles..." />
          </label>
          <div className="flex flex-wrap gap-2">
            {categories.map(c => (
              <button key={c} onClick={() => setParams(c === 'all' ? {} : { category: c })} className={`min-h-10 px-3 border font-mono text-[11px] uppercase tracking-[.12em] transition ${cat === c ? 'border-white bg-white text-black' : 'border-white/16 text-white/58 hover:text-white hover:border-white/38'}`}>
                {c}
              </button>
            ))}
          </div>
          <label className="relative">
            <SlidersHorizontal className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/45" />
            <select value={sort} onChange={e => setSort(e.target.value)} className="input-dark pl-10 appearance-none min-w-44">
              <option value="featured">Featured</option>
              <option value="price-low">Price low</option>
              <option value="price-high">Price high</option>
              <option value="stock">Stock level</option>
            </select>
          </label>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{Array.from({ length: 8 }).map((_, i) => <div key={i} className="panel h-96 animate-pulse" />)}</div>
        ) : visible.length ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">{visible.map(p => <ProductCard key={p.id} product={p} />)}</div>
        ) : (
          <div className="panel py-20 text-center font-display text-sm uppercase tracking-[.18em] text-white/55">No products found</div>
        )}
      </main>
    </div>
  )
}
