const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const { query } = require('../db'); // Thêm kết nối Database
require('dotenv').config();

// Khởi tạo Gemini
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

router.post('/chat', async (req, res) => {
  const { message, history } = req.body;

  try {
    // 1. Lấy danh sách sản phẩm hiện có trong Shop
    const productsResult = await query(`
      SELECT s.ten_san_pham, s.gia_ban, d.ten_danh_muc 
      FROM SanPham s 
      JOIN DanhMuc d ON s.id_danh_muc = d.id 
      WHERE s.trang_thai = N'Đang bán'
    `);

    const productList = productsResult.recordset.map(p =>
      `- ${p.ten_san_pham} (Loại: ${p.ten_danh_muc}, Giá: ${p.gia_ban.toLocaleString()}đ)`
    ).join('\n');

    // 2. Tạo ngữ cảnh cho AI
    const systemContext = `
      Bạn là nhân viên tư vấn của Aether Plant Shop. 
      Dưới đây là danh sách sản phẩm đang có tại cửa hàng:
      ${productList}

      QUY TẮC:
      - Chỉ tư vấn các cây có trong danh sách trên.
      - Nếu khách hỏi cây không có, hãy lịch sự báo là shop chưa có và gợi ý cây tương tự trong danh sách.
      - Trả lời thân thiện, ngắn gọn bằng tiếng Việt.
    `;

    const chat = model.startChat({ history: history || [] });
    const result = await chat.sendMessage(systemContext + "\n\nCâu hỏi của khách: " + message);
    const text = result.response.text();

    res.json({ text });
  } catch (error) {
    console.error('SERVER Gemini Error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
