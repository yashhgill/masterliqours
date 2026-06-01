import { useState } from 'react'
import { Link } from 'react-router-dom'
import Navbar from '@/components/layout/Navbar'
import { useCartStore, useAuthStore, getTier, getShippingDiscount, getProductDiscount } from '@/lib/store'
import api from '@/lib/api'
import toast from 'react-hot-toast'
import { Trash2, Plus, Minus, MessageCircle } from 'lucide-react'

const SHIPPING_BASE = 15 // RM

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart } = useCartStore()
  const { user, profile } = useAuthStore()
  const [address, setAddress] = useState('')
  const [notes,   setNotes]   = useState('')
  const [loading, setLoading] = useState(false)
  const [orderPlaced, setOrderPlaced] = useState(null)

  const points   = profile?.points ?? 0
  const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0)
  const prodDisc = getProductDiscount(points) * subtotal
  const shipDisc = Math.min(getShippingDiscount(points), SHIPPING_BASE)
  const shipping  = Math.max(SHIPPING_BASE - shipDisc, 0)
  const total     = subtotal - prodDisc + shipping

  const handleOrder = async () => {
    if (!address.trim()) { toast.error('Please enter a delivery address'); return }
    if (items.length === 0) return
    setLoading(true)

    try {
      const { data } = await api.post('/orders', {
        items:   items.map(i => ({ product_id: i.id, qty: i.qty, price: i.price })),
        address,
        notes,
        subtotal:    +subtotal.toFixed(2),
        prod_disc:   +prodDisc.toFixed(2),
        ship_disc:   +shipDisc.toFixed(2),
        shipping,
        total:       +total.toFixed(2),
      })

      clearCart()
      setOrderPlaced(data)
      toast.success('Order placed!')
    } catch (err) {
      toast.error(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (orderPlaced) {
    return (
      <div className="min-h-screen bg-black">
        <Navbar />
        <div className="max-w-lg mx-auto px-4 py-20 text-center">
          <div className="glass-card p-10">
            <div className="w-16 h-16 rounded-full bg-neon-green/10 border border-neon-green flex items-center justify-center mx-auto mb-6">
              <span className="text-2xl">✓</span>
            </div>
            <h1 className="font-display text-lg font-bold tracking-widest text-white mb-2">ORDER PLACED</h1>
            <p className="font-mono text-xs text-muted mb-1">Order #{orderPlaced.order_number}</p>
            <p className="font-body text-sm text-muted mb-8">
              Your agent will contact you on WhatsApp to confirm and share payment details.
            </p>

            {/* WhatsApp info */}
            <div className="glass-card p-5 mb-6 border-neon-green/30">
              <div className="flex items-center gap-3 mb-3">
                <MessageCircle className="w-5 h-5 text-neon-green" />
                <p className="font-display text-xs tracking-widest text-neon-green">PAYMENT VIA WHATSAPP</p>
              </div>
              <p className="font-body text-xs text-muted text-left">
                Your agent will WhatsApp you the QR code for payment. Transfer <strong className="text-white">RM {total.toFixed(2)}</strong> and send the receipt screenshot to confirm your order.
              </p>
            </div>

            <Link to="/orders" className="btn-neon-pink block text-xs font-display tracking-widest py-3">
              View my orders →
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-black">
      <Navbar />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <h1 className="font-display text-2xl font-bold tracking-widest text-white mb-1">CART</h1>
        <div className="w-8 h-px bg-neon-pink mb-8" />

        {items.length === 0 ? (
          <div className="text-center py-24">
            <p className="font-display text-sm text-muted tracking-widest mb-6">YOUR CART IS EMPTY</p>
            <Link to="/shop" className="btn-neon-pink text-xs">Browse shop →</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Items */}
            <div className="lg:col-span-2 flex flex-col gap-3">
              {items.map(item => (
                <div key={item.id} className="glass-card p-4 flex items-center gap-4">
                  <div className="w-16 h-16 bg-surface rounded-lg flex items-center justify-center flex-shrink-0 overflow-hidden">
                    {item.image_url
                      ? <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" />
                      : <span className="text-2xl">🍶</span>
                    }
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-body text-sm font-medium text-white truncate">{item.name}</p>
                    <p className="font-mono text-xs text-neon-pink">RM {item.price.toFixed(2)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => updateQty(item.id, item.qty - 1)} className="p-1 text-muted hover:text-white border border-border rounded">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="font-mono text-sm w-6 text-center">{item.qty}</span>
                    <button onClick={() => updateQty(item.id, item.qty + 1)} className="p-1 text-muted hover:text-white border border-border rounded">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right min-w-[80px]">
                    <p className="font-display text-sm font-bold text-white">RM {(item.price * item.qty).toFixed(2)}</p>
                  </div>
                  <button onClick={() => removeItem(item.id)} className="text-muted hover:text-neon-pink transition-colors ml-2" aria-label="Remove">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}

              {/* Delivery details */}
              <div className="glass-card p-5 mt-2">
                <p className="font-mono text-[11px] text-muted tracking-widest mb-3">DELIVERY ADDRESS *</p>
                <textarea
                  value={address}
                  onChange={e => setAddress(e.target.value)}
                  placeholder="Full delivery address including unit, street, postcode, city"
                  className="input-dark min-h-[80px] resize-none"
                  required
                />
                <p className="font-mono text-[11px] text-muted tracking-widest mb-3 mt-4">NOTES (optional)</p>
                <input
                  type="text"
                  value={notes}
                  onChange={e => setNotes(e.target.value)}
                  placeholder="Any special instructions for your agent"
                  className="input-dark"
                />
              </div>
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="glass-card p-6 sticky top-20">
                <p className="font-display text-sm font-bold tracking-widest text-white mb-5">ORDER SUMMARY</p>

                <div className="flex flex-col gap-3 text-sm mb-5">
                  <div className="flex justify-between">
                    <span className="text-muted">Subtotal</span>
                    <span className="font-mono text-white">RM {subtotal.toFixed(2)}</span>
                  </div>

                  {prodDisc > 0 && (
                    <div className="flex justify-between">
                      <span className="text-neon-cyan text-xs">Platinum discount (3%)</span>
                      <span className="font-mono text-neon-cyan">-RM {prodDisc.toFixed(2)}</span>
                    </div>
                  )}

                  <div className="flex justify-between">
                    <span className="text-muted">Shipping</span>
                    <span className="font-mono text-white">RM {SHIPPING_BASE.toFixed(2)}</span>
                  </div>

                  {shipDisc > 0 && (
                    <div className="flex justify-between">
                      <span className="text-neon-yellow text-xs">
                        {getTier(points) === 'platinum' ? 'Platinum' : 'Gold'} shipping discount
                      </span>
                      <span className="font-mono text-neon-yellow">-RM {shipDisc.toFixed(2)}</span>
                    </div>
                  )}
                </div>

                <div className="border-t border-border pt-4 flex justify-between items-baseline mb-6">
                  <span className="font-display text-xs tracking-widest text-white">TOTAL</span>
                  <span className="font-display text-xl font-bold text-neon-pink">RM {total.toFixed(2)}</span>
                </div>

                {/* Points earned preview */}
                <div className="bg-surface rounded-lg px-4 py-3 mb-5">
                  <p className="font-mono text-[11px] text-muted">
                    You'll earn <span className="text-neon-yellow font-bold">{Math.floor(subtotal)} pts</span> on this order
                  </p>
                </div>

                <button
                  onClick={handleOrder}
                  disabled={loading || !user}
                  className="btn-neon-solid-pink w-full font-display text-xs tracking-widest py-4 disabled:opacity-50"
                >
                  {loading ? 'Placing order...' : 'Place order'}
                </button>

                {!user && (
                  <p className="font-body text-xs text-muted text-center mt-3">
                    <Link to="/login" className="text-neon-pink">Sign in</Link> to place an order
                  </p>
                )}

                <p className="font-body text-[11px] text-muted text-center mt-4 leading-relaxed">
                  Payment via WhatsApp QR after order. Your agent will contact you.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
