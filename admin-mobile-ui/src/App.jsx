import React, { useState } from 'react'
import Header from './components/Header'
import BottomNav from './components/BottomNav'
import Dashboard from './components/Dashboard'
import ProductsPage from './components/ProductsPage'
import OrdersPage from './components/OrdersPage'
import ProfilePage from './components/ProfilePage'
import './index.css'

function App() {
  const [activePage, setActivePage] = useState('dashboard')

  const renderPage = () => {
    switch (activePage) {
      case 'dashboard': return <Dashboard onNavigate={setActivePage} />
      case 'products': return <ProductsPage />
      case 'orders': return <OrdersPage />
      case 'profile': return <ProfilePage />
      default: return <Dashboard onNavigate={setActivePage} />
    }
  }

  return (
    <div className="mobile-container">
      <Header activePage={activePage} />
      <main className="main-content">
        {renderPage()}
      </main>
      <BottomNav activePage={activePage} setActivePage={setActivePage} />
    </div>
  )
}

export default App
