import { Link, useParams } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import { demoProducts } from '@/lib/demoData'
import { useCartStore } from '@/lib/store'
import toast from 'react-hot-toast'

export default function ProductPage() {
  const { id } = useParams()
  const product = demoProducts.find(p => p.id === id) || demoProducts[0]
  const addItem = useCartStore(s => s.addItem)

  return (
    <div className="page-shell">
      <Navbar />
      <main className="max-page py-10 lg:py-16 grid lg:grid-cols-2 gap-8 lg:gap-12">
        <section className="panel scanline min-h-[560px] grid place-items-center p-8">
          <div className="w-full">
            <div className="product-bottle !max-w-[230px]" />
            <div className="mx-auto -mt-20 max-w-[260px] border border-white bg-black p-6 text-center">
              <p className="font-display text-xl tracking-[.2em]">MASTER</p>
              <p className="font-mono text-xs uppercase tracking-[.2em] neon-cyan">{product.category}</p>
            </div>
          </div>
        </section>
        <section className="flex flex-col justify-center">
          <p className="font-mono text-xs uppercase tracking-[.18em] text-white/45">{product.category} / {product.volume}</p>
          <h1 className="mt-4 font-display text-5xl md:text-7xl font-black uppercase leading-none">{product.name}</h1>
          <p className="mt-6 max-w-xl text-lg text-white/65">{product.description}</p>
          <p className="mt-8 font-display text-4xl font-black">RM {Number(product.price).toFixed(2)}</p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3">
            <button onClick={() => { addItem(product); toast.success('Added to cart') }} className="btn-primary">Add to cart</button>
            <Link to="/shop" className="btn-ghost">Back to shop</Link>
          </div>
        </section>
      </main>
    </div>
  )
}
