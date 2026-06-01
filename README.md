# Master Liquors — E-commerce Platform

Dark neon party aesthetic. React frontend + Express backend + Supabase.

## Project structure

```
masterliquors/
├── frontend/          # React + Vite + Tailwind
└── backend/           # Node.js + Express + Supabase
```

## Quick start

### Frontend
```bash
cd frontend
npm install
cp .env.example .env.local     # fill in your Supabase keys
npm run dev                     # http://localhost:5173
```

### Backend
```bash
cd backend
npm install
cp .env.example .env            # fill in keys
npm run dev                     # http://localhost:3001
```

## Roles
| Role | Access |
|------|--------|
| `customer` | Shop, cart, points, order history |
| `staff` | Assigned orders, stock, delivery status |
| `admin` | All orders, staff management, financials |
| `superadmin` | Prices, products, promos, newsletter |

## Referral system
- Each staff has a unique `referral_code` (e.g. `ML-A1`)
- Customer enters it at signup → permanently assigned to that staff
- No code → AI auto-assigns based on workload + stock zone
- Unassigned edge cases → `pending_pool = true` → admin notified

## Payment flow
Customer places order → sees staff WhatsApp QR to pay → sends proof → staff marks paid → order confirmed

## Tech stack
- Frontend: React 18, Vite, Tailwind CSS, React Router v6, Zustand, shadcn/ui
- Backend: Node.js, Express, Supabase JS SDK, Groq SDK, Nodemailer/Resend
- DB: Supabase (PostgreSQL + Auth + Storage)
- Deployment: Cloudflare Pages (frontend) + Railway (backend)
