import React, { useState } from 'react'
import { PLANT_TYPES, UNITS } from '../data/testData'
import './components.css'

const formatPrice = (price) =>
  new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price)

const STATUS_OPTIONS = ['Đang bán', 'Hết hàng', 'Ngừng bán']

const ProductForm = ({ product, mode, onSave, onClose }) => {
  const [form, setForm] = useState({ ...product })
  const [imgError, setImgError] = useState(false)
  const isView = mode === 'view'

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!form.ProductName.trim()) {
      alert('Vui lòng nhập tên sản phẩm!')
      return
    }
    onSave({
      ...form,
      Price: Number(form.Price) || 0,
      Quantity: Number(form.Quantity) || 0,
    })
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="form-modal glass-panel" onClick={e => e.stopPropagation()}>

        {/* Modal Header */}
        <div className="form-modal__header">
          <div className="form-modal__title">
            {mode === 'add' && '🌱 Thêm cây mới'}
            {mode === 'edit' && '✏️ Chỉnh sửa sản phẩm'}
            {mode === 'view' && '🔍 Chi tiết sản phẩm'}
          </div>
          <button className="form-modal__close" onClick={onClose}>
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        {/* Image Preview */}
        {form.PathImage && !imgError ? (
          <div className="form-img-preview">
            <img src={form.PathImage} alt="" onError={() => setImgError(true)} />
          </div>
        ) : (
          <div className="form-img-placeholder">
            <span>🌿</span>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Chưa có ảnh</span>
          </div>
        )}

        {isView ? (
          /* View Mode */
          <div className="form-modal__body">
            <div className="detail-grid">
              {[
                ['Tên sản phẩm', form.ProductName],
                ['Loại', form.ProductType],
                ['Giá bán', formatPrice(form.Price)],
                ['Số lượng', `${form.Quantity} ${form.Unit}`],
                ['Trạng thái', form.Status],
                ['Ngày tạo', form.CreateDate],
                ['Cập nhật', form.UpdateDate],
              ].map(([label, value]) => (
                <div key={label} className="detail-item">
                  <div className="detail-label">{label}</div>
                  <div className="detail-value">{value}</div>
                </div>
              ))}
              {form.Description && (
                <div className="detail-item detail-item--full">
                  <div className="detail-label">Mô tả</div>
                  <div className="detail-value detail-description">{form.Description}</div>
                </div>
              )}
            </div>
            <div className="form-modal__footer">
              <button className="form-btn form-btn--cancel" onClick={onClose}>Đóng</button>
            </div>
          </div>
        ) : (
          /* Add/Edit Mode */
          <form onSubmit={handleSubmit} className="form-modal__body">
            <div className="form-fields">

              {/* Tên sản phẩm */}
              <div className="form-field">
                <label className="form-label">Tên sản phẩm *</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.ProductName}
                  onChange={e => handleChange('ProductName', e.target.value)}
                  placeholder="VD: Monstera Deliciosa"
                  required
                  autoFocus
                />
              </div>

              {/* Row: Loại + Đơn vị */}
              <div className="form-row">
                <div className="form-field">
                  <label className="form-label">Loại cây</label>
                  <select className="form-select" value={form.ProductType} onChange={e => handleChange('ProductType', e.target.value)}>
                    {PLANT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div className="form-field">
                  <label className="form-label">Đơn vị</label>
                  <select className="form-select" value={form.Unit} onChange={e => handleChange('Unit', e.target.value)}>
                    {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
              </div>

              {/* Row: Giá + Số lượng */}
              <div className="form-row">
                <div className="form-field">
                  <label className="form-label">Giá (VNĐ)</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.Price}
                    onChange={e => handleChange('Price', e.target.value)}
                    min="0"
                    placeholder="0"
                  />
                </div>
                <div className="form-field">
                  <label className="form-label">Số lượng</label>
                  <input
                    type="number"
                    className="form-input"
                    value={form.Quantity}
                    onChange={e => handleChange('Quantity', e.target.value)}
                    min="0"
                    placeholder="0"
                  />
                </div>
              </div>

              {/* Trạng thái */}
              <div className="form-field">
                <label className="form-label">Trạng thái</label>
                <div className="status-radio-group">
                  {STATUS_OPTIONS.map(s => (
                    <label key={s} className={`status-radio ${form.Status === s ? 'status-radio--active' : ''}`}>
                      <input type="radio" name="status" value={s} checked={form.Status === s} onChange={() => handleChange('Status', s)} hidden />
                      {s}
                    </label>
                  ))}
                </div>
              </div>

              {/* Ảnh URL */}
              <div className="form-field">
                <label className="form-label">URL ảnh</label>
                <input
                  type="text"
                  className="form-input"
                  value={form.PathImage}
                  onChange={e => { handleChange('PathImage', e.target.value); setImgError(false) }}
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              {/* Mô tả */}
              <div className="form-field">
                <label className="form-label">Mô tả</label>
                <textarea
                  className="form-textarea"
                  value={form.Description}
                  onChange={e => handleChange('Description', e.target.value)}
                  placeholder="Nhập mô tả sản phẩm..."
                  rows={3}
                />
              </div>
            </div>

            {/* Footer */}
            <div className="form-modal__footer">
              <button type="button" className="form-btn form-btn--cancel" onClick={onClose}>Hủy</button>
              <button type="submit" className="form-btn form-btn--save">
                {mode === 'add' ? '🌱 Thêm cây' : '💾 Lưu thay đổi'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}

export default ProductForm
