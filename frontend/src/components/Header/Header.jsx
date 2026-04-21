import { useState, useEffect, useRef } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiSearch, FiShoppingCart, FiChevronDown, FiMenu, FiX, FiRefreshCw, FiLogOut, FiUser, FiShoppingBag, FiHeart } from 'react-icons/fi'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import './Header.css'

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'Shop', to: '/shop' },
  {
    label: 'Product',
    to: '#',
    dropdown: true,
    children: [
      { label: 'Products', to: '/products' },
      { label: 'Custom care', to: '#care' },
    ],
  },
  { label: 'Blog', href: '#blog' },
  {
    label: 'Pages',
    to: '#',
    dropdown: true,
    children: [
      { label: 'About us', href: '#about' },
      { label: 'Contact', href: '#contact' },
      { label: 'Admin', to: '/admin/login' },
    ],
  },
]

function NavLink({ item, className }) {
  if (item.to && !item.to.startsWith('#')) {
    return (
      <Link to={item.to} className={className}>
        {item.label}
        {item.dropdown && <FiChevronDown className="header__dropdown-icon" size={14} />}
      </Link>
    )
  }
  return (
    <a href={item.href || item.to || '#'} className={className}>
      {item.label}
      {item.dropdown && <FiChevronDown className="header__dropdown-icon" size={14} />}
    </a>
  )
}

function Header() {
  const [mobileOpen, setMobileOpen] = useState(false)
  const [openDropdown, setOpenDropdown] = useState(null)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [isAdmin, setIsAdmin] = useState(false)
  const userMenuRef = useRef(null)
  const location = useLocation()
  const navigate = useNavigate()
  const { cartCount, setIsCartOpen } = useCart()
  const { currentUser, logout } = useAuth()

  useEffect(() => {
    setIsAdmin(sessionStorage.getItem('adminAuth') === 'true')
  }, [location])

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) {
        setUserMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const toggleDropdown = (label) => {
    setOpenDropdown(openDropdown === label ? null : label)
  }

  const isActive = (link) => {
    if (link.to && !link.to.startsWith('#')) {
      return location.pathname === link.to
    }
    return false
  }

  const handleSwitchToAdmin = () => {
    setUserMenuOpen(false)
    navigate('/admin/products')
  }

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth')
    setUserMenuOpen(false)
    setIsAdmin(false)
    logout()
    navigate('/login')
  }

  return (
    <header className="header" id="header">
      <div className="header__inner container">
        {/* Nav Left */}
        <nav className="header__nav">
          <button
            className="header__mobile-toggle"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <FiX size={24} /> : <FiMenu size={24} />}
          </button>

          <ul className={`header__nav-list ${mobileOpen ? 'header__nav-list--open' : ''}`}>
            {navLinks.map((link) => (
              <li
                key={link.label}
                className={`header__nav-item ${link.dropdown ? 'header__nav-item--dropdown' : ''}`}
                onMouseEnter={() => link.dropdown && setOpenDropdown(link.label)}
                onMouseLeave={() => link.dropdown && setOpenDropdown(null)}
              >
                {link.dropdown ? (
                  <a
                    href="#"
                    className={`header__nav-link`}
                    onClick={(e) => {
                      e.preventDefault()
                      toggleDropdown(link.label)
                    }}
                  >
                    {link.label}
                    <FiChevronDown className="header__dropdown-icon" size={14} />
                  </a>
                ) : (
                  <NavLink
                    item={link}
                    className={`header__nav-link ${isActive(link) ? 'header__nav-link--active' : ''}`}
                  />
                )}
                {link.dropdown && openDropdown === link.label && (
                  <ul className="header__dropdown">
                    {link.children.map((child) => (
                      <li key={child.label}>
                        {child.to && !child.to.startsWith('#') ? (
                          <Link to={child.to} className="header__dropdown-link">
                            {child.label}
                          </Link>
                        ) : (
                          <a href={child.href || child.to || '#'} className="header__dropdown-link">
                            {child.label}
                          </a>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </nav>

        {/* Logo Center */}
        <Link to="/" className="header__logo">
          <svg className="header__logo-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 2C6.48 2 2 6 2 10c0 3 2 5.5 5 7v5h10v-5c3-1.5 5-4 5-7 0-4-4.48-8-10-8z" />
            <path d="M12 2v10" />
            <path d="M8 6c2 2 6 2 8 0" />
          </svg>
          <span>Aether</span>
        </Link>

        {/* Actions Right */}
        <div className="header__actions">
          <button className="header__action-btn" aria-label="Search" id="search-btn">
            <FiSearch size={20} />
          </button>
          <button 
            className="header__action-btn header__cart-btn" 
            aria-label="Cart" 
            id="cart-btn"
            onClick={() => setIsCartOpen(true)}
          >
            <FiShoppingCart size={20} />
            <span className="header__cart-count">{cartCount}</span>
          </button>

          {currentUser || isAdmin ? (
            <div className="header__user-menu" ref={userMenuRef}>
              <button
                className="header__user-trigger"
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                id="user-profile-btn"
              >
                <div className="header__user-avatar">
                  <img src={currentUser?.anh_dai_dien || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=faces"} alt="User" />
                </div>
                <span className="header__user-name">{currentUser?.ho_ten || 'Admin'}</span>
                <FiChevronDown size={14} className={`header__user-chevron ${userMenuOpen ? 'header__user-chevron--open' : ''}`} />
              </button>

              {userMenuOpen && (
                <div className="header__user-dropdown">
                  <div className="header__user-dropdown-header">
                    <div className="header__user-dropdown-avatar">
                      <img src={currentUser?.anh_dai_dien || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=80&h=80&fit=crop&crop=faces"} alt="User" />
                    </div>
                    <div>
                      <div className="header__user-dropdown-name">{currentUser?.ho_ten || 'Admin'}</div>
                      <div className="header__user-dropdown-email">{currentUser?.email || 'admin@aether.com'}</div>
                    </div>
                  </div>
                  <div className="header__user-dropdown-divider"></div>
                  <button className="header__user-dropdown-item" onClick={() => setUserMenuOpen(false)}>
                    <FiUser size={16} />
                    <span>Tài khoản của tôi</span>
                  </button>
                  <button className="header__user-dropdown-item" onClick={() => setUserMenuOpen(false)}>
                    <FiShoppingBag size={16} />
                    <span>Đơn hàng của tôi</span>
                  </button>
                  <button className="header__user-dropdown-item" onClick={() => setUserMenuOpen(false)}>
                    <FiHeart size={16} />
                    <span>Yêu thích</span>
                  </button>
                  {(isAdmin || currentUser?.vai_tro === 'Admin Tổng' || currentUser?.vai_tro === 'Admin') && (
                    <>
                      <div className="header__user-dropdown-divider"></div>
                      <button className="header__user-dropdown-item header__user-dropdown-item--highlight" onClick={handleSwitchToAdmin}>
                        <FiRefreshCw size={16} />
                        <span>Trang quản trị (Admin)</span>
                      </button>
                    </>
                  )}
                  <div className="header__user-dropdown-divider"></div>
                  <button className="header__user-dropdown-item header__user-dropdown-item--danger" onClick={handleLogout}>
                    <FiLogOut size={16} />
                    <span>Đăng xuất</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <>
              <Link to="/login" className="header__btn header__btn--outline" id="login-btn">Login</Link>
              <Link to="/register" className="header__btn header__btn--solid" id="register-btn">Register</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}

export default Header
