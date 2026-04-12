import { useState, useEffect, useCallback } from 'react'
import {
  FiSearch, FiCheck, FiX, FiEye, FiTrash2, FiPackage,
  FiChevronLeft, FiChevronRight, FiShoppingBag, FiAlertCircle
} from 'react-icons/fi'
import '../Admin/ProductManager.css'

const STATUSES = ['Chờ xác nhận', 'Đang xử lý', 'Đang giao', 'Đã giao', 'Đã hủy']
const STATUS_COLORS = {
  'Chờ xác nhận': { bg: '#fff3e0', color: '#e65100' },
  'Đang xử lý': { bg: '#e3f2fd', color: '#1565c0' },
  'Đang giao': { bg: '#f3e5f5', color: '#7b1fa2' },
  'Đã giao': { bg: '#e8f5e9', color: '#4caf50' },
  'Đã hủy': { bg: '#fef2f2', color: '#dc2626' },
}

const formatPrice = (price) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const SAMPLE_ORDERS = [
  { OrderID: 'DH001', CustomerName: 'Nguyễn Văn A', Phone: '0901234567', Email: 'vana@email.com', Address: '123 Nguyễn Huệ, Q.1, TP.HCM', Items: 'Monstera Deliciosa x2, Kim Tiền x1', Total: 1250000, Status: 'Đã giao', CreateDate: '2026-04-01', UpdateDate: '2026-04-05' },
  { OrderID: 'DH002', CustomerName: 'Trần Thị B', Phone: '0912345678', Email: 'thib@email.com', Address: '456 Lê Lợi, Q.3, TP.HCM', Items: 'Sen Đá Echeveria x5', Total: 425000, Status: 'Đang giao', CreateDate: '2026-04-05', UpdateDate: '2026-04-09' },
  { OrderID: 'DH003', CustomerName: 'Lê Văn C', Phone: '0923456789', Email: 'vanc@email.com', Address: '789 Hai Bà Trưng, Q.1, TP.HCM', Items: 'Bonsai Tùng La Hán x1', Total: 1200000, Status: 'Chờ xác nhận', CreateDate: '2026-04-08', UpdateDate: '2026-04-08' },
  { OrderID: 'DH004', CustomerName: 'Phạm Thị D', Phone: '0934567890', Email: 'thid@email.com', Address: '321 Phạm Ngũ Lão, Q.1, TP.HCM', Items: 'Lan Hồ Điệp x2', Total: 1500000, Status: 'Đang xử lý', CreateDate: '2026-04-09', UpdateDate: '2026-04-10' },
  { OrderID: 'DH005', CustomerName: 'Hoàng Văn E', Phone: '0945678901', Email: 'vane@email.com', Address: '654 Cách Mạng Tháng 8, Q.10, TP.HCM', Items: 'Cây Phát Tài x1, Lưỡi Hổ x2', Total: 880000, Status: 'Đã giao', CreateDate: '2026-04-02', UpdateDate: '2026-04-07' },
  { OrderID: 'DH006', CustomerName: 'Võ Thị F', Phone: '0956789012', Email: 'thif@email.com', Address: '987 Nguyễn Trãi, Q.5, TP.HCM', Items: 'Set Sen Đá Hỗn Hợp x2', Total: 500000, Status: 'Đã hủy', CreateDate: '2026-04-06', UpdateDate: '2026-04-07' },
  { OrderID: 'DH007', CustomerName: 'Đỗ Văn G', Phone: '0967890123', Email: 'vang@email.com', Address: '159 Võ Văn Tần, Q.3, TP.HCM', Items: 'Trầu Bà Đế Vương x1, Xương Rồng Mini x3', Total: 445000, Status: 'Đang giao', CreateDate: '2026-04-10', UpdateDate: '2026-04-11' },
  { OrderID: 'DH008', CustomerName: 'Bùi Thị H', Phone: '0978901234', Email: 'thih@email.com', Address: '753 Điện Biên Phủ, Bình Thạnh, TP.HCM', Items: 'Cây Bưởi Cảnh x1', Total: 680000, Status: 'Chờ xác nhận', CreateDate: '2026-04-11', UpdateDate: '2026-04-11' },
  { OrderID: 'DH009', CustomerName: 'Ngô Minh I', Phone: '0989012345', Email: 'minhi@email.com', Address: '42 Trần Hưng Đạo, Q.5, TP.HCM', Items: 'Xương Rồng Saguaro x2, Sen Đá Haworthia x3', Total: 1035000, Status: 'Đã giao', CreateDate: '2026-03-28', UpdateDate: '2026-04-02' },
  { OrderID: 'DH010', CustomerName: 'Đinh Thị K', Phone: '0990123456', Email: 'thik@email.com', Address: '18 Nguyễn Thị Minh Khai, Q.1, TP.HCM', Items: 'Hoa Hồng Chậu x3', Total: 600000, Status: 'Đang xử lý', CreateDate: '2026-04-10', UpdateDate: '2026-04-10' },
  { OrderID: 'DH011', CustomerName: 'Lý Văn L', Phone: '0901122334', Email: 'vanl@email.com', Address: '57 Pasteur, Q.3, TP.HCM', Items: 'Cây Cau Tiểu Trâm x1, Dương Xỉ Tổ Chim x2', Total: 640000, Status: 'Đã giao', CreateDate: '2026-03-25', UpdateDate: '2026-03-30' },
  { OrderID: 'DH012', CustomerName: 'Phan Thị M', Phone: '0912233445', Email: 'thim@email.com', Address: '200 Lý Tự Trọng, Q.1, TP.HCM', Items: 'Cây Ớt Kiểng x5', Total: 475000, Status: 'Đang giao', CreateDate: '2026-04-09', UpdateDate: '2026-04-11' },
  { OrderID: 'DH013', CustomerName: 'Trương Văn N', Phone: '0923344556', Email: 'vann@email.com', Address: '88 Nguyễn Du, Q.1, TP.HCM', Items: 'Monstera Deliciosa x1', Total: 450000, Status: 'Đã giao', CreateDate: '2026-03-20', UpdateDate: '2026-03-25' },
  { OrderID: 'DH014', CustomerName: 'Hồ Thanh O', Phone: '0934455667', Email: 'thanho@email.com', Address: '15 Lê Duẩn, Q.1, TP.HCM', Items: 'Rêu Thủy Sinh Java x10, Bucephalandra Mini x5', Total: 725000, Status: 'Chờ xác nhận', CreateDate: '2026-04-11', UpdateDate: '2026-04-11' },
  { OrderID: 'DH015', CustomerName: 'Mai Thị P', Phone: '0945566778', Email: 'thip@email.com', Address: '33 Tôn Đức Thắng, Q.1, TP.HCM', Items: 'Kim Tiền x2', Total: 700000, Status: 'Đã giao', CreateDate: '2026-03-15', UpdateDate: '2026-03-20' },
  { OrderID: 'DH016', CustomerName: 'Dương Văn Q', Phone: '0956677889', Email: 'vanq@email.com', Address: '72 Bùi Viện, Q.1, TP.HCM', Items: 'Cây Chanh Dây x2, Cây Ớt Kiểng x3', Total: 585000, Status: 'Đã hủy', CreateDate: '2026-04-03', UpdateDate: '2026-04-04' },
  { OrderID: 'DH017', CustomerName: 'Cao Thị R', Phone: '0967788990', Email: 'thir@email.com', Address: '111 Nguyễn Văn Cừ, Q.5, TP.HCM', Items: 'Lan Hồ Điệp x1, Hoa Hồng Chậu x1', Total: 950000, Status: 'Đang xử lý', CreateDate: '2026-04-11', UpdateDate: '2026-04-11' },
  { OrderID: 'DH018', CustomerName: 'Vũ Đình S', Phone: '0978899001', Email: 'dinhs@email.com', Address: '29 Lê Thánh Tôn, Q.1, TP.HCM', Items: 'Bonsai Tùng La Hán x1, Cây Phát Tài x1', Total: 1720000, Status: 'Đang giao', CreateDate: '2026-04-07', UpdateDate: '2026-04-10' },
  { OrderID: 'DH019', CustomerName: 'Lê Phương T', Phone: '0989900112', Email: 'phuongt@email.com', Address: '65 Nam Kỳ Khởi Nghĩa, Q.1, TP.HCM', Items: 'Set Sen Đá Hỗn Hợp x3', Total: 750000, Status: 'Đã giao', CreateDate: '2026-03-30', UpdateDate: '2026-04-04' },
  { OrderID: 'DH020', CustomerName: 'Đặng Hải U', Phone: '0990011223', Email: 'haiu@email.com', Address: '48 Đồng Khởi, Q.1, TP.HCM', Items: 'Lưỡi Hổ x3, Xương Rồng Mini x5', Total: 815000, Status: 'Chờ xác nhận', CreateDate: '2026-04-11', UpdateDate: '2026-04-11' },
]

