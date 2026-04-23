import { useState, useMemo, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import Header from '../../components/Header/Header'
import Footer from '../../components/Footer/Footer'
import { FiChevronLeft, FiChevronRight, FiSearch, FiStar, FiPlus } from 'react-icons/fi'
import { useCart } from '../../context/CartContext'
import './Products.css'
import '../../components/FeaturedProducts/FeaturedProducts.css'

const API = 'http://localhost:5000'

const PLANT_CATEGORIES = ['Indoor Plants', 'Outdoor Plants', 'Succulents']
const ACCESSORY_CATEGORIES = ['Pots & Planters', 'Plant Care', 'Seeds & Bulbs']

const CATEGORY_MAPPING = {
  'Indoor Plants': 'Cây Trong Nhà',
  'Outdoor Plants': 'Cây Ngoài Trời',
  'Succulents': 'Sen Đá & Xương Rồng',
  'Plant Care': 'Chăm Sóc Cây',
  'Pots & Planters': 'Chậu & Bình Hoa',
  'Seeds & Bulbs': 'Hạt Giống & Củ',
}

const BADGE_CLASS = {
  'Bán chạy': 'bestseller',
  'Phổ biến': 'popular',
  'Mới': 'new',
  'Giảm giá': 'sale',
}

const formatVND = (n) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

function Products() {
  const location = useLocation()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const { addToCart } = useCart()
  const [activeCategory, setActiveCategory] = useState(location.state?.category || 'All Products')
  const [sortOption, setSortOption] = useState('popular')
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const ITEMS_PER_PAGE = 9

  useEffect(() => {
    setLoading(true)
    fetch(`${API}/api/san-pham`)
      .then((r) => {
        if (!r.ok) throw new Error('Lỗi kết nối API')
        return r.json()
      })
      .then((data) => setProducts(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (location.state?.category) {
      setActiveCategory(location.state.category)
    } else {
      setActiveCategory('All Products')
    }
  }, [location.state?.category])

  const handleCategoryChange = (category) => {
    setActiveCategory(category)
    setCurrentPage(1)
  }

  // Filter & Sort, dùng tên trường khớp với Database
  const processedProducts = useMemo(() => {
    let filtered = products.filter(p =>
      (activeCategory === 'All Products' || (p.category && p.category.trim() === CATEGORY_MAPPING[activeCategory])) &&
      p.ten_san_pham.toLowerCase().includes(searchQuery.toLowerCase())
    )
    switch (sortOption) {
      case 'price-asc':  filtered.sort((a, b) => a.gia_ban - b.gia_ban); break
      case 'price-desc': filtered.sort((a, b) => b.gia_ban - a.gia_ban); break
      case 'newest':     filtered.sort((a, b) => b.id - a.id); break
      case 'popular':    
      default:
        filtered.sort((a, b) => (b.diem_danh_gia_tb || 0) - (a.diem_danh_gia_tb || 0))
        break
    }
    return filtered
  }, [products, activeCategory, sortOption, searchQuery])

  // Tính toán số lượng sản phẩm cho mỗi danh mục
  const categoryCounts = useMemo(() => {
    const counts = { 'All Products': products.length }
    products.forEach(p => {
      if (p.category) {
        const cat = p.category.trim()
        counts[cat] = (counts[cat] || 0) + 1
      }
    })
    return counts
  }, [products])

  const totalPages = Math.ceil(processedProducts.length / ITEMS_PER_PAGE)
  const startIndex = (currentPage - 1) * ITEMS_PER_PAGE
  const currentProducts = processedProducts.slice(startIndex, startIndex + ITEMS_PER_PAGE)

  const handlePrevPage = () => {
    setCurrentPage(prev => Math.max(prev - 1, 1))
    window.scrollTo({ top: 300, behavior: 'smooth' })
  }

  const handleNextPage = () => {
    setCurrentPage(prev => Math.min(prev + 1, totalPages))
    window.scrollTo({ top: 300, behavior: 'smooth' })
  }

  return (
    <>
      <Header />
      <main className="products-page">
        <div className="products-hero">
          <div className="container">
            <h1 className="products-hero__title">Our Shop</h1>
            <p className="products-hero__subtitle">Find the perfect plant for every space and lifestyle</p>
          </div>
        </div>

        <div className="container products-layout">
          {/* Sidebar */}
          <aside className="products-sidebar">
            <div className="products-sidebar__search">
              <input 
                type="text" 
                placeholder="Search products..." 
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  setCurrentPage(1)
                }}
              />
              <FiSearch className="products-sidebar__search-icon" />
            </div>

            <button 
              className={`products-sidebar__btn products-sidebar__btn--all ${activeCategory === 'All Products' ? 'products-sidebar__btn--active' : ''}`}
              onClick={() => handleCategoryChange('All Products')}
            >
              <span>All Products</span>
              <span className="products-sidebar__btn-count">{categoryCounts['All Products'] || 0}</span>
            </button>

            <div className="products-sidebar__group">
              <h4 className="products-sidebar__group-title">Plants</h4>
              <ul className="products-sidebar__list">
                {PLANT_CATEGORIES.map(category => (
                  <li key={category}>
                    <button 
                      className={`products-sidebar__btn ${activeCategory === category ? 'products-sidebar__btn--active' : ''}`}
                      onClick={() => handleCategoryChange(category)}
                    >
                      <span>{category}</span>
                      <span className="products-sidebar__btn-count">
                        {categoryCounts[CATEGORY_MAPPING[category]] || 0}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="products-sidebar__group">
              <h4 className="products-sidebar__group-title">Pots & Care</h4>
              <ul className="products-sidebar__list">
                {ACCESSORY_CATEGORIES.map(category => (
                  <li key={category}>
                    <button 
                      className={`products-sidebar__btn ${activeCategory === category ? 'products-sidebar__btn--active' : ''}`}
                      onClick={() => handleCategoryChange(category)}
                    >
                      <span>{category}</span>
                      <span className="products-sidebar__btn-count">
                        {categoryCounts[CATEGORY_MAPPING[category]] || 0}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </aside>

          {/* Main Grid */}
          <div className="products-main">
            <div className="products-main__header">
              <div className="products-main__header-title">
                <h2>{activeCategory}</h2>
                <span className="products-main__count">{processedProducts.length} results</span>
              </div>
              
              <div className="products-sort-wrapper">
                <label htmlFor="sort">Sort by:</label>
                <select 
                  id="sort" 
                  className="products-sort-select"
                  value={sortOption}
                  onChange={(e) => {
                    setSortOption(e.target.value)
                    setCurrentPage(1)
                  }}
                >
                  <option value="popular">Popularity</option>
                  <option value="newest">New Arrivals</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '80px 0', color: '#888', gridColumn: '1/-1' }}>
                <p style={{ fontSize: 18 }}>⏳ Đang tải sản phẩm từ database...</p>
              </div>
            ) : error ? (
              <div style={{ textAlign: 'center', padding: '60px', color: '#e53e3e' }}>
                <p>❌ Lỗi: {error}</p>
                <p style={{ fontSize: 13, marginTop: 8 }}>Kiểm tra lại backend http://localhost:5000</p>
              </div>
            ) : processedProducts.length > 0 ? (
              <>
                <div className="featured__grid products-grid-override">
                  {currentProducts.map((product, index) => (
                    <div
                      key={product.id}
                      className="product-card"
                      style={{ animationDelay: `${(index % 4) * 0.1}s` }}
                    >
                      <div className="product-card__image-wrapper">
                        {product.nhan_san_pham && (
                          <span className={`product-card__badge product-card__badge--${BADGE_CLASS[product.nhan_san_pham] || 'new'}`}>
                            {product.nhan_san_pham}
                          </span>
                        )}
                        <img
                          src={product.anh_bia || `https://placehold.co/300x300/e8f5e9/4caf50?text=${encodeURIComponent(product.ten_san_pham)}`}
                          alt={product.ten_san_pham}
                          className="product-card__image"
                        />
                        <button 
                          className="product-card__quick-add" 
                          aria-label={`Thêm ${product.ten_san_pham} vào giỏ`}
                          onClick={() => addToCart(product)}
                        >
                          <FiPlus size={20} />
                        </button>
                      </div>
                      <div className="product-card__info">
                        <span className="product-card__category">{product.category}</span>
                        <h3 className="product-card__name">{product.ten_san_pham}</h3>
                        <div className="product-card__rating">
                          <div className="product-card__stars">
                            {[...Array(5)].map((_, i) => (
                              <FiStar
                                key={i}
                                size={12}
                                className={`product-card__star ${i < Math.floor(product.diem_danh_gia_tb || 0) ? 'product-card__star--filled' : ''}`}
                              />
                            ))}
                          </div>
                          <span className="product-card__reviews">({product.tong_luot_danh_gia || 0})</span>
                        </div>
                        <div className="product-card__price-row">
                          <span className="product-card__price">
                            {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.gia_ban)}
                          </span>
                          {product.gia_cu && (
                            <span className="product-card__old-price">
                              {new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(product.gia_cu)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="products-pagination">
                    <button 
                      className="products-pagination__btn" 
                      onClick={handlePrevPage}
                      disabled={currentPage === 1}
                    >
                      <FiChevronLeft size={20} />
                    </button>
                    <div className="products-pagination__info">
                      Trang <strong>{currentPage}</strong> / {totalPages}
                    </div>
                    <button 
                      className="products-pagination__btn" 
                      onClick={handleNextPage}
                      disabled={currentPage === totalPages}
                    >
                      <FiChevronRight size={20} />
                    </button>
                  </div>
                )}
              </>
            ) : (
              <div className="products-empty">
                <p>No products found in this category.</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

export default Products
