import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiCamera, FiAlertCircle, FiX } from 'react-icons/fi'
import { useCart } from '../../context/CartContext'
import { useAuth } from '../../context/AuthContext'
import './Checkout.css'

function Checkout({ isOpen, onClose, onOrderSuccess }) {
  const navigate = useNavigate()
  const { cartItems, cartTotal, clearCart } = useCart()
  const { currentUser } = useAuth()
  
  const [fullName, setFullName] = useState(currentUser?.ho_ten || '')
  const [address, setAddress] = useState('')
  const [phone, setPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState('COD') 
  const [loading, setLoading] = useState(false)
  const [ocrLoading, setOcrLoading] = useState(false)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      // Tự động lấy thông tin người dùng từ Database
      if (currentUser?.id) {
        fetch(`http://localhost:5000/api/nguoi-dung/profile/${currentUser.id}`)
          .then(res => res.json())
          .then(data => {
            if (data) {
              setFullName(data.ho_ten || currentUser.ho_ten || '')
              setAddress(data.dia_chi || '')
              setPhone(data.so_dien_thoai || '')
            }
          })
          .catch(err => console.error('Lỗi lấy thông tin thanh toán:', err))
      }
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, currentUser])

  if (!isOpen) return null

  const MY_BANK = {
    BANK_ID: 'MB',
    ACCOUNT_NO: '0966169294', 
    ACCOUNT_NAME: 'NGUYEN TIEN HUY'
  }

  const formatVND = (n) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)

  const qrUrl = `https://img.vietqr.io/image/${MY_BANK.BANK_ID}-${MY_BANK.ACCOUNT_NO}-compact2.png?amount=${cartTotal}&addInfo=Thanh toan don hang Aether&accountName=${encodeURIComponent(MY_BANK.ACCOUNT_NAME)}`

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!currentUser) {
      alert('Vui lòng đăng nhập để thanh toán!')
      onClose()
      navigate('/login')
      return
    }

    if (currentUser.la_admin) {
      alert('Tài khoản Quản trị viên (Admin) không được phép thực hiện đặt hàng. Vui lòng sử dụng tài khoản khách hàng!')
      return
    }

    setLoading(true)
    setError(null)

    try {
      let token = sessionStorage.getItem('token')
      if (!token && currentUser?.token) {
        token = currentUser.token
      }

      const response = await fetch('http://localhost:5000/api/don-hang/checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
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
        if (onOrderSuccess) {
          onOrderSuccess()
        } else {
          onClose()
        }
      } else {
        setError(data.detail ? `${data.message} (${data.detail})` : data.message)
      }
    } catch (err) {
      setError('Lỗi kết nối máy chủ!')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="checkout-modal-overlay" onClick={onClose}>
      <div className="checkout-modal-container" onClick={e => e.stopPropagation()}>
        <button className="checkout-close-btn" onClick={onClose}>
          <FiX size={24} />
        </button>

        <div className="checkout-modal-body">
          <h1 className="checkout-title">Thanh toán đơn hàng</h1>
          
          {currentUser?.la_admin && (
            <div className="admin-warning-banner">
              <FiAlertCircle />
              <span>Bạn đang đăng nhập bằng tài khoản <strong>Admin</strong>. Vui lòng đăng xuất và dùng tài khoản khách để đặt hàng.</span>
            </div>
          )}
          
          <div className="checkout-content">
            <form className="checkout-form" onSubmit={handleSubmit}>
              <section className="checkout-section">
                <div className="checkout-section-header">
                  <h3>Thông tin giao hàng</h3>
                </div>

                {error && <div className="checkout-error"><FiAlertCircle /> {error}</div>}
                
                <div className="form-group">
                  <label>Họ tên người nhận</label>
                  <input type="text" placeholder="Nhập họ tên" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>Số điện thoại</label>
                  <input type="tel" placeholder="Nhập số điện thoại" value={phone} onChange={(e) => setPhone(e.target.value)} required />
                </div>

                <div className="form-group">
                  <label>Địa chỉ nhận hàng</label>
                  <textarea placeholder="Số nhà, tên đường, phường/xã, quận/huyện, tỉnh/thành phố" value={address} onChange={(e) => setAddress(e.target.value)} required></textarea>
                </div>
              </section>

              <section className="checkout-section">
                <h3>Phương thức thanh toán</h3>
                <div className="payment-options">
                  <label className="payment-option">
                    <input type="radio" name="payment" value="COD" checked={paymentMethod === 'COD'} onChange={(e) => setPaymentMethod(e.target.value)} />
                    <span>Thanh toán khi nhận hàng (COD)</span>
                  </label>
                  
                  <label className="payment-option">
                    <input type="radio" name="payment" value="Chuyển khoản" checked={paymentMethod === 'Chuyển khoản'} onChange={(e) => setPaymentMethod(e.target.value)} />
                    <span>Chuyển khoản ngân hàng (VietQR)</span>
                  </label>

                  {paymentMethod === 'Chuyển khoản' && (
                    <div className="qr-container">
                      <div className="qr-info">
                        <p><strong>Ngân hàng:</strong> {MY_BANK.BANK_ID}</p>
                        <p><strong>Số tài khoản:</strong> {MY_BANK.ACCOUNT_NO}</p>
                        <p><strong>Chủ tài khoản:</strong> {MY_BANK.ACCOUNT_NAME}</p>
                      </div>
                      <div className="qr-code">
                        <img src={qrUrl} alt="Mã QR" />
                      </div>
                    </div>
                  )}
                </div>
              </section>

              <button type="submit" className="btn-place-order" disabled={loading}>
                {loading ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
              </button>
            </form>

            <div className="checkout-summary">
              <h3>Tóm tắt đơn hàng</h3>
              <div className="summary-items">
                {cartItems.map(item => (
                  <div key={item.id} className="summary-item">
                    <span>{item.ten_san_pham} x{item.quantity}</span>
                    <span>{formatVND(item.gia_ban * item.quantity)}</span>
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
    </div>
  )
}

export default Checkout