function OrderManager() {
  const [orders, setOrders] = useState(SAMPLE_ORDERS)
  const [searchQuery, setSearchQuery] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const [perPage] = useState(10)
  const [modal, setModal] = useState({ open: false, order: null })
  const [toast, setToast] = useState(null)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const filteredOrders = orders.filter(o => {
    if (!searchQuery) return true
    const q = searchQuery.toLowerCase()
    return o.OrderID.toLowerCase().includes(q) || o.CustomerName.toLowerCase().includes(q) || o.Phone.includes(q)
  })

  const totalPages = Math.ceil(filteredOrders.length / perPage)
  const startIdx = (currentPage - 1) * perPage
  const paginatedOrders = filteredOrders.slice(startIdx, startIdx + perPage)

  useEffect(() => { setCurrentPage(1) }, [searchQuery])

  const handleStatusChange = (orderId, newStatus) => {
    setOrders(prev => prev.map(o => o.OrderID === orderId ? { ...o, Status: newStatus, UpdateDate: new Date().toISOString().split('T')[0] } : o))
    showToast(`Đã cập nhật trạng thái đơn hàng!`)
  }

  const getPageNumbers = () => {
    const pages = []; const max = 5
    let start = Math.max(1, currentPage - Math.floor(max / 2))
    let end = Math.min(totalPages, start + max - 1)
    if (end - start + 1 < max) start = Math.max(1, end - max + 1)
    for (let i = start; i <= end; i++) pages.push(i)
    return pages
  }

  return (
    <div className="pm">
      <div className="pm-page-header">
        <div className="pm-page-header__left">
          <h1>Quản lý đơn hàng</h1>
          <p>Theo dõi và xử lý đơn hàng của khách hàng</p>
        </div>
        <div className="pm-page-header__stats">
          <div className="pm-stat-card"><div className="pm-stat-card__value">{orders.length}</div><div className="pm-stat-card__label">Tổng đơn</div></div>
          <div className="pm-stat-card"><div className="pm-stat-card__value">{orders.filter(o => o.Status === 'Chờ xác nhận').length}</div><div className="pm-stat-card__label">Chờ xử lý</div></div>
        </div>
      </div>

      <div className="pm-toolbar">
        <div className="pm-toolbar__left">
          <div className="pm-search">
            <FiSearch className="pm-search__icon" size={16} />
            <input type="text" className="pm-search__input" placeholder="Tìm theo mã đơn, tên, SĐT..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
        </div>
      </div>

      <div className="pm-table-wrap">
        <div className="pm-table-scroll">
          <table className="pm-table">
            <thead><tr><th>Mã đơn</th><th>Khách hàng</th><th>SĐT</th><th>Sản phẩm</th><th>Tổng tiền</th><th>Trạng thái</th><th>Ngày đặt</th><th style={{ width: '80px' }}>Chi tiết</th></tr></thead>
            <tbody>
              {paginatedOrders.length === 0 ? (
                <tr><td colSpan={8}>
                  <div className="pm-empty"><FiShoppingBag className="pm-empty__icon" size={48} /><div className="pm-empty__title">Không có đơn hàng</div></div>
                </td></tr>
              ) : paginatedOrders.map(order => (
                <tr key={order.OrderID}>
                  <td><span className="pm-table__product-name">{order.OrderID}</span></td>
                  <td>{order.CustomerName}</td>
                  <td>{order.Phone}</td>
                  <td style={{ maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{order.Items}</td>
                  <td><strong>{formatPrice(order.Total)}</strong></td>
                  <td>
                    <select
                      value={order.Status}
                      onChange={(e) => handleStatusChange(order.OrderID, e.target.value)}
                      style={{
                        background: STATUS_COLORS[order.Status]?.bg,
                        color: STATUS_COLORS[order.Status]?.color,
                        border: `1.5px solid ${STATUS_COLORS[order.Status]?.color}40`,
                        padding: '5px 10px',
                        borderRadius: '20px',
                        fontSize: '12px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        outline: 'none',
                        appearance: 'auto',
                      }}
                    >
                      {STATUSES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                  <td>{order.CreateDate}</td>
                  <td>
                    <button className="pm-table__action-btn" title="Xem chi tiết" onClick={() => setModal({ open: true, order })}><FiEye size={15} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredOrders.length > 0 && (
          <div className="pm-pagination">
            <div className="pm-pagination__info">Hiển thị <strong>{startIdx + 1}-{Math.min(startIdx + perPage, filteredOrders.length)}</strong> / <strong>{filteredOrders.length}</strong></div>
            <div className="pm-pagination__controls">
              <button className="pm-pagination__btn" disabled={currentPage === 1} onClick={() => setCurrentPage(p => p - 1)}><FiChevronLeft size={16} /></button>
              {getPageNumbers().map(p => <button key={p} className={`pm-pagination__btn ${currentPage === p ? 'pm-pagination__btn--active' : ''}`} onClick={() => setCurrentPage(p)}>{p}</button>)}
              <button className="pm-pagination__btn" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => p + 1)}><FiChevronRight size={16} /></button>
            </div>
          </div>
        )}
      </div>

      {modal.open && modal.order && (
        <div className="pm-modal-overlay" onClick={() => setModal({ open: false, order: null })}>
          <div className="pm-modal" onClick={(e) => e.stopPropagation()}>
            <div className="pm-modal__header">
              <h2 className="pm-modal__title"><FiPackage size={18} /> Chi tiết đơn hàng {modal.order.OrderID}</h2>
              <button className="pm-modal__close" onClick={() => setModal({ open: false, order: null })}><FiX size={18} /></button>
            </div>
            <div className="pm-modal__body">
              <div className="pm-detail">
                <div className="pm-detail__item"><span className="pm-detail__label">Mã đơn</span><span className="pm-detail__value">{modal.order.OrderID}</span></div>
                <div className="pm-detail__item">
                  <span className="pm-detail__label">Trạng thái</span>
                  <span className="pm-detail__value">
                    <select
                      value={modal.order.Status}
                      onChange={(e) => {
                        handleStatusChange(modal.order.OrderID, e.target.value)
                        setModal(prev => ({ ...prev, order: { ...prev.order, Status: e.target.value, UpdateDate: new Date().toISOString().split('T')[0] } }))
                      }}
                      style={{
                        background: STATUS_COLORS[modal.order.Status]?.bg,
                        color: STATUS_COLORS[modal.order.Status]?.color,
                        border: `1.5px solid ${STATUS_COLORS[modal.order.Status]?.color}40`,
                        padding: '6px 12px',
                        borderRadius: '20px',
                        fontSize: '13px',
                        fontWeight: 600,
                        cursor: 'pointer',
                        outline: 'none',
                      }}
                    >
                      {STATUSES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </span>
                </div>
                <div className="pm-detail__item"><span className="pm-detail__label">Khách hàng</span><span className="pm-detail__value">{modal.order.CustomerName}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Số điện thoại</span><span className="pm-detail__value">{modal.order.Phone}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Email</span><span className="pm-detail__value">{modal.order.Email}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Tổng tiền</span><span className="pm-detail__value" style={{ fontWeight: 700, color: '#4caf50' }}>{formatPrice(modal.order.Total)}</span></div>
                <div className="pm-detail__item pm-detail--full"><span className="pm-detail__label">Địa chỉ</span><span className="pm-detail__value">{modal.order.Address}</span></div>
                <div className="pm-detail__item pm-detail--full"><span className="pm-detail__label">Sản phẩm</span><span className="pm-detail__value">{modal.order.Items}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Ngày đặt</span><span className="pm-detail__value">{modal.order.CreateDate}</span></div>
                <div className="pm-detail__item"><span className="pm-detail__label">Cập nhật</span><span className="pm-detail__value">{modal.order.UpdateDate}</span></div>
              </div>
            </div>
          </div>
        </div>
      )}

      {toast && <div className={`pm-toast pm-toast--${toast.type}`}>{toast.type === 'success' ? <FiCheck size={16} /> : <FiAlertCircle size={16} />}{toast.message}</div>}
    </div>
  )
}

export default OrderManager
