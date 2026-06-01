import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { useAuthStore } from '@/lib/store'

// Pages
import HomePage       from '@/pages/HomePage'
import ShopPage       from '@/pages/ShopPage'
import ProductPage    from '@/pages/ProductPage'
import CartPage       from '@/pages/CartPage'
import LoginPage      from '@/pages/LoginPage'
import SignupPage     from '@/pages/SignupPage'
import AccountPage    from '@/pages/AccountPage'
import OrdersPage     from '@/pages/OrdersPage'

// Staff pages
import StaffDashboard from '@/pages/staff/StaffDashboard'
import StaffOrders    from '@/pages/staff/StaffOrders'

// Admin pages
import AdminDashboard from '@/pages/admin/AdminDashboard'
import AdminOrders    from '@/pages/admin/AdminOrders'
import AdminStaff     from '@/pages/admin/AdminStaff'
import AdminProducts  from '@/pages/admin/AdminProducts'
import AdminNewsletter from '@/pages/admin/AdminNewsletter'

// Guards
function RequireAuth({ children }) {
  const { user } = useAuthStore()
  return user ? children : <Navigate to="/login" replace />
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
      <Routes>
        {/* Public */}
        <Route path="/"          element={<HomePage />} />
        <Route path="/shop"      element={<ShopPage />} />
        <Route path="/shop/:id"  element={<ProductPage />} />
        <Route path="/login"     element={<LoginPage />} />
        <Route path="/signup"    element={<SignupPage />} />

        {/* Customer */}
        <Route path="/cart"      element={<RequireAuth><CartPage /></RequireAuth>} />
        <Route path="/account"   element={<RequireAuth><AccountPage /></RequireAuth>} />
        <Route path="/orders"    element={<RequireAuth><OrdersPage /></RequireAuth>} />

        {/* Staff */}
        <Route path="/staff" element={<RequireRole role="staff"><StaffDashboard /></RequireRole>} />
        <Route path="/staff/orders" element={<RequireRole role="staff"><StaffOrders /></RequireRole>} />

        {/* Admin + Superadmin */}
        <Route path="/admin" element={<RequireRole role={['admin','superadmin']}><AdminDashboard /></RequireRole>} />
        <Route path="/admin/orders"     element={<RequireRole role={['admin','superadmin']}><AdminOrders /></RequireRole>} />
        <Route path="/admin/staff"      element={<RequireRole role={['admin','superadmin']}><AdminStaff /></RequireRole>} />
        <Route path="/admin/products"   element={<RequireRole role={['admin','superadmin']}><AdminProducts /></RequireRole>} />
        <Route path="/admin/newsletter" element={<RequireRole role="superadmin"><AdminNewsletter /></RequireRole>} />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
