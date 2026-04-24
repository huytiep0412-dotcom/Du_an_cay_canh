const express = require('express')
const router = express.Router()
const { sql, getPool, query } = require('../db')
const { verifyToken } = require('../middleware/authMiddleware')

// ─────────────────────────────────────────────────
// 1. [ADMIN] GET /api/don-hang - Lấy tất cả đơn hàng
// ─────────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        d.*, n.ho_ten AS ten_khach, n.email
      FROM DonHang d
      INNER JOIN NguoiDung n ON d.id_nguoi_dung = n.id
      ORDER BY d.ngay_dat DESC
    `)
    res.json(result.recordset)
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy danh sách đơn hàng' })
  }
})

// ─────────────────────────────────────────────────
// 1.1 [USER] GET /api/don-hang/my-orders - Lấy đơn hàng của tôi
// ─────────────────────────────────────────────────
router.get('/my-orders', verifyToken, async (req, res) => {
  const userId = parseInt(req.user.id)
  console.log(`[MyOrders] Fetching orders for User ID: ${userId}`)
  try {
    const result = await query(`
      SELECT * FROM DonHang 
      WHERE id_nguoi_dung = @userId 
      ORDER BY ngay_dat DESC
    `, { userId })
    console.log(`[MyOrders] Found ${result.recordset.length} orders for User ID: ${userId}`)
    res.json(result.recordset)
  } catch (err) {
    console.error('[MyOrders Error]:', err.message)
    res.status(500).json({ error: 'Lỗi lấy đơn hàng của bạn' })
  }
})

// ─────────────────────────────────────────────────
// 2. [USER] POST /api/don-hang/checkout
// Xử lý thanh toán đơn hàng với Transaction
// ─────────────────────────────────────────────────
router.post('/checkout', verifyToken, async (req, res) => {
  const { cartItems, totalAmount, dia_chi, phuong_thuc_thanh_toan } = req.body
  const userId = req.user.id

  if (!cartItems || cartItems.length === 0) {
    return res.status(400).json({ success: false, message: 'Giỏ hàng của bạn đang trống!' })
  }

  if (!dia_chi) {
    return res.status(400).json({ success: false, message: 'Vui lòng nhập địa chỉ giao hàng!' })
  }

  const pool = await getPool()
  const transaction = new sql.Transaction(pool)

  try {
    await transaction.begin()

    const orderRequest = new sql.Request(transaction)
    orderRequest.input('userId', sql.Int, userId)
    orderRequest.input('totalAmount', sql.Decimal(18, 2), totalAmount)
    orderRequest.input('address', sql.NVarChar(500), dia_chi)
    orderRequest.input('paymentMethod', sql.NVarChar(50), phuong_thuc_thanh_toan || 'COD')

    const orderResult = await orderRequest.query(`
      INSERT INTO DonHang (id_nguoi_dung, tong_tien_hang, dia_chi_giao_hang, phuong_thuc_thanh_toan, trang_thai_don_hang, ngay_dat)
      OUTPUT INSERTED.id
      VALUES (@userId, @totalAmount, @address, @paymentMethod, N'Chờ xác nhận', GETDATE())
    `)

    const orderId = orderResult.recordset[0].id

    for (const item of cartItems) {
      const itemRequest = new sql.Request(transaction)
      itemRequest.input('orderId', sql.Int, orderId)
      itemRequest.input('productId', sql.Int, item.id)
      itemRequest.input('quantity', sql.Int, item.quantity)
      itemRequest.input('price', sql.Decimal(18, 2), item.gia_ban)

      await itemRequest.query(`
        INSERT INTO ChiTietDonHang (id_don_hang, id_san_pham, so_luong, gia_don_vi)
        VALUES (@orderId, @productId, @quantity, @price)
      `)
    }

    await transaction.commit()

    res.status(201).json({
      success: true,
      message: 'Đặt hàng thành công!',
      orderId
    })

  } catch (err) {
    if (transaction) await transaction.rollback()
    console.error('[Checkout Error]:', err.message)
    res.status(500).json({
      success: false,
      message: 'Lỗi hệ thống khi xử lý thanh toán!',
      detail: err.message
    })
  }
})

// ─────────────────────────────────────────────────
// 3. [ADMIN] PUT /api/don-hang/:id/status - Cập nhật trạng thái
// ─────────────────────────────────────────────────
router.put('/:id/status', async (req, res) => {
  const { status } = req.body
  const id = req.params.id
  console.log(`[Admin] Cập nhật trạng thái đơn hàng ${id} thành: ${status}`)

  try {
    const result = await query(`
      UPDATE DonHang SET trang_thai_don_hang = @status WHERE id = @id
    `, { status, id })

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' })
    }

    res.json({ success: true, message: 'Cập nhật trạng thái thành công' })
  } catch (err) {
    console.error('[Update Status Error]:', err.message)
    res.status(500).json({ error: 'Lỗi cập nhật trạng thái đơn hàng: ' + err.message })
  }
})

module.exports = router
