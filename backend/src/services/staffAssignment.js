import Groq from 'groq-sdk'
import { supabase } from '../utils/supabase.js'

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY })

/**
 * Assigns a staff member to a new user using AI when no referral code is given.
 * Falls back to load-balancing if AI fails.
 *
 * @param {string} userId - Supabase user ID to assign
 * @returns {string|null} staff.id of the assigned staff
 */
export async function assignStaffToUser(userId) {
  try {
    // Fetch all active staff with their current load
    const { data: staffList } = await supabase
      .from('staff')
      .select('id, referral_code, active_order_count, stock_zone, is_available')
      .eq('is_available', true)
      .order('active_order_count', { ascending: true })

    if (!staffList || staffList.length === 0) {
      // No available staff → mark order as pending pool
      return null
    }

    // Let Groq decide based on workload
    const prompt = `You are assigning a new customer to one of our delivery staff members.

Staff available:
${staffList.map(s => `- ID: ${s.id} | Code: ${s.referral_code} | Active orders: ${s.active_order_count} | Zone: ${s.stock_zone}`).join('\n')}

Choose the best staff member to handle this new customer. Prefer lower active_order_count. Return ONLY the staff ID, nothing else.`

    const completion = await groq.chat.completions.create({
      model:    'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 50,
    })

    const chosenId = completion.choices[0]?.message?.content?.trim()

    // Validate the AI returned a real staff ID
    const validStaff = staffList.find(s => s.id === chosenId)
    if (validStaff) {
      await supabase.from('profiles').update({ assigned_staff_id: chosenId }).eq('id', userId)
      return chosenId
    }

    // AI returned garbage — fallback to least-loaded staff
    const fallback = staffList[0]
    await supabase.from('profiles').update({ assigned_staff_id: fallback.id }).eq('id', userId)
    return fallback.id

  } catch (err) {
    console.error('[staffAssignment] Error:', err.message)
    // Last resort: pick first available staff
    const { data: fallback } = await supabase
      .from('staff')
      .select('id')
      .eq('is_available', true)
      .limit(1)
      .single()

    if (fallback) {
      await supabase.from('profiles').update({ assigned_staff_id: fallback.id }).eq('id', userId)
      return fallback.id
    }
    return null
  }
}

/**
 * Assigns an order to a staff member.
 * Uses the customer's assigned staff. Falls back to AI/load-balance.
 *
 * @param {string} orderId
 * @param {string} customerId
 */
export async function assignOrderToStaff(orderId, customerId) {
  // Get customer's assigned staff
  const { data: profile } = await supabase
    .from('profiles')
    .select('assigned_staff_id')
    .eq('id', customerId)
    .single()

  let staffId = profile?.assigned_staff_id

  if (!staffId) {
    // No assigned staff → AI assignment
    staffId = await assignStaffToUser(customerId)
  }

  if (!staffId) {
    // Still nothing — add to pending pool
    await supabase
      .from('orders')
      .update({ pending_pool: true, status: 'pending_assignment' })
      .eq('id', orderId)

    console.warn(`[staffAssignment] Order ${orderId} placed in pending pool — no staff available`)
    return null
  }

  // Assign + increment staff load
  await supabase.from('orders').update({ staff_id: staffId, status: 'assigned' }).eq('id', orderId)
  await supabase.rpc('increment_staff_orders', { staff_id_input: staffId })

  return staffId
}
