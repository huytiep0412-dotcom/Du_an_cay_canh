const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { query } = require('../db');
require('dotenv').config();

// Khởi tạo Gemini với model gemini-pro (Ổn định nhất, không bị lỗi 404)
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

router.post('/chat', async (req, res) => {
  const { message, history } = req.body;

  try {
    // 1. Lấy danh sách sản phẩm từ Database
    const productsResult = await query(`
      SELECT s.ten_san_pham, s.gia_ban, d.ten_danh_muc 
      FROM SanPham s 
      JOIN DanhMuc d ON s.id_danh_muc = d.id 
      WHERE s.trang_thai NOT IN (N'Ẩn', N'Hết hàng')
    `);

    const productList = productsResult.recordset.map(p =>
      `- ${p.ten_san_pham} (Loại: ${p.ten_danh_muc}, Giá: ${p.gia_ban.toLocaleString()}đ)`
    ).join('\n');

    // 2. Thiết lập ngữ cảnh
    const systemContext = `Bạn là nhân viên tư vấn của Aether Plant Shop. 
    Danh sách sản phẩm đang bán:
    ${productList}
    QUY TẮC: 
    - Chỉ tư vấn cây có trong danh sách trên.
    - Nếu khách hỏi cây khác, báo shop chưa có và gợi ý cây tương tự trong danh sách.
    - Trả lời thân thiện, ngắn gọn bằng tiếng Việt.`;

    // 3. Xử lý lịch sử tin nhắn (Đảm bảo xen kẽ user/model)
    let validHistory = [];
    if (history && Array.isArray(history)) {
      history.forEach((item, index) => {
        // Gemini yêu cầu user -> model -> user -> model
        if (index % 2 === 0 && item.role === 'user') validHistory.push(item);
        if (index % 2 === 1 && item.role === 'model') validHistory.push(item);
      });

      // Nếu tin cuối cùng là user, phải bỏ đi vì sendMessage sẽ thêm user mới
      if (validHistory.length > 0 && validHistory[validHistory.length - 1].role === 'user') {
        validHistory.pop();
      }
    }

    // 4. Bắt đầu chat
    const chat = model.startChat({
      history: validHistory,
    });

    // Nếu là tin nhắn đầu tiên, gửi kèm ngữ cảnh hệ thống
    const finalMessage = validHistory.length === 0
      ? `${systemContext}\n\nKhách hỏi: ${message}`
      : message;

    const result = await chat.sendMessage(finalMessage);
    const response = await result.response;
    const text = response.text();

    res.json({ text });
  } catch (error) {
    console.error('SERVER Gemini Error:', error.message);
    res.status(500).json({
      error: 'Chatbot đang bận một chút!',
      detail: error.message
    });
  }
});

module.exports = router;
