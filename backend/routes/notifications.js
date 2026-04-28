const express = require('express');
const router = express.Router();
const { query } = require('../db');
const { verifyToken } = require('../middleware/authMiddleware');

/**
 * @route   GET /api/notifications
 * @desc    Lấy danh sách thông báo của người dùng hiện tại
 * @access  Private
 */
router.get('/', verifyToken, async (req, res) => {
    try {
        const sql = `
            SELECT * FROM ThongBao 
            WHERE id_nguoi_dung = @id_user 
            ORDER BY ngay_tao DESC
        `;
        const result = await query(sql, { id_user: req.user.id });
        res.json({
            success: true,
            data: result.recordset
        });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
 * @route   PUT /api/notifications/read-all
 * @desc    Đánh dấu tất cả thông báo là đã đọc
 */
router.put('/read-all', verifyToken, async (req, res) => {
    try {
        const sql = 'UPDATE ThongBao SET da_doc = 1 WHERE id_nguoi_dung = @id_user';
        await query(sql, { id_user: req.user.id });
        res.json({ success: true, message: 'Đã đánh dấu tất cả là đã đọc' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

/**
 * @route   PUT /api/notifications/:id/read
 * @desc    Đánh dấu một thông báo là đã đọc
 */
router.put('/:id/read', verifyToken, async (req, res) => {
    try {
        const sql = 'UPDATE ThongBao SET da_doc = 1 WHERE id = @id AND id_nguoi_dung = @id_user';
        await query(sql, { id: req.params.id, id_user: req.user.id });
        res.json({ success: true, message: 'Đã đọc thông báo' });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
});

module.exports = router;
