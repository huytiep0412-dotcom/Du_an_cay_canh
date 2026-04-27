import { useState, useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Header from './components/Header/Header'
import Hero from './components/Hero/Hero'
import Blog from './components/Blog/Blog'
import Testimonials from './components/Testimonials/Testimonials'
import Pricing from './components/Pricing/Pricing'
import Newsletter from './components/Newsletter/Newsletter'
import Footer from './components/Footer/Footer'
import Login from './pages/Login/Login'
import Register from './pages/Register/Register'
import Shop from './pages/Shop/Shop'
import Products from './pages/Products/Products'
import Checkout from './pages/Checkout/Checkout'
import AdminLayout from './pages/Admin/AdminLayout'
import Dashboard from './pages/Admin/Dashboard'
import ProductManager from './pages/Admin/ProductManager'
import BlogManager from './pages/Admin/BlogManager'
import OrderManager from './pages/Admin/OrderManager'
import FinanceManager from './pages/Admin/FinanceManager'
import InventoryManager from './pages/Admin/InventoryManager'
import SupplierManager from './pages/Admin/SupplierManager'
import UserManager from './pages/Admin/UserManager'
import ReviewManager from './pages/Admin/ReviewManager'
import BugReportManager from './pages/Admin/BugReportManager'
import PaymentConfig from './pages/Admin/ConfigManager/PaymentConfig'
import AccountConfig from './pages/Admin/ConfigManager/AccountConfig'
import CartDrawer from './components/CartDrawer/CartDrawer'
import Chatbot from './components/Chatbot/Chatbot'
import MyOrdersModal from './components/MyOrdersModal/MyOrdersModal'
import UserProfileModal from './components/UserProfileModal/UserProfileModal'
import { useAuth } from './context/AuthContext'
import { useCart } from './context/CartContext'
import './App.css'


// Component xử lý cuộn đến phần hash (#blog, #about, vọt.)
const ScrollToHash = () => {
  const { hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const id = hash.replace('#', '')
      const element = document.getElementById(id)
      if (element) {
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' })
        }, 100) // Đợi component render xong
      }
    }
  }, [hash])
  return null
}

// Thành phần bảo vệ route cho Người dùng (Không cho Admin vào)
const UserRoute = ({ children }) => {
  const { currentUser, loading } = useAuth()
  
  if (loading) return null // Chờ kiểm tra localStorage

  if (currentUser && currentUser.la_admin) {
    return <Navigate to="/admin" replace />
  }
  return children
}

// Thành phần bảo vệ route cho Admin (Chỉ cho Admin vào)
const AdminRoute = ({ children }) => {
  const { currentUser, loading } = useAuth()

  if (loading) return null // Chờ kiểm tra localStorage

  if (!currentUser || !currentUser.la_admin) {
    return <Navigate to="/login" replace />
  }
  return children
}

function HomePage() {
  return (
    <>
      <main>
        <Hero />
        <Blog />
        <Testimonials />
        <Pricing />
        <Newsletter />
      </main>
    </>
  )
}

function App() {
  const { isCheckoutOpen, setIsCheckoutOpen } = useCart()
  const [isOrdersOpen, setIsOrdersOpen] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const location = useLocation()
  const isAdminRoute = location.pathname.startsWith('/admin')
  
  return (
    <div className="app">
      <ScrollToHash />
      {!isAdminRoute && (
        <>
          <Header 
            onOpenOrders={() => setIsOrdersOpen(true)} 
            onOpenProfile={() => setIsProfileOpen(true)}
          />
          <CartDrawer />
          <Chatbot />
        </>
      )}
      <Routes>
        {/* Các route của Người dùng - Cho phép cả Admin và Khách xem */}
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/products" element={<Products />} />
        
        {/* Route Đăng nhập/Đăng ký */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Các route của Admin - Vẫn giữ bảo mật chỉ Admin được vào */}
        <Route path="/admin" element={<AdminRoute><AdminLayout /></AdminRoute>}>
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="products" element={<ProductManager />} />
          <Route path="blogs" element={<BlogManager />} />
          <Route path="orders" element={<OrderManager />} />
          <Route path="finance" element={<FinanceManager />} />
          <Route path="inventory" element={<InventoryManager />} />
          <Route path="suppliers" element={<SupplierManager />} />
          <Route path="users" element={<UserManager />} />
          <Route path="reviews" element={<ReviewManager />} />
          <Route path="config">
            <Route index element={<Navigate to="/admin/config/payment" replace />} />
            <Route path="payment" element={<PaymentConfig />} />
            <Route path="accounts" element={<AccountConfig />} />
          </Route>
          <Route path="bug-reports" element={<BugReportManager />} />
        </Route>
      </Routes>

      {/* Cửa sổ thanh toán Modal */}
      <Checkout 
        isOpen={isCheckoutOpen} 
        onClose={() => setIsCheckoutOpen(false)}
        onOrderSuccess={() => {
          setIsCheckoutOpen(false)
          setIsOrdersOpen(true)
        }}
      />

      {/* Cửa sổ lịch sử đơn hàng */}
      <MyOrdersModal 
        isOpen={isOrdersOpen} 
        onClose={() => setIsOrdersOpen(false)} 
      />

      {/* Cửa sổ hồ sơ người dùng */}
      <UserProfileModal 
        isOpen={isProfileOpen} 
        onClose={() => setIsProfileOpen(false)} 
      />
    </div>
  )
}

export default App
