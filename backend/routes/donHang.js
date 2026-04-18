const express = require('express')
const router = express.Router()
const { query } = require('../db')

// GET /api/don-hang - Lấy tất cả đơn hàng (Admin)
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT 
        d.id, d.tong_tien_hang, d.phi_van_chuyen, d.so_tien_giam_gia,
        d.phuong_thuc_thanh_toan, d.trang_thai_thanh_toan, d.trang_thai_don_hang,
        d.dia_chi_giao_hang, d.ngay_dat, d.ngay_cap_nhat,
        n.ho_ten AS ten_khach, n.email, n.so_dien_thoai
      FROM DonHang d
      INNER JOIN NguoiDung n ON d.id_nguoi_dung = n.id
      ORDER BY d.ngay_dat DESC
    `)
    res.json(result.recordset)
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy đơn hàng' })
  }
})

// GET /api/don-hang/:id - Chi tiết 1 đơn
router.get('/:id', async (req, res) => {
  try {
    const don = await query(`SELECT * FROM DonHang WHERE id=@id`, { id: req.params.id })
    const chiTiet = await query(`
      SELECT ct.*, s.ten_san_pham FROM ChiTietDonHang ct
      INNER JOIN SanPham s ON ct.id_san_pham = s.id
      WHERE ct.id_don_hang = @id
    `, { id: req.params.id })
    res.json({ ...don.recordset[0], chi_tiet: chiTiet.recordset })
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy chi tiết đơn hàng' })
  }
})

// POST /api/don-hang - Tạo đơn hàng mới (Khách đặt)
router.post('/', async (req, res) => {
  const { id_nguoi_dung, tong_tien_hang, phi_van_chuyen, phuong_thuc_thanh_toan, dia_chi_giao_hang, items } = req.body
  try {
    const result = await query(`
      INSERT INTO DonHang (id_nguoi_dung, tong_tien_hang, phi_van_chuyen, phuong_thuc_thanh_toan, dia_chi_giao_hang)
      OUTPUT INSERTED.id
      VALUES (@id_nguoi_dung, @tong_tien_hang, @phi_van_chuyen, @phuong_thuc_thanh_toan, @dia_chi_giao_hang)
    `, { id_nguoi_dung, tong_tien_hang, phi_van_chuyen: phi_van_chuyen || 0, phuong_thuc_thanh_toan: phuong_thuc_thanh_toan || 'COD', dia_chi_giao_hang })

    const orderId = result.recordset[0].id
    for (const item of items) {
      await query(`
        INSERT INTO ChiTietDonHang (id_don_hang, id_san_pham, so_luong, gia_don_vi)
        VALUES (@id_don_hang, @id_san_pham, @so_luong, @gia_don_vi)
      `, { id_don_hang: orderId, id_san_pham: item.id_san_pham, so_luong: item.so_luong, gia_don_vi: item.gia_don_vi })
    }
    res.status(201).json({ message: 'Đặt hàng thành công!', id: orderId })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Lỗi tạo đơn hàng' })
  }
})

// PATCH /api/don-hang/:id/trang-thai - Cập nhật trạng thái (Admin)
router.patch('/:id/trang-thai', async (req, res) => {
  const { trang_thai_don_hang } = req.body
  try {
    await query(`
      UPDATE DonHang SET trang_thai_don_hang=@status, ngay_cap_nhat=GETDATE() WHERE id=@id
    `, { status: trang_thai_don_hang, id: req.params.id })
    res.json({ message: 'Cập nhật trạng thái thành công!' })
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật trạng thái' })
  }
})

module.exports = router
