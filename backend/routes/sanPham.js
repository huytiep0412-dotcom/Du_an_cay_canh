const express = require('express')
const router = express.Router()
const { query, sql } = require('../db')

// GET /api/san-pham - Lấy tất cả sản phẩm (bao gồm mọi trạng thái cho Admin)
router.get('/', async (req, res) => {
  const { admin } = req.query // /api/san-pham?admin=1 để lấy cả ẩn/hết hàng
  try {
    const whereClause = admin ? '' : `WHERE s.trang_thai NOT IN (N'Ẩn', N'Hết hàng')`
    const result = await query(`
      SELECT 
        s.id, s.ten_san_pham, s.duong_dan_seo, s.ma_sku,
        s.chat_lieu_chau, s.don_vi, s.nhan_san_pham,
        s.gia_ban, s.gia_cu, s.gia_nhap,
        s.so_luong_kho, s.so_luong_toi_thieu, s.trang_thai,
        s.diem_danh_gia_tb, s.tong_luot_danh_gia,
        s.mo_ta, s.huong_dan_cham_soc,
        s.ngay_tao, s.ngay_cap_nhat,
        d.ten_danh_muc AS category,
        (SELECT TOP 1 duong_dan_anh FROM AnhSanPham 
         WHERE id_san_pham = s.id AND la_anh_chinh = 1) AS anh_bia
      FROM SanPham s
      LEFT JOIN DanhMuc d ON s.id_danh_muc = d.id
      ${whereClause}
      ORDER BY s.id DESC
    `)
    res.json(result.recordset)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Lỗi lấy danh sách sản phẩm' })
  }
})

// GET /api/san-pham/:id - Lấy 1 sản phẩm
router.get('/:id', async (req, res) => {
  try {
    const result = await query(`
      SELECT s.*, d.ten_danh_muc AS category,
        (SELECT TOP 1 duong_dan_anh FROM AnhSanPham WHERE id_san_pham = s.id AND la_anh_chinh = 1) AS anh_bia
      FROM SanPham s
      LEFT JOIN DanhMuc d ON s.id_danh_muc = d.id
      WHERE s.id = @id
    `, { id: req.params.id })
    if (!result.recordset.length) return res.status(404).json({ error: 'Không tìm thấy sản phẩm' })
    res.json(result.recordset[0])
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy sản phẩm' })
  }
})

// POST /api/san-pham - Thêm sản phẩm mới
router.post('/', async (req, res) => {
  const {
    ten_san_pham, ma_sku, id_danh_muc,
    gia_ban, gia_cu, gia_nhap,
    chat_lieu_chau, don_vi, nhan_san_pham,
    so_luong_kho, so_luong_toi_thieu, mo_ta,
    anh_bia  // URL ảnh (nếu có)
  } = req.body

  if (!ten_san_pham || gia_ban === undefined || gia_ban === null) {
    return res.status(400).json({ error: 'Tên sản phẩm và giá bán là bắt buộc!' })
  }

  // Tự tạo slug SEO từ tên + timestamp để tránh trùng
  const slug = ten_san_pham
    .toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-') + '-' + Date.now()

  // Tự tạo SKU nếu không truyền lên
  const sku = ma_sku || 'SP' + Date.now()

  try {
    const result = await query(`
      INSERT INTO SanPham 
        (ten_san_pham, duong_dan_seo, ma_sku, id_danh_muc,
         gia_ban, gia_cu, gia_nhap,
         chat_lieu_chau, don_vi, nhan_san_pham,
         so_luong_kho, so_luong_toi_thieu, mo_ta, trang_thai)
      OUTPUT INSERTED.id
      VALUES 
        (@ten_san_pham, @slug, @sku, @id_danh_muc,
         @gia_ban, @gia_cu, @gia_nhap,
         @chat_lieu_chau, @don_vi, @nhan_san_pham,
         @so_luong_kho, @so_luong_toi_thieu, @mo_ta, N'Đang bán')
    `, {
      ten_san_pham,
      slug,
      sku,
      id_danh_muc: id_danh_muc ? parseInt(id_danh_muc) : null,
      gia_ban: Number(gia_ban),
      gia_cu: gia_cu ? Number(gia_cu) : null,
      gia_nhap: gia_nhap ? Number(gia_nhap) : 0,
      chat_lieu_chau: chat_lieu_chau || null,
      don_vi: don_vi || 'Chậu',
      nhan_san_pham: nhan_san_pham || null,
      so_luong_kho: parseInt(so_luong_kho) || 0,
      so_luong_toi_thieu: parseInt(so_luong_toi_thieu) || 5,
      mo_ta: mo_ta || '',
    })

    const newId = result.recordset[0].id

    // Nếu có ảnh bìa → INSERT vào AnhSanPham
    if (anh_bia) {
      await query(`
        INSERT INTO AnhSanPham (id_san_pham, duong_dan_anh, la_anh_chinh)
        VALUES (@id, @url, 1)
      `, { id: newId, url: anh_bia })
    }

    res.status(201).json({ message: 'Thêm sản phẩm thành công!', id: newId })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message || 'Lỗi thêm sản phẩm' })
  }
})

