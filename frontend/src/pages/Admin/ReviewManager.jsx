import { useState, useEffect, useCallback } from 'react'
import {
  FiSearch, FiCheck, FiX, FiEye, FiStar,
  FiChevronLeft, FiChevronRight, FiAlertCircle
} from 'react-icons/fi'
import { FaHeart } from 'react-icons/fa'
import '../Admin/ProductManager.css'

const SAMPLE_REVIEWS = [
  { ReviewID: 'RV001', CustomerName: 'Sarah Johnson', Role: 'Interior Designer', Rating: 5, Comment: 'Aether has completely transformed my approach to interior design. The quality of their plants is exceptional, and they arrive in perfect condition every time.', ProductName: 'Monstera Deliciosa', Likes: 124, CreateDate: '2026-03-15' },
  { ReviewID: 'RV002', CustomerName: 'Michael Chen', Role: 'Plant Enthusiast', Rating: 5, Comment: 'I\'ve ordered from many plant shops, but Aether stands out. Their packaging is sustainable, and the care guides they include are incredibly helpful for beginners.', ProductName: 'Kim Tiền', Likes: 98, CreateDate: '2026-03-20' },
  { ReviewID: 'RV003', CustomerName: 'Emma Williams', Role: 'Home Decorator', Rating: 5, Comment: 'The variety of plants available is amazing. I especially love their rare collection. Customer service is top-notch.', ProductName: 'Lan Hồ Điệp', Likes: 76, CreateDate: '2026-04-01' },
  { ReviewID: 'RV004', CustomerName: 'Nguyễn Văn A', Role: 'Khách hàng', Rating: 4, Comment: 'Cây rất đẹp, đóng gói cẩn thận. Giao hàng hơi chậm một chút.', ProductName: 'Trầu Bà Đế Vương', Likes: 45, CreateDate: '2026-04-05' },
  { ReviewID: 'RV005', CustomerName: 'Trần Thị B', Role: 'Khách hàng', Rating: 5, Comment: 'Mua set sen đá về rất xinh, bạn bè ai cũng khen. Sẽ quay lại mua thêm!', ProductName: 'Set Sen Đá Hỗn Hợp', Likes: 67, CreateDate: '2026-04-08' },
  { ReviewID: 'RV006', CustomerName: 'Lê Văn C', Role: 'Khách hàng', Rating: 3, Comment: 'Cây hơi nhỏ so với hình ảnh quảng cáo, nhưng vẫn khỏe mạnh.', ProductName: 'Cây Phát Tài', Likes: 12, CreateDate: '2026-04-09' },
  { ReviewID: 'RV007', CustomerName: 'David Park', Role: 'Landscape Designer', Rating: 5, Comment: 'Excellent quality bonsai! The craftsmanship is outstanding. Perfect for my clients\' gardens.', ProductName: 'Bonsai Tùng La Hán', Likes: 89, CreateDate: '2026-04-10' },
  { ReviewID: 'RV008', CustomerName: 'Phạm Thị D', Role: 'Khách hàng', Rating: 2, Comment: 'Cây bị héo khi nhận, đã liên hệ hỗ trợ và được đổi mới.', ProductName: 'Xương Rồng Mini', Likes: 8, CreateDate: '2026-04-11' },
]

