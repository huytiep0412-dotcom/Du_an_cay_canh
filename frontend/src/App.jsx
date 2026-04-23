import { Routes, Route, Navigate } from 'react-router-dom'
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
import { useAuth } from './context/AuthContext'
import './App.css'

// Thành phần bảo vệ route cho Người dùng (Không cho Admin vào)
const UserRoute = ({ children }) => {
  const { currentUser } = useAuth()
  if (currentUser && currentUser.la_admin) {
    return <Navigate to="/admin" replace />
  }
  return children
}

// Thành phần bảo vệ route cho Admin (Chỉ cho Admin vào)
const AdminRoute = ({ children }) => {
  const { currentUser } = useAuth()
  if (!currentUser || !currentUser.la_admin) {
    return <Navigate to="/login" replace />
  }
  return children
}

function HomePage() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Blog />
        <Testimonials />
        <Pricing />
        <Newsletter />
      </main>
      <Footer />
    </>
  )
}

function App() {
  return (
    <div className="app">
      <CartDrawer />
      <Chatbot />
      <Routes>
        {/* Các route của Người dùng - Cho phép cả Admin và Khách xem */}
        <Route path="/" element={<HomePage />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/products" element={<UserRoute><Products /></UserRoute>} />
        <Route path="/checkout" element={<Checkout />} />
        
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
    </div>
  )
}

export default App
