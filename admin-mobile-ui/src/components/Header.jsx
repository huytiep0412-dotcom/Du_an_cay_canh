import React from 'react'
import './components.css'

const PAGE_TITLES = {
  dashboard: 'Tổng quan',
  products: 'Quản lý cây',
  orders: 'Đơn hàng',
  profile: 'Hồ sơ',
}

const Header = ({ activePage }) => {
  return (
    <header className="header">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="avatar-wrapper">
            <div className="avatar-placeholder">A</div>
            <div className="status-dot online"></div>
          </div>
          <div>
            <div className="greeting">Xin chào 👋</div>
            <div className="admin-name">Admin</div>
          </div>
        </div>

        <div className="header-right flex items-center gap-2">
          <div className="page-title-pill">{PAGE_TITLES[activePage] || 'Dashboard'}</div>
          <button className="icon-btn glass-panel">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
              <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
            </svg>
            <div className="notification-badge"></div>
          </button>
        </div>
      </div>
    </header>
  )
}

export default Header
