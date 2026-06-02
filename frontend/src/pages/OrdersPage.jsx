import Navbar from '@/components/layout/Navbar'
import { demoOrders } from '@/lib/demoData'

export default function OrdersPage() {
  return (
    <div className="page-shell">
      <Navbar />
      <main className="max-page py-10 lg:py-14">
        <h1 className="font-display text-5xl md:text-7xl font-black uppercase">Orders</h1>
        <div className="mt-8 grid gap-3">
          {demoOrders.map(order => (
            <article key={order.id} className="panel p-5 grid md:grid-cols-[1fr_auto_auto] gap-4 items-center">
              <div>
                <p className="font-display text-lg font-black">{order.order_number}</p>
                <p className="text-sm text-white/55">{order.delivery_address}</p>
              </div>
              <div className="font-mono text-xs uppercase tracking-[.14em] text-cyan-100">{order.status}</div>
              <div className="font-display text-xl font-black">RM {Number(order.total).toFixed(2)}</div>
            </article>
          ))}
        </div>
      </main>
    </div>
  )
}
