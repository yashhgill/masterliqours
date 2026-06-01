import { supabase } from '../utils/supabase.js'

/**
 * Sends an order notification to the assigned staff member via WhatsApp.
 * Uses Fonnte (fonnte.com) — Malaysian WhatsApp gateway, cheapest option.
 * Replace with your existing WhatsApp integration if preferred.
 *
 * @param {object} order
 * @param {string} staffId
 */
export async function sendOrderWhatsApp(order, staffId) {
  try {
    // Get staff's WhatsApp number
    const { data: staffProfile } = await supabase
      .from('profiles')
      .select('phone, full_name')
      .eq('id', (
        await supabase.from('staff').select('user_id').eq('id', staffId).single()
      ).data?.user_id)
      .single()

    if (!staffProfile?.phone) {
      console.warn(`[WhatsApp] No phone for staff ${staffId}`)
      return
    }

    const itemsList = order.items
      .map(i => `• ${i.qty}x ${i.name || i.product_id} — RM ${(i.price * i.qty).toFixed(2)}`)
      .join('\n')

    const message = `🍾 *NEW ORDER — ${order.order_number}*

*Items:*
${itemsList}

*Subtotal:* RM ${order.subtotal?.toFixed(2)}
*Total:* RM ${order.total?.toFixed(2)}

*Delivery to:*
${order.delivery_address}

${order.notes ? `*Notes:* ${order.notes}\n` : ''}
Send your QR code to the customer for payment. Mark as paid once received.`

    // Fonnte API (replace token with your own from fonnte.com)
    const formData = new URLSearchParams()
    formData.append('target', staffProfile.phone)
    formData.append('message', message)

    await fetch('https://api.fonnte.com/send', {
      method: 'POST',
      headers: { Authorization: process.env.WHATSAPP_TOKEN },
      body: formData,
    })

    console.log(`[WhatsApp] Order ${order.order_number} sent to staff ${staffProfile.full_name}`)

  } catch (err) {
    console.error('[WhatsApp] Error sending notification:', err.message)
  }
}
