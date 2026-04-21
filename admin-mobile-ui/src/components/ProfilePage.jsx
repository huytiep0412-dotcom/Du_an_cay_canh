import React from 'react'
import { INITIAL_PRODUCTS, INITIAL_ORDERS } from '../data/testData'
import './components.css'

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const ProfilePage = () => {
  const totalRevenue = INITIAL_ORDERS
    .filter(o => o.status === 'Đã giao')
    .reduce((sum, o) => sum + o.total, 0)
  const totalOrders = INITIAL_ORDERS.length
  const totalProducts = INITIAL_PRODUCTS.length

  const menuItems = [
    { icon: '📊', label: 'Báo cáo doanh thu', desc: 'Thống kê theo ngày/tháng' },
    { icon: '🏪', label: 'Thông tin cửa hàng', desc: 'Aether Plant Shop' },
    { icon: '🔔', label: 'Thông báo', desc: 'Quản lý cài đặt thông báo' },
    { icon: '🌙', label: 'Giao diện', desc: 'Dark mode đang bật' },
    { icon: '🔒', label: 'Bảo mật', desc: 'Đổi mật khẩu, 2FA' },
    { icon: '📞', label: 'Hỗ trợ', desc: 'Liên hệ hỗ trợ kỹ thuật' },
  ]

  return (
    <div className="page-content">
      {/* Profile Card */}
      <div className="profile-card glass-panel animate-slide-up">
        <div className="profile-avatar">A</div>
        <div className="profile-name">Admin</div>
        <div className="profile-role">Quản trị viên</div>
        <div className="profile-store">🌿 Aether Plant Shop</div>

        <div className="profile-stats">
          <div className="profile-stat">
            <div className="profile-stat__value">{totalProducts}</div>
            <div className="profile-stat__label">Sản phẩm</div>
          </div>
          <div className="profile-stat-divider"></div>
          <div className="profile-stat">
            <div className="profile-stat__value">{totalOrders}</div>
            <div className="profile-stat__label">Đơn hàng</div>
          </div>
          <div className="profile-stat-divider"></div>
          <div className="profile-stat">
            <div className="profile-stat__value">{formatPrice(totalRevenue)}</div>
            <div className="profile-stat__label">Doanh thu</div>
          </div>
        </div>
      </div>

      {/* Menu Items */}
      <div className="profile-menu animate-slide-up" style={{ animationDelay: '0.15s' }}>
        {menuItems.map((item, i) => (
          <button
            key={i}
            className="profile-menu-item glass-panel animate-fade-in"
            style={{ animationDelay: `${0.15 + i * 0.05}s` }}
          >
            <div className="profile-menu-icon">{item.icon}</div>
            <div className="profile-menu-text">
              <div className="profile-menu-label">{item.label}</div>
              <div className="profile-menu-desc">{item.desc}</div>
            </div>
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        ))}
      </div>

      {/* Logout */}
      <button className="logout-btn animate-fade-in" style={{ animationDelay: '0.5s' }}>
        🚪 Đăng xuất
      </button>

      <div className="app-version">Aether Admin v1.0 · {new Date().getFullYear()}</div>
    </div>
  )
}

export default ProfilePage
