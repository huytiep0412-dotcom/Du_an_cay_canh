import React from 'react'
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from '../data/testData'
import './components.css'

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const Dashboard = ({ onNavigate }) => {
  const totalRevenue = INITIAL_ORDERS
    .filter(o => o.status === 'Đã giao')
    .reduce((sum, o) => sum + o.total, 0)

  const pendingOrders = INITIAL_ORDERS.filter(o => o.status === 'Đang xử lý' || o.status === 'Đang giao').length
  const totalProducts = INITIAL_PRODUCTS.length
  const lowStock = INITIAL_PRODUCTS.filter(p => p.Quantity < 20 && p.Quantity > 0).length
  const outOfStock = INITIAL_PRODUCTS.filter(p => p.Quantity === 0).length

  const stats = [
    {
      title: 'Doanh thu',
      value: formatPrice(totalRevenue),
      trend: 'up',
      trendValue: '+12.5%',
      color: '#10b981',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="1" x2="12" y2="23"></line>
          <path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path>
        </svg>
      )
    },
    {
      title: 'Đơn chờ',
      value: pendingOrders,
      trend: 'up',
      trendValue: '+3',
      color: '#f59e0b',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path>
          <line x1="3" y1="6" x2="21" y2="6"></line>
          <path d="M16 10a4 4 0 0 1-8 0"></path>
        </svg>
      )
    },
    {
      title: 'Sản phẩm',
      value: totalProducts,
      trend: 'neutral',
      trendValue: `${lowStock} sắp hết`,
      color: '#6366f1',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 22V12"/>
          <path d="M5 12C5 7 8.5 3 12 3C15.5 3 19 7 19 12"/>
          <path d="M5 12C5 12 7 14 10 14"/>
        </svg>
      )
    },
    {
      title: 'Hết hàng',
      value: outOfStock,
      trend: 'down',
      trendValue: 'Cần nhập thêm',
      color: '#ef4444',
      icon: (
        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="10"></circle>
          <line x1="12" y1="8" x2="12" y2="12"></line>
          <line x1="12" y1="16" x2="12.01" y2="16"></line>
        </svg>
      )
    },
  ]

  const recentOrders = INITIAL_ORDERS.slice(0, 4)

  const getStatusClass = (status) => {
    switch (status) {
      case 'Đang xử lý': return 'status-warning'
      case 'Đang giao': return 'status-info'
      case 'Đã giao': return 'status-success'
      case 'Đã hủy': return 'status-danger'
      default: return 'status-muted'
    }
  }

  return (
    <div className="page-content">
      {/* Quick Stats */}
      <section className="section-block animate-fade-in">
        <div className="section-header">
          <h2 className="section-title">Hôm nay</h2>
          <span className="section-subtitle">21/04/2026</span>
        </div>
        <div className="stats-scroll-row hide-scrollbar">
          {stats.map((stat, i) => (
            <div
              key={stat.title}
              className="stat-card glass-panel animate-slide-up"
              style={{ animationDelay: `${i * 0.08}s`, '--card-color': stat.color }}
            >
              <div className="stat-card__icon" style={{ background: `${stat.color}22`, color: stat.color }}>
                {stat.icon}
              </div>
              <div className="stat-card__value">{stat.value}</div>
              <div className="stat-card__label">{stat.title}</div>
              <div className={`stat-card__trend ${stat.trend === 'up' ? 'trend-up' : stat.trend === 'down' ? 'trend-down' : 'trend-neutral'}`}>
                {stat.trend === 'up' ? '↑' : stat.trend === 'down' ? '↓' : '·'} {stat.trendValue}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Top Products */}
      <section className="section-block animate-slide-up" style={{ animationDelay: '0.2s' }}>
        <div className="section-header">
          <h2 className="section-title">🌿 Sản phẩm nổi bật</h2>
          <button className="see-all-btn" onClick={() => onNavigate('products')}>Xem tất cả</button>
        </div>
        <div className="products-scroll-row hide-scrollbar">
          {INITIAL_PRODUCTS.slice(0, 5).map((p, i) => (
            <div
              key={p.id}
              className="product-mini-card glass-panel animate-slide-up"
              style={{ animationDelay: `${0.2 + i * 0.06}s` }}
            >
              <div className="product-mini-img">
                <img src={p.PathImage} alt={p.ProductName} />
              </div>
              <div className="product-mini-name">{p.ProductName}</div>
              <div className="product-mini-price">{formatPrice(p.Price)}</div>
              <div className={`product-mini-stock ${p.Quantity === 0 ? 'out-of-stock' : p.Quantity < 20 ? 'low-stock' : ''}`}>
                {p.Quantity === 0 ? 'Hết hàng' : `${p.Quantity} ${p.Unit}`}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Orders */}
      <section className="section-block animate-slide-up" style={{ animationDelay: '0.3s' }}>
        <div className="section-header">
          <h2 className="section-title">📦 Đơn hàng gần đây</h2>
          <button className="see-all-btn" onClick={() => onNavigate('orders')}>Xem tất cả</button>
        </div>
        <div className="orders-list">
          {recentOrders.map((order, idx) => (
            <div key={idx} className="order-card glass-panel animate-slide-up" style={{ animationDelay: `${0.3 + idx * 0.06}s` }}>
              <div className="order-card__top">
                <span className="order-id">{order.id}</span>
                <span className={`order-status-badge ${getStatusClass(order.status)}`}>{order.status}</span>
              </div>
              <div className="order-card__customer">{order.customer}</div>
              <div className="order-card__items">{order.items}</div>
              <div className="order-card__bottom">
                <span className="order-total">{formatPrice(order.total)}</span>
                <span className="order-time">{order.time}</span>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default Dashboard
