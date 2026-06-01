import { Router } from 'express'
import { supabase } from '../utils/supabase.js'
import { requireAuth, requireRole } from '../middleware/auth.js'

const router = Router()

// GET /products — public
router.get('/', async (req, res, next) => {
  try {
    const { category, search } = req.query
    let q = supabase.from('products').select('*').eq('active', true).order('name')
    if (category && category !== 'all') q = q.eq('category', category)
    if (search) q = q.ilike('name', `%${search}%`)
    const { data, error } = await q
    if (error) throw error
    res.json(data)
  } catch (err) { next(err) }
})

// GET /products/:id — public
router.get('/:id', async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('products').select('*').eq('id', req.params.id).single()
    if (error) throw error
    res.json(data)
  } catch (err) { next(err) }
})

// POST /products — superadmin only
router.post('/', requireAuth, requireRole('superadmin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('products').insert(req.body).select().single()
    if (error) throw error
    res.status(201).json(data)
  } catch (err) { next(err) }
})

// PATCH /products/:id — superadmin only
router.patch('/:id', requireAuth, requireRole('superadmin'), async (req, res, next) => {
  try {
    const { data, error } = await supabase.from('products').update(req.body).eq('id', req.params.id).select().single()
    if (error) throw error
    res.json(data)
  } catch (err) { next(err) }
})

export default router
