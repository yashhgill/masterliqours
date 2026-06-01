import { Router } from 'express'
import { Resend } from 'resend'
import { supabase } from '../utils/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()
const resend = new Resend(process.env.RESEND_API_KEY)

// POST /newsletter/subscribe
router.post('/subscribe', async (req, res, next) => {
  try {
    const { email, name } = req.body
    if (!email) return res.status(400).json({ error: 'Email required' })

    const { error } = await supabase
      .from('newsletter_subscribers')
      .upsert({ email, name: name || email.split('@')[0], active: true }, { onConflict: 'email' })

    if (error) throw error
    res.json({ success: true })
  } catch (err) { next(err) }
})

// POST /newsletter/send — superadmin triggers weekly blast
router.post('/send', requireAuth, requireRole('superadmin'), async (req, res, next) => {
  try {
    const { subject, body_html } = req.body

    // Fetch all active subscribers
    const { data: subscribers } = await supabase
      .from('newsletter_subscribers')
      .select('email, name')
      .eq('active', true)

    if (!subscribers || subscribers.length === 0) {
      return res.json({ success: true, sent: 0, message: 'No subscribers' })
    }

    // Send in batches of 50 (Resend free tier limit)
    const BATCH = 50
    let sent = 0
    for (let i = 0; i < subscribers.length; i += BATCH) {
      const batch = subscribers.slice(i, i + BATCH)
      await Promise.allSettled(
        batch.map(sub =>
          resend.emails.send({
            from:    'Master Liquors <promo@masterliquors.my>',
            to:      sub.email,
            subject,
            html:    body_html.replace(/{{name}}/g, sub.name),
          })
        )
      )
      sent += batch.length
    }

    // Log the send
    await supabase.from('newsletter_logs').insert({ subject, recipients: sent, sent_by: req.user.id })

    res.json({ success: true, sent })
  } catch (err) { next(err) }
})

// DELETE /newsletter/unsubscribe
router.delete('/unsubscribe', async (req, res, next) => {
  try {
    const { email } = req.body
    await supabase.from('newsletter_subscribers').update({ active: false }).eq('email', email)
    res.json({ success: true })
  } catch (err) { next(err) }
})

export default router