// PUT /api/san-pham/:id - Cập nhật sản phẩm
router.put('/:id', async (req, res) => {
  const {
    ten_san_pham, gia_ban, gia_cu, gia_nhap,
    so_luong_kho, so_luong_toi_thieu,
    trang_thai, nhan_san_pham,
    chat_lieu_chau, don_vi, mo_ta,
    anh_bia  // URL ảnh mới (nếu muốn cập nhật)
  } = req.body

  try {
    await query(`
      UPDATE SanPham SET
        ten_san_pham     = ISNULL(@ten_san_pham, ten_san_pham),
        gia_ban          = ISNULL(@gia_ban, gia_ban),
        gia_cu           = @gia_cu,
        gia_nhap         = ISNULL(@gia_nhap, gia_nhap),
        so_luong_kho     = ISNULL(@so_luong_kho, so_luong_kho),
        so_luong_toi_thieu = ISNULL(@so_luong_toi_thieu, so_luong_toi_thieu),
        trang_thai       = ISNULL(@trang_thai, trang_thai),
        nhan_san_pham    = @nhan_san_pham,
        chat_lieu_chau   = ISNULL(@chat_lieu_chau, chat_lieu_chau),
        don_vi           = ISNULL(@don_vi, don_vi),
        mo_ta            = ISNULL(@mo_ta, mo_ta),
        ngay_cap_nhat    = GETDATE()
      WHERE id = @id
    `, {
      ten_san_pham: ten_san_pham || null,
      gia_ban: gia_ban !== undefined ? Number(gia_ban) : null,
      gia_cu: gia_cu ? Number(gia_cu) : null,
      gia_nhap: gia_nhap ? Number(gia_nhap) : null,
      so_luong_kho: so_luong_kho !== undefined ? parseInt(so_luong_kho) : null,
      so_luong_toi_thieu: so_luong_toi_thieu ? parseInt(so_luong_toi_thieu) : null,
      trang_thai: trang_thai || null,
      nhan_san_pham: nhan_san_pham || null,
      chat_lieu_chau: chat_lieu_chau || null,
      don_vi: don_vi || null,
      mo_ta: mo_ta || null,
      id: parseInt(req.params.id),
    })

    // Cập nhật ảnh nếu có truyền URL mới
    if (anh_bia) {
      // Xoá ảnh chính cũ, thêm ảnh mới
      await query(`
        UPDATE AnhSanPham SET la_anh_chinh = 0 WHERE id_san_pham = @id
      `, { id: req.params.id })
      await query(`
        IF EXISTS (SELECT 1 FROM AnhSanPham WHERE id_san_pham = @id AND duong_dan_anh = @url)
          UPDATE AnhSanPham SET la_anh_chinh = 1 WHERE id_san_pham = @id AND duong_dan_anh = @url
        ELSE
          INSERT INTO AnhSanPham (id_san_pham, duong_dan_anh, la_anh_chinh) VALUES (@id, @url, 1)
      `, { id: req.params.id, url: anh_bia })
    }

    res.json({ message: 'Cập nhật thành công!' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message || 'Lỗi cập nhật sản phẩm' })
  }
})

// DELETE /api/san-pham/:id - Xóa sản phẩm
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id)
  try {
    // Xóa ảnh trước (tránh lỗi foreign key nếu không có CASCADE)
    await query(`DELETE FROM AnhSanPham WHERE id_san_pham = @id`, { id })

    // Xóa sản phẩm
    const result = await query(`DELETE FROM SanPham WHERE id = @id`, { id })

    if (result.rowsAffected[0] === 0) {
      return res.status(404).json({ error: 'Không tìm thấy sản phẩm để xóa' })
    }
    res.json({ message: 'Đã xóa sản phẩm!' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: err.message || 'Lỗi xóa sản phẩm' })
  }
})

module.exports = router
