import React, { useState } from 'react'
import { INITIAL_PRODUCTS, PLANT_TYPES, UNITS } from '../data/testData'
import ProductForm from './ProductForm'
import './components.css'

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const ProductsPage = () => {
  const [products, setProducts] = useState(INITIAL_PRODUCTS)
  const [searchQuery, setSearchQuery] = useState('')
  const [filterType, setFilterType] = useState('Tất cả')
  const [modal, setModal] = useState({ open: false, mode: 'add', product: null })
  const [toast, setToast] = useState(null)
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const showToast = (message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }

  // Filter
  const filtered = products.filter(p => {
    const matchSearch = !searchQuery ||
      p.ProductName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.ProductType.toLowerCase().includes(searchQuery.toLowerCase())
    const matchType = filterType === 'Tất cả' || p.ProductType === filterType
    return matchSearch && matchType
  })

  // CRUD handlers
  const handleAdd = () => {
    setModal({
      open: true, mode: 'add',
      product: {
        id: null, ProductName: '', ProductType: PLANT_TYPES[0],
        Price: 0, Quantity: 0, Unit: UNITS[0],
        PathImage: '', Description: '', Status: 'Đang bán',
        CreateDate: new Date().toISOString().split('T')[0],
        UpdateDate: new Date().toISOString().split('T')[0],
      }
    })
  }

  const handleEdit = (product) => {
    setModal({ open: true, mode: 'edit', product: { ...product } })
  }

  const handleView = (product) => {
    setModal({ open: true, mode: 'view', product })
  }

  const handleSave = (data) => {
    if (modal.mode === 'add') {
      const newProduct = {
        ...data,
        id: Date.now(),
        CreateDate: new Date().toISOString().split('T')[0],
        UpdateDate: new Date().toISOString().split('T')[0],
      }
      setProducts(prev => [newProduct, ...prev])
      showToast('🌱 Đã thêm cây mới thành công!')
    } else {
      setProducts(prev => prev.map(p =>
        p.id === data.id ? { ...data, UpdateDate: new Date().toISOString().split('T')[0] } : p
      ))
      showToast('✏️ Đã cập nhật sản phẩm!')
    }
    setModal({ open: false, mode: 'add', product: null })
  }

  const handleDeleteConfirm = (product) => {
    setDeleteConfirm(product)
  }

  const handleDelete = () => {
    setProducts(prev => prev.filter(p => p.id !== deleteConfirm.id))
    showToast('🗑️ Đã xóa sản phẩm!')
    setDeleteConfirm(null)
  }

  const allTypes = ['Tất cả', ...PLANT_TYPES]

  return (
    <div className="page-content">
      {/* Search & Add */}
      <div className="products-toolbar animate-fade-in">
        <div className="search-box glass-panel">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="8"></circle>
            <line x1="21" y1="21" x2="16.65" y2="16.65"></line>
          </svg>
          <input
            type="text"
            placeholder="Tìm cây cảnh..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button className="search-clear" onClick={() => setSearchQuery('')}>
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          )}
        </div>
        <button className="add-btn" onClick={handleAdd}>
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line>
          </svg>
        </button>
      </div>

      {/* Filter Chips */}
      <div className="filter-chips hide-scrollbar animate-fade-in">
        {allTypes.map(type => (
          <button
            key={type}
            className={`filter-chip ${filterType === type ? 'filter-chip--active' : ''}`}
            onClick={() => setFilterType(type)}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Stats Row */}
      <div className="products-stats animate-fade-in">
        <span className="products-stats__count">
          <strong>{filtered.length}</strong> sản phẩm
        </span>
        <span className="products-stats__detail">
          {products.filter(p => p.Quantity === 0).length} hết hàng
          · {products.filter(p => p.Quantity > 0 && p.Quantity < 20).length} sắp hết
        </span>
      </div>

      {/* Product List */}
      {filtered.length === 0 ? (
        <div className="empty-state animate-fade-in">
          <div className="empty-state__icon">🌵</div>
          <div className="empty-state__title">Không tìm thấy cây nào</div>
          <div className="empty-state__text">Thử thay đổi từ khóa hoặc thêm sản phẩm mới</div>
          <button className="empty-state__btn" onClick={handleAdd}>+ Thêm cây mới</button>
        </div>
      ) : (
        <div className="product-list">
          {filtered.map((product, i) => (
            <div
              key={product.id}
              className="product-card glass-panel animate-slide-up"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              <div className="product-card__img-wrap">
                {product.PathImage ? (
                  <img src={product.PathImage} alt={product.ProductName} className="product-card__img" />
                ) : (
                  <div className="product-card__img-placeholder">🌿</div>
                )}
                <div className={`product-card__status-dot ${product.Quantity === 0 ? 'dot-danger' : product.Quantity < 20 ? 'dot-warn' : 'dot-ok'}`}></div>
              </div>

              <div className="product-card__info">
                <div className="product-card__type">{product.ProductType}</div>
                <div className="product-card__name">{product.ProductName}</div>
                <div className="product-card__price">{formatPrice(product.Price)}</div>
                <div className={`product-card__qty ${product.Quantity === 0 ? 'qty-danger' : product.Quantity < 20 ? 'qty-warn' : ''}`}>
                  {product.Quantity === 0 ? 'Hết hàng' : `🪣 ${product.Quantity} ${product.Unit}`}
                </div>
              </div>

              <div className="product-card__actions">
                <button className="action-icon-btn action-view" onClick={() => handleView(product)} title="Xem chi tiết">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                    <circle cx="12" cy="12" r="3"></circle>
                  </svg>
                </button>
                <button className="action-icon-btn action-edit" onClick={() => handleEdit(product)} title="Chỉnh sửa">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
                    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
                  </svg>
                </button>
                <button className="action-icon-btn action-delete" onClick={() => handleDeleteConfirm(product)} title="Xóa">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="3 6 5 6 21 6"></polyline>
                    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path>
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form */}
      {modal.open && (
        <ProductForm
          product={modal.product}
          mode={modal.mode}
          onSave={handleSave}
          onClose={() => setModal({ open: false, mode: 'add', product: null })}
        />
      )}

      {/* Delete Confirm */}
      {deleteConfirm && (
        <div className="modal-overlay" onClick={() => setDeleteConfirm(null)}>
          <div className="confirm-modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="confirm-modal__icon">🗑️</div>
            <div className="confirm-modal__title">Xóa sản phẩm?</div>
            <div className="confirm-modal__text">
              Bạn có chắc muốn xóa <strong>"{deleteConfirm.ProductName}"</strong>? Hành động này không thể hoàn tác.
            </div>
            <div className="confirm-modal__actions">
              <button className="confirm-btn confirm-btn--cancel" onClick={() => setDeleteConfirm(null)}>Hủy</button>
              <button className="confirm-btn confirm-btn--danger" onClick={handleDelete}>Xóa</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div className={`toast-msg ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}>
          {toast.message}
        </div>
      )}
    </div>
  )
}

export default ProductsPage
