import Navbar from '@/components/layout/Navbar'
import { useAuthStore, getTier } from '@/lib/store'

export default function AccountPage() {
  const { profile } = useAuthStore()
  const points = profile?.points ?? 0
  return (
    <div className="page-shell">
      <Navbar />
      <main className="max-page py-10 lg:py-14">
        <h1 className="font-display text-5xl md:text-7xl font-black uppercase">Account</h1>
        <section className="mt-8 panel p-6 grid md:grid-cols-3 gap-5">
          <div><p className="font-mono text-xs uppercase tracking-[.15em] text-white/45">Name</p><p className="mt-2 text-xl font-bold">{profile?.full_name || 'Member'}</p></div>
          <div><p className="font-mono text-xs uppercase tracking-[.15em] text-white/45">Role</p><p className="mt-2 text-xl font-bold capitalize">{profile?.role || 'customer'}</p></div>
          <div><p className="font-mono text-xs uppercase tracking-[.15em] text-white/45">Rewards</p><p className="mt-2 text-xl font-bold capitalize">{getTier(points)} / {points} pts</p></div>
        </section>
      </main>
    </div>
  )
}
