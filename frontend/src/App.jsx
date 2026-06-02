import { useEffect } from 'react'
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import { useAuthStore } from '@/lib/store'

import HomePage from '@/pages/HomePage'
import ShopPage from '@/pages/ShopPage'
import ProductPage from '@/pages/ProductPage'
import CartPage from '@/pages/CartPage'
import LoginPage from '@/pages/LoginPage'
import SignupPage from '@/pages/SignupPage'
import AccountPage from '@/pages/AccountPage'
import OrdersPage from '@/pages/OrdersPage'
import StaffDashboard from '@/pages/staff/StaffDashboard'
import StaffOrders from '@/pages/staff/StaffOrders'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminOrders from '@/pages/admin/AdminOrders'
import AdminStaff from '@/pages/admin/AdminStaff'
import AdminProducts from '@/pages/admin/AdminProducts'
import AdminNewsletter from '@/pages/admin/AdminNewsletter'

function AppBoot({ children }) {
  const { init, ready } = useAuthStore()
  useEffect(() => { init() }, [init])

  if (!ready) {
    return (
      <div className="min-h-screen bg-black text-white grid place-items-center">
        <div className="loader-mark" aria-label="Loading Master Liquors" />
      </div>
    )
  }
  return children
}

function AuthCallback() {
  const navigate = useNavigate()
  useEffect(() => {
    const role = localStorage.getItem('ml-intended-role')
    if (role === 'staff') navigate('/staff', { replace: true })
    else if (role === 'admin' || role === 'superadmin') navigate('/admin', { replace: true })
    else navigate('/shop', { replace: true })
  }, [navigate])
  return <div className="min-h-screen bg-black text-white grid place-items-center">Signing you in...</div>
}

function RequireAuth({ children }) {
  const { user } = useAuthStore()
  const location = useLocation()
  return user ? children : <Navigate to="/login" replace state={{ from: location.pathname }} />
}

function RequireRole({ role, children }) {
  const { user, profile } = useAuthStore()
  if (!user) return <Navigate to="/login" replace />
  const allowed = Array.isArray(role) ? role.includes(profile?.role) : profile?.role === role
  return allowed ? children : <Navigate to="/" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <AppBoot>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/shop/:id" element={<ProductPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="/auth/callback" element={<AuthCallback />} />

          <Route path="/cart" element={<RequireAuth><CartPage /></RequireAuth>} />
          <Route path="/account" element={<RequireAuth><AccountPage /></RequireAuth>} />
          <Route path="/orders" element={<RequireAuth><OrdersPage /></RequireAuth>} />

          <Route path="/staff" element={<RequireRole role="staff"><StaffDashboard /></RequireRole>} />
          <Route path="/staff/orders" element={<RequireRole role="staff"><StaffOrders /></RequireRole>} />

          <Route path="/admin" element={<RequireRole role={['admin','superadmin']}><AdminDashboard /></RequireRole>} />
          <Route path="/admin/orders" element={<RequireRole role={['admin','superadmin']}><AdminOrders /></RequireRole>} />
          <Route path="/admin/staff" element={<RequireRole role={['admin','superadmin']}><AdminStaff /></RequireRole>} />
          <Route path="/admin/products" element={<RequireRole role={['admin','superadmin']}><AdminProducts /></RequireRole>} />
          <Route path="/admin/newsletter" element={<RequireRole role="superadmin"><AdminNewsletter /></RequireRole>} />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppBoot>
    </BrowserRouter>
  )
}
