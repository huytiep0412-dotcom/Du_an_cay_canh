import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiCamera, FiAlertCircle } from 'react-icons/fi'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import './Checkout.css'

function Checkout() {
  const navigate = useNavigate()
  const { cartItems, cartTotal, clearCart } = useCart()
  const { currentUser } = useAuth()
  
  const [fullName, setFullName] = useState(currentUser?.ho_ten || '')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('COD') // Giá trị mặc định: COD
  const [loading, setLoading] = useState(false)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [error, setError] = useState(null)

  // THÔNG TIN NGÂN HÀNG CỦA BẠN (Hãy thay đổi ở đây)
  const MY_BANK = {
    BANK_ID: 'MB', // Ví dụ: MB, VCB, ICB...
    ACCOUNT_NO: '0966169294', 
    ACCOUNT_NAME: 'NGUYEN TIEN HUY'
  }

  const formatVND = (n) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

  // Tạo link QR VietQR
  const qrUrl = `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-compact2.png?amount=${cartTotal}&addInfo=Thanh toan don hang Aether&accountName=${encodeURIComponent(MY_BANK.ACCOUNT_NAME)}`

  // Hàm xử lý quét CCCD (OCR)
  const handleOcrUpload = async (e) => {
    const file = e.target.files[0]
    if (!file) return

    setOcrLoading(true)
    setError(null)

    const formData = new FormData()
    formData.append('image', file)

    try {
      const response = await fetch('http://localhost:5000/api/ocr/cccd', {
        method: 'POST',
        body: formData,
        // Lưu ý: Không set Content-Type khi gửi FormData, trình duyệt sẽ tự làm
      })

      const data = await response.json()

      if (data.success) {
        setFullName(data.data.ho_ten || fullName)
        setAddress(data.data.dia_chi || address)
        alert('✨ Đã trích xuất thông tin từ CCCD thành công!')
      } else {
        setError(data.message || 'Không thể đọc được thông tin từ ảnh.')
      }
    } catch (err) {
      console.error('OCR Error:', err)
      setError('Lỗi kết nối khi quét CCCD!')
    } finally {
      setOcrLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!currentUser) {
      alert('Vui lòng đăng nhập để thanh toán!')
      navigate('/login')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch('http://localhost:5000/api/don-hang/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${currentUser.token}`
        },
        body: JSON.stringify({
          cartItems,
          totalAmount: cartTotal,
          ho_ten: fullName,
          dia_chi: `${address} - SĐT: ${phone}`,
          phuong_thuc_thanh_toan: paymentMethod
        })
      })

      const data = await response.json()

      if (data.success) {
        alert('🌿 Đặt hàng thành công! Cảm ơn bạn đã tin tưởng Aether.')
        clearCart()
        navigate('/')
      } else {
        // Hiển thị chi tiết lỗi nếu có để debug
        setError(data.detail ? `${data.message} (${data.detail})` : data.message)
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ!')
    } finally {
      setLoading(false)
    }
  }

  if (cartItems.length === 0) {
    return (
      <div className="checkout-empty">
        <h2>Giỏ hàng của bạn đang trống!</h2>
        <button onClick={() => navigate('/shop')}>Quay lại cửa hàng</button>
      </div>
    )
  }

  return (
    <div className="checkout-page">
      <div className="checkout-container">
        <h1 className="checkout-title">Thanh toán đơn hàng</h1>
        
        <div className="checkout-content">
          <form className="checkout-form" onSubmit={handleSubmit}>
            <section className="checkout-section">
              <div className="checkout-section-header">
                <h3>Thông tin giao hàng</h3>
                <div className="ocr-upload">
                  <input 
                    type="file" 
                    id="cccd-upload" 
                    accept="image/*" 
                    onChange={handleOcrUpload} 
                    hidden 
                  />
                  <label htmlFor="cccd-upload" className={`ocr-btn ${ocrLoading ? 'loading' : ''}`}>
                    <FiCamera size={16} />
                    {ocrLoading ? 'Đang quét...' : 'Quét CCCD'}
                  </label>
                </div>
              </div>

              {error && <div className="checkout-error"><FiAlertCircle /> {error}</div>}
              
              <div className="form-group">
                <label>Họ tên người nhận</label>
                <input 
                  type="text" 
                  placeholder="Nhập họ tên"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label>Số điện thoại</label>
                <input 
                  type="tel" 
                  placeholder="Nhập số điện thoại" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required 
                />
              </div>

              <div className="form-group">
                <label>Địa chỉ nhận hàng</label>
                <textarea 
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                ></textarea>
              </div>
            </section>

            <section className="checkout-section">
              <h3>Phương thức thanh toán</h3>
              <div className="payment-options">
                <label className="payment-option">
                  <input 
                    type="radio" 
                    name="payment" 
                    value="COD" 
                    checked={paymentMethod === 'COD'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Thanh toán khi nhận hàng (COD)</span>
                </label>
                
                <label className="payment-option">
                  <input 
                    type="radio" 
                    name="payment" 
                    value="Chuyển khoản"
                    checked={paymentMethod === 'Chuyển khoản'}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  />
                  <span>Chuyển khoản ngân hàng (VietQR)</span>
                </label>

                {paymentMethod === 'Chuyển khoản' && (
                  <div className="qr-container">
                    <div className="qr-info">
                      <p><strong>Ngân hàng:</strong> {MY_BANK.BANK_ID}</p>
                      <p><strong>Số tài khoản:</strong> {MY_BANK.ACCOUNT_NO}</p>
                      <p><strong>Chủ tài khoản:</strong> {MY_BANK.ACCOUNT_NAME}</p>
                      <p className="qr-hint">Quét mã để thanh toán nhanh chóng</p>
                    </div>
                    <div className="qr-code">
                      <img src={qrUrl} alt="Mã QR Thanh toán" />
                    </div>
                  </div>
                )}
              </div>
            </section>

            <button type="submit" className="btn-place-order" disabled={loading}>
              {loading ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
            </button>
          </form>

          {/* Tóm tắt đơn hàng */}
          <div className="checkout-summary">
            <h3>Tóm tắt đơn hàng</h3>
            <div className="summary-items">
              {cartItems.map(item => (
                <div key={item.id} className="summary-item">
                  <div className="summary-item-info">
                    <span className="summary-item-name">{item.ten_san_pham}</span>
                    <span className="summary-item-qty">x{item.quantity}</span>
                  </div>
                  <span className="summary-item-price">{formatVND(item.gia_ban * item.quantity)}</span>
                </div>
              ))}
            </div>
            <div className="summary-divider"></div>
            <div className="summary-total">
              <span>Tổng cộng:</span>
              <strong>{formatVND(cartTotal)}</strong>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Checkout
