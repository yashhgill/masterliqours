import 'dotenv/config'
import express from 'express'
import cors from 'cors'

import authRoutes       from './routes/auth.js'
import orderRoutes      from './routes/orders.js'
import productRoutes    from './routes/products.js'
import staffRoutes      from './routes/staff.js'
import adminRoutes      from './routes/admin.js'
import newsletterRoutes from './routes/newsletter.js'

const app  = express()
const PORT = process.env.PORT || 3001

// ── Middleware ───────────────────────────────────────────────
app.use(cors({
  origin:      process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// ── Routes ───────────────────────────────────────────────────
app.use('/auth',       authRoutes)
app.use('/orders',     orderRoutes)
app.use('/products',   productRoutes)
app.use('/staff',      staffRoutes)
app.use('/admin',      adminRoutes)
app.use('/newsletter', newsletterRoutes)

// ── Health check ─────────────────────────────────────────────
app.get('/health', (_req, res) => res.json({ status: 'ok', env: process.env.NODE_ENV }))

// ── Error handler ────────────────────────────────────────────
app.use((err, _req, res, _next) => {
  console.error('[Error]', err.message)
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' })
})

app.listen(PORT, () => {
  console.log(`Master Liquors backend running on http://localhost:${PORT}`)
})
