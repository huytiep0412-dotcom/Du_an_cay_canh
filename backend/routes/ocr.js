const express = require('express')
const router = express.Router()
const multer = require('multer')
const fs = require('fs')
const path = require('path')
const { GoogleGenerativeAI } = require("@google/generative-ai")

const upload = multer({ dest: 'uploads/' })

// Khởi tạo Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY)

// Hàm chuyển đổi file sang định dạng Gemini hiểu được
function fileToGenerativePart(filePath, mimeType) {
  return {
    inlineData: {
      data: Buffer.from(fs.readFileSync(filePath)).toString("base64"),
      mimeType
    },
  }
}

// POST /api/ocr/cccd - Trích xuất thông tin thật từ ảnh CCCD bằng Gemini AI
router.post('/cccd', upload.single('image'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Vui lòng gửi kèm ảnh CCCD!' })
    }

    console.log('--- Đang quét CCCD bằng Gemini AI ---')

    // 1. Chuẩn bị model và prompt
    const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" })
    const prompt = `Hãy đọc ảnh Căn cước công dân (CCCD) này và trích xuất thông tin. 
    Trả về kết quả dưới dạng JSON thuần túy (không kèm markdown) với các trường sau:
    {
      "ho_ten": "Họ và tên (viết hoa)",
      "dia_chi": "Địa chỉ thường trú hoặc nơi thường trú"
    }
    Lưu ý: Chỉ trả về JSON, không thêm bất kỳ văn bản giải thích nào khác.`

    // 2. Chuyển đổi ảnh
    const imagePart = fileToGenerativePart(req.file.path, req.file.mimetype)

    // 3. Gọi Gemini AI xử lý
    const result = await model.generateContent([prompt, imagePart])
    const response = await result.response
    let text = response.text()

    // Làm sạch text nếu AI trả về dạng ```json ... ```
    text = text.replace(/```json/g, '').replace(/```/g, '').trim()

    console.log('Gemini Result:', text)

    // 4. Parse kết quả
    let parsedData
    try {
      parsedData = JSON.parse(text)
    } catch (e) {
      console.error('Lỗi parse JSON từ AI:', text)
      return res.status(500).json({ success: false, message: 'Không thể xử lý định dạng dữ liệu từ AI.' })
    }

    // 5. Xóa file tạm sau khi xử lý xong
    fs.unlinkSync(req.file.path)

    res.json({
      success: true,
      message: 'Trích xuất thông tin thành công!',
      data: parsedData
    })

  } catch (err) {
    console.error('OCR Error:', err)
    if (req.file) fs.unlinkSync(req.file.path) // Xóa file nếu lỗi
    res.status(500).json({
      success: false,
      message: 'Lỗi khi quét ảnh. Có thể ảnh không rõ nét hoặc API Key gặp vấn đề.',
      detail: err.message
    })
  }
})

module.exports = router
