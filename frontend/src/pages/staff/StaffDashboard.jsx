import { Link } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import { demoOrders, roleMetrics } from '@/lib/demoData'

const rows = demoOrders

export default function StaffDashboard() {
  const role = 'staff'
  const title = 'Staff Dashboard'
  const metrics = roleMetrics[role] || roleMetrics.admin
  return (
    <div className="page-shell">
      <Navbar />
      <main className="max-page py-10 lg:py-14">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5">
          <div>
            <p className="font-mono text-xs uppercase tracking-[.18em] neon-cyan">Control room</p>
            <h1 className="mt-3 font-display text-5xl md:text-7xl font-black uppercase">{title}</h1>
          </div>
          <Link to={role === 'staff' ? '/staff/orders' : '/admin/orders'} className="btn-primary self-start lg:self-auto">Review orders</Link>
        </div>
        <section className="mt-8 grid sm:grid-cols-3 gap-px bg-white/14">
          {metrics.map(([label, value]) => (
            <div key={label} className="bg-black panel p-5">
              <p className="font-mono text-[11px] uppercase tracking-[.14em] text-white/45">{label}</p>
              <p className="mt-3 font-display text-3xl font-black">{value}</p>
            </div>
          ))}
        </section>
        <section className="mt-8 panel overflow-hidden">
          <div className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-white/12 p-4 font-mono text-[11px] uppercase tracking-[.14em] text-white/45">
            <span>Order</span><span>Status</span><span>Total</span>
          </div>
          {rows.map(order => (
            <div key={order.id} className="grid grid-cols-[1fr_auto_auto] gap-4 border-b border-white/8 p-4 items-center">
              <div><p className="font-bold">{order.order_number}</p><p className="text-sm text-white/45">{order.delivery_address}</p></div>
              <span className="font-mono text-xs uppercase text-cyan-100">{order.status}</span>
              <span className="font-display font-black">RM {order.total}</span>
            </div>
          ))}
        </section>
      </main>
    </div>
  )
}
