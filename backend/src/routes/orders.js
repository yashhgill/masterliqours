import { Router } from 'express'
import { supabase } from '../utils/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'
import { assignOrderToStaff } from '../services/staffAssignment.js'
import { sendOrderWhatsApp } from '../services/whatsapp.js'

const router = Router()

// POST /orders — create new order
router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { items, address, notes, subtotal, prod_disc, ship_disc, shipping, total } = req.body
    const customerId = req.user.id

    // Generate order number
    const orderNumber = `ML-${Date.now().toString().slice(-8)}`

    // Insert order
    const { data: order, error } = await supabase
      .from('orders')
      .insert({
        order_number:    orderNumber,
        customer_id:     customerId,
        items:           items,
        delivery_address: address,
        notes,
        subtotal,
        product_discount: prod_disc,
        shipping_discount: ship_disc,
        shipping_fee:    shipping,
        total,
        status:          'pending',
        payment_status:  'awaiting_payment',
        pending_pool:    false,
      })
      .select()
      .single()

    if (error) throw error

    // Assign to staff (async — don't block response)
    assignOrderToStaff(order.id, customerId)
      .then(staffId => {
        if (staffId) sendOrderWhatsApp(order, staffId)
      })
      .catch(err => console.error('[Order] Assignment error:', err))

    res.json({ success: true, order_number: orderNumber, id: order.id, total })

  } catch (err) {
    next(err)
  }
})

// GET /orders — customer's own orders
router.get('/', requireAuth, async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .select('*, staff:staff_id(referral_code)')
      .eq('customer_id', req.user.id)
      .order('created_at', { ascending: false })

    if (error) throw error
    res.json(data)
  } catch (err) {
    next(err)
  }
})

// PATCH /orders/:id/payment — staff marks payment received
router.patch('/:id/payment', requireAuth, requireRole('staff','admin','superadmin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('orders')
      .update({ payment_status: 'paid', status: 'confirmed' })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error

    // Credit points to customer (1 point per RM of subtotal)
    const pts = Math.floor(data.subtotal)
    await supabase.rpc('credit_points', {
      user_id_input: data.customer_id,
      points_input:  pts,
    })

    res.json({ success: true, points_credited: pts })
  } catch (err) {
    next(err)
  }
})

// PATCH /orders/:id/status — staff updates delivery status
router.patch('/:id/status', requireAuth, requireRole('staff','admin','superadmin'), async (req, res, next) => {
  try {
    const { status } = req.body
    const validStatuses = ['confirmed','packing','out_for_delivery','delivered','cancelled']
    if (!validStatuses.includes(status)) return res.status(400).json({ error: 'Invalid status' })

    const { data, error } = await supabase
      .from('orders')
      .update({ status, ...(status === 'delivered' ? { delivered_at: new Date().toISOString() } : {}) })
      .eq('id', req.params.id)
      .select()
      .single()

    if (error) throw error
    res.json(data)
  } catch (err) {
    next(err)
  }
})

export default router
