const express = require('express')
const router = express.Router()
const { query } = require('../db')

// GET /api/nguoi-dung - Lấy danh sách user (Admin)
router.get('/', async (req, res) => {
  try {
    const result = await query(`
      SELECT id, email, ho_ten, so_dien_thoai, vai_tro, dang_hoat_dong, ngay_tao
      FROM NguoiDung ORDER BY ngay_tao DESC
    `)
    res.json(result.recordset)
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy danh sách người dùng' })
  }
})

// POST /api/nguoi-dung/dang-ky - Đăng ký
router.post('/dang-ky', async (req, res) => {
  const { email, mat_khau_hash, ho_ten, so_dien_thoai } = req.body
  try {
    await query(`
      INSERT INTO NguoiDung (email, mat_khau_hash, ho_ten, so_dien_thoai)
      VALUES (@email, @mat_khau_hash, @ho_ten, @so_dien_thoai)
    `, { email, mat_khau_hash, ho_ten, so_dien_thoai: so_dien_thoai || null })
    res.status(201).json({ message: 'Đăng ký thành công!' })
  } catch (err) {
    if (err.message.includes('UNIQUE')) return res.status(400).json({ error: 'Email đã tồn tại!' })
    res.status(500).json({ error: 'Lỗi đăng ký' })
  }
})

// POST /api/nguoi-dung/dang-nhap - Đăng nhập
router.post('/dang-nhap', async (req, res) => {
  const { email, mat_khau_hash } = req.body
  try {
    const result = await query(`
      SELECT id, email, ho_ten, vai_tro, anh_dai_dien 
      FROM NguoiDung 
      WHERE email=@email AND mat_khau_hash=@mat_khau_hash AND dang_hoat_dong=1
    `, { email, mat_khau_hash })
    if (!result.recordset.length) return res.status(401).json({ error: 'Sai email hoặc mật khẩu!' })
    res.json({ message: 'Đăng nhập thành công!', user: result.recordset[0] })
  } catch (err) {
    res.status(500).json({ error: 'Lỗi đăng nhập' })
  }
})

module.exports = router