function ReviewManager() {
  const [reviews, setReviews] = useState(() => SAMPLE_REVIEWS.map(r => ({ ...r, Likes: r.Likes ?? Math.floor(Math.random() * 150 + 5) })))
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [perPage] = useState(10)
  const [modal, setModal] = useState({ open: false, review: null })
  const [toast, setToast] = useState(null)

  const showToast = useCallback((msg, type = 'success') => { setToast({ message: msg, type }); setTimeout(() => setToast(null), 3000) }, [])

  const filtered = reviews.filter(r => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return r.CustomerName.toLowerCase().includes(q) || r.ProductName.toLowerCase().includes(q) || r.Comment.toLowerCase().includes(q)
  })

  const totalPages = Math.ceil(filtered.length / perPage)
  const startIdx = (currentPage - 1) * perPage
  const paginated = filtered.slice(startIdx, startIdx + perPage)

  useEffect(() => { setCurrentPage(1) }, [searchQuery])

  const handleLike = (id) => {
    setReviews(prev => prev.map(r => r.ReviewID === id ? { ...r, Likes: r.Likes + 1 } : r))
  }

  const getPageNumbers = () => {
    const pages = []; const max = 5
    let start = Math.max(1, currentPage - Math.floor(max / 2))
    let end = Math.min(totalPages, start + max - 1)
    if (end - start + 1 < max) start = Math.max(1, end - max + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  }

  const renderStars = (rating) => (
    <span style={{ display: 'flex', gap: '2px' }}>
      {[1,2,3,4,5].map(i => (
        <FiStar key={i} size={14} style={{ color: i <= rating ? '#f5c518' : '#ddd', fill: i <= rating ? '#f5c518' : 'none' }} />
      ))}
    </span>
  )

  return (
    <div className="pm">
      <div className="pm-page-header">
        <div className="pm-page-header__left">
          <h1>Quản lý đánh giá</h1>
          <p>Duyệt và quản lý đánh giá sản phẩm từ khách hàng</p>
        </div>
        <div className="pm-page-header__stats">
          <div className="pm-stat-card"><div className="pm-stat-card__value">{reviews.length}</div><div className="pm-stat-card__label">Tổng đánh giá</div></div>
          <div className="pm-stat-card"><div className="pm-stat-card__value">{(reviews.reduce((s, r) => s + r.Rating, 0) / reviews.length).toFixed(1)} <FiStar size={14} style={{ fill: '#f5c518', color: '#f5c518', verticalAlign: 'middle' }} /></div><div className="pm-stat-card__label">Điểm TB</div></div>
          <div className="pm-stat-card"><div className="pm-stat-card__value">{reviews.reduce((s, r) => s + (r.Likes || 0), 0)}</div><div className="pm-stat-card__label">Tổng lượt thích</div></div>
        </div>
      </div>

      <div className="pm-toolbar">
        <div className="pm-toolbar__left">
          <div className="pm-search">
            <FiSearch className="pm-search__icon" size={16} />
            <input type="text" className="pm-search__input" placeholder="Tìm theo khách hàng, sản phẩm..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="pm-table-wrap">
        <div className="pm-table-scroll">
          <table className="pm-table">
            <thead><tr><th>Mã</th><th>Khách hàng</th><th>Sản phẩm</th><th>Điểm</th><th>Nhận xét</th><th>Lượt tương tác</th><th>Ngày</th><th style={{ width: '80px' }}>Thao tác</th></tr></thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr><td colSpan={8}><div className="pm-empty"><FiStar className="pm-empty__icon" size={48} /><div className="pm-empty__title">Không có đánh giá</div></div></td></tr>
              ) : paginated.map(review => (
                <tr key={review.ReviewID}>
                  <td>{review.ReviewID}</td>
                  <td><span className="pm-table__product-name">{review.CustomerName}</span></td>
                  <td>{review.ProductName}</td>
                  <td>{renderStars(review.Rating)}</td>
                  <td style={{ maxWidth: '250px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{review.Comment}</td>
                  <td>
                    <span style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '5px', color: '#e91e63', fontWeight: 600, width: '100%' }}>
                      <FaHeart size={14} color="#e91e63" /> {review.Likes || 0}
                    </span>
                  </td>
                  <td>{review.CreateDate}</td>
                  <td>
                    <div className="pm-table__actions" style={{ justifyContent: 'center' }}>
                      <button className="pm-table__action-btn" title="Xem" onClick={() => setModal({ open: true, review })}><FiEye size={15} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filtered.length > 0 && (
          <div className="pm-pagination">
            <div className="pm-pagination__info">Hiển thị <strong>{startIdx + 1}-{Math.min(startIdx + perPage, filtered.length)}</strong> / <strong>{filtered.length}</strong></div>
            <div className="pm-pagination__controls">
              <button className="pm-pagination__btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}><FiChevronLeft size={16} /></button>
              {getPageNumbers().map(p => <button key={p} className={`pm-pagination__btn ${currentPage === p ? 'pm-pagination__btn--active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>)}
              <button className="pm-pagination__btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}><FiChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      {modal.open && modal.review && (
        <div className="pm-modal-overlay" onClick={() => setModal({ open: false, review: null })}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pm-modal__header">
              <h2 className="pm-modal__title"><FiStar size={18} /> Chi tiết đánh giá</h2>
              <button className="pm-modal__close" onClick={() => setModal({ open: false, review: null })}><FiX size={18} /></button>
            </div>
            <div className="pm-modal__body">
              <div className="pm-detail">
                <div className="pm-detail__item"><span className="pm-detail__label">Khách hàng</span><span className="pm-detail__value">{modal.review.CustomerName}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Vai trò</span><span className="pm-detail__value">{modal.review.Role}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Sản phẩm</span><span className="pm-detail__value">{modal.review.ProductName}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Điểm đánh giá</span><span className="pm-detail__value">{renderStars(modal.review.Rating)} ({modal.review.Rating}/5)</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Lượt tương tác</span><span className="pm-detail__value" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: '#e91e63' }}><FaHeart size={14} /> {modal.review.Likes || 0}</span></div>
                <div className="pm-detail__item pm-detail--full"><span className="pm-detail__label">Nhận xét</span><span className="pm-detail__value">{modal.review.Comment}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Ngày đánh giá</span><span className="pm-detail__value">{modal.review.CreateDate}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`pm-toast pm-toast--${toast.type}`}>{toast.type === 'success' ? <FiCheck size={16} /> : <FiAlertCircle size={16} />}{toast.message}</div>}
    </div>
  )
}

export default ReviewManager
