import { Router } from 'express'
const router = Router()
router.get('/', (_req, res) => res.json({ message: 'Staff route — coming soon' }))
export default router
