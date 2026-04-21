import React, { useState } from 'react'
import { INITIAL_ORDERS } from '../data/testData'
import './components.css'

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const STATUS_CONFIG = {
  'Đang xử lý': { cls: 'status-warning', emoji: '⏳' },
  'Đang giao': { cls: 'status-info', emoji: '🚚' },
  'Đã giao': { cls: 'status-success', emoji: '✅' },
  'Đã hủy': { cls: 'status-danger', emoji: '❌' },
}

const OrdersPage = () => {
  const [orders, setOrders] = useState(INITIAL_ORDERS)
  const [filterStatus, setFilterStatus] = useState('Tất cả')
  const [selectedOrder, setSelectedOrder] = useState(null)

  const statuses = ['Tất cả', 'Đang xử lý', 'Đang giao', 'Đã giao', 'Đã hủy']

  const filtered = orders.filter(o =>
    filterStatus === 'Tất cả' || o.status === filterStatus
  )

  const handleStatusChange = (orderId, newStatus) => {
    setOrders(prev => prev.map(o =>
      o.id === orderId ? { ...o, status: newStatus } : o
    ))
    if (selectedOrder?.id === orderId) {
      setSelectedOrder(prev => ({ ...prev, status: newStatus }))
    }
  }

  const statusCounts = statuses.slice(1).reduce((acc, s) => {
    acc[s] = orders.filter(o => o.status === s).length
    return acc
  }, {})

  return (
    <div className="page-content">
      {/* Summary Row */}
      <div className="order-summary-row animate-fade-in">
        {Object.entries(statusCounts).map(([status, count]) => {
          const cfg = STATUS_CONFIG[status]
          return (
            <div key={status} className={`order-summary-item glass-panel ${cfg.cls}-bg`}>
              <div className="order-summary-emoji">{cfg.emoji}</div>
              <div className="order-summary-count">{count}</div>
              <div className="order-summary-label">{status}</div>
            </div>
          )
        })}
      </div>

      {/* Filter Chips */}
      <div className="filter-chips hide-scrollbar animate-fade-in">
        {statuses.map(s => (
          <button
            key={s}
            className={`filter-chip ${filterStatus === s ? 'filter-chip--active' : ''}`}
            onClick={() => setFilterStatus(s)}
          >
            {s}
            {s !== 'Tất cả' && statusCounts[s] > 0 && (
              <span className="chip-badge">{statusCounts[s]}</span>
            )}
          </button>
        ))}
      </div>

      {/* Orders List */}
      <div className="orders-list">
        {filtered.length === 0 ? (
          <div className="empty-state animate-fade-in">
            <div className="empty-state__icon">📭</div>
            <div className="empty-state__title">Không có đơn hàng</div>
            <div className="empty-state__text">Chưa có đơn hàng nào trong mục này</div>
          </div>
        ) : (
          filtered.map((order, i) => {
            const cfg = STATUS_CONFIG[order.status] || { cls: 'status-muted', emoji: '·' }
            return (
              <div
                key={order.id}
                className="order-card glass-panel animate-slide-up"
                style={{ animationDelay: `${i * 0.05}s` }}
                onClick={() => setSelectedOrder(order)}
              >
                <div className="order-card__top">
                  <span className="order-id">{order.id}</span>
                  <span className={`order-status-badge ${cfg.cls}`}>{cfg.emoji} {order.status}</span>
                </div>
                <div className="order-card__customer">👤 {order.customer}</div>
                <div className="order-card__items">{order.items}</div>
                <div className="order-card__bottom">
                  <span className="order-total">{formatPrice(order.total)}</span>
                  <span className="order-time">{order.time}</span>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Order Detail Modal */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="form-modal glass-panel" onClick={e => e.stopPropagation()}>
            <div className="form-modal__header">
              <div className="form-modal__title">📋 {selectedOrder.id}</div>
              <button className="form-modal__close" onClick={() => setSelectedOrder(null)}>
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <div className="form-modal__body">
              <div className="detail-grid">
                {[
                  ['Khách hàng', selectedOrder.customer],
                  ['Địa chỉ', selectedOrder.address],
                  ['Sản phẩm', selectedOrder.items],
                  ['Tổng tiền', formatPrice(selectedOrder.total)],
                  ['Thời gian', selectedOrder.time],
                ].map(([label, value]) => (
                  <div key={label} className="detail-item detail-item--full">
                    <div className="detail-label">{label}</div>
                    <div className="detail-value">{value}</div>
                  </div>
                ))}
              </div>

              {/* Status Changer */}
              <div className="form-field" style={{ marginTop: '1rem' }}>
                <label className="form-label">Cập nhật trạng thái</label>
                <div className="status-radio-group">
                  {['Đang xử lý', 'Đang giao', 'Đã giao', 'Đã hủy'].map(s => (
                    <label key={s} className={`status-radio ${selectedOrder.status === s ? 'status-radio--active' : ''}`}
                      onClick={() => handleStatusChange(selectedOrder.id, s)}>
                      {STATUS_CONFIG[s].emoji} {s}
                    </label>
                  ))}
                </div>
              </div>

              <div className="form-modal__footer">
                <button className="form-btn form-btn--save" onClick={() => setSelectedOrder(null)}>Xong</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default OrdersPage
