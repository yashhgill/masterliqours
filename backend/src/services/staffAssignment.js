import Groq from 'groq-sdk'
import { supabase } from '../utils/supabase.js'

const groq = process.env.GROQ_API_KEY ? new Groq({ apiKey: process.env.GROQ_API_KEY }) : null

async function getAvailableStaff() {
  const { data } = await supabase
    .from('staff')
    .select('id, referral_code, active_order_count, stock_zone, is_available')
    .eq('is_available', true)
    .order('active_order_count', { ascending: true })
  return data || []
}

async function chooseStaffWithAI(staffList) {
  if (!groq || staffList.length === 0) return null
  const prompt = `Assign one delivery staff member. Prefer lowest active_order_count and suitable stock zone.

Staff:
${staffList.map(s => `- ${s.id} | ${s.referral_code} | active orders: ${s.active_order_count} | zone: ${s.stock_zone || 'unknown'}`).join('\n')}

Return only the staff id.`

  const completion = await groq.chat.completions.create({
    model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    messages: [{ role: 'user', content: prompt }],
    max_tokens: 64,
    temperature: 0,
  })
  const chosenId = completion.choices[0]?.message?.content?.trim()
  return staffList.find(s => s.id === chosenId)?.id || null
}

async function assignProfile(userId, staffId) {
  await supabase.from('profiles').update({ assigned_staff_id: staffId }).eq('id', userId)
}

export async function assignStaffToUser(userId) {
  const staffList = await getAvailableStaff()
  if (staffList.length === 0) return null

  try {
    const aiChoice = await chooseStaffWithAI(staffList)
    const staffId = aiChoice || staffList[0].id
    await assignProfile(userId, staffId)
    return staffId
  } catch (err) {
    console.error('[staffAssignment] AI failed, using load-balance fallback:', err.message)
    const staffId = staffList[0]?.id || null
    if (staffId) await assignProfile(userId, staffId)
    return staffId
  }
}

export async function assignOrderToStaff(orderId, customerId) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('assigned_staff_id')
    .eq('id', customerId)
    .single()

  let staffId = profile?.assigned_staff_id || await assignStaffToUser(customerId)

  if (!staffId) {
    await supabase
      .from('orders')
      .update({ pending_pool: true, status: 'pending_assignment' })
      .eq('id', orderId)
    console.warn(`[staffAssignment] Order ${orderId} placed in pending pool`)
    return null
  }

  await supabase.from('orders').update({ staff_id: staffId, status: 'assigned' }).eq('id', orderId)
  await supabase.rpc('increment_staff_orders', { staff_id_input: staffId })
  return staffId
}
