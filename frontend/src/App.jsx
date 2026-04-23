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
import AdminLogin from './pages/Admin/AdminLogin'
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
import './App.css'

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
        <Route path="/" element={<HomePage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/shop" element={<Shop />} />
        <Route path="/products" element={<Products />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminLayout />}>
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
