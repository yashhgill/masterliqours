import { Router } from 'express'
import { supabase } from '../utils/supabase.js'
import { assignStaffToUser } from '../services/staffAssignment.js'

const router = Router()

// POST /auth/register
// Called after Supabase auth.signUp() on the frontend
// Handles: profile creation, referral code lookup, staff assignment
router.post('/register', async (req, res, next) => {
  try {
    const { userId, name, email, referralCode } = req.body

    let assignedStaffId = null
    let referralValid   = false

    // 1. Check referral code
    if (referralCode) {
      const { data: staff } = await supabase
        .from('staff')
        .select('id, user_id')
        .eq('referral_code', referralCode.toUpperCase())
        .single()

      if (staff) {
        assignedStaffId = staff.id
        referralValid   = true
      }
      // Invalid code → fall through to AI assignment (don't error)
    }

    // 2. Create profile
    const { error: profileError } = await supabase
      .from('profiles')
      .insert({
        id:               userId,
        full_name:        name,
        email,
        role:             'customer',
        points:           0,
        tier:             'silver',
        assigned_staff_id: assignedStaffId,
        referral_used:    referralValid ? referralCode : null,
      })

    if (profileError) throw profileError

    // 3. If no valid referral → AI assigns staff
    if (!assignedStaffId) {
      assignedStaffId = await assignStaffToUser(userId)
    }

    res.json({
      success:          true,
      assignedStaffId,
      referralUsed:     referralValid,
    })
  } catch (err) {
    next(err)
  }
})

export default router
