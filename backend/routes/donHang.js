const express = require('express')
const router = express.Router()
const { sql, getPool, query } = require('../db')
const { verifyToken } = require('../middleware/authMiddleware')
const { PayOS } = require("@payos/node");

// Khởi tạo PayOS an toàn (Bản 2.x dùng Object)
let payos = null;
try {
  if (process.env.PAYOS_CLIENT_ID && process.env.PAYOS_API_KEY && process.env.PAYOS_CHECKSUM_KEY) {
    payos = new PayOS({
      clientId: process.env.PAYOS_CLIENT_ID,
      apiKey: process.env.PAYOS_API_KEY,
      checksumKey: process.env.PAYOS_CHECKSUM_KEY
    });
    console.log("✅ PayOS v2 đã được khởi tạo.");
  } else {
    console.warn("⚠️ Cảnh báo: Thiếu cấu hình PayOS trong .env");
  }
} catch (err) {
  console.error("❌ Lỗi khởi tạo PayOS:", err.message);
}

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
// 2. GET /api/don-hang/my-orders - Xem lịch sử đơn hàng của tôi
// ─────────────────────────────────────────────────
router.get('/my-orders', verifyToken, async (req, res) => {
  const userId = req.user.id
  try {
    const result = await query(`
      SELECT * FROM DonHang 
      WHERE id_nguoi_dung = @userId 
      ORDER BY ngay_dat DESC
    `, { userId })

    let orders = result.recordset;

    // TỰ ĐỘNG CẬP NHẬT TRẠNG THÁI CHO CÁC ĐƠN "CHỜ THANH TOÁN"
    if (payos) {
      for (let order of orders) {
        if (order.trang_thai_don_hang === 'Chờ thanh toán' && order.PayOSOrderCode) {
          try {
            const paymentInfo = await payos.paymentRequests.get(order.PayOSOrderCode);
            if (paymentInfo.status === 'PAID' || paymentInfo.status === 'paid') {
              await query(
                `UPDATE DonHang SET 
                  trang_thai_don_hang = N'Chờ xác nhận', 
                  PaymentStatus = 'Paid', 
                  PaymentDate = GETUTCDATE() 
                 WHERE id = @id`, 
                { id: order.id }
              );
              order.trang_thai_don_hang = 'Chờ xác nhận';
              console.log(`✅ Tự động cập nhật PAID cho đơn #${order.id} khi tải danh sách`);
              
              // Thông báo thanh toán thành công
              await query(`
                INSERT INTO ThongBao (id_nguoi_dung, tieu_de, noi_dung, loai, ngay_tao)
                VALUES (@userId, N'Thanh toán thành công', N'Đơn hàng #${order.id} đã được thanh toán thành công qua PayOS.', 'DonHang', GETUTCDATE())
              `, { userId });
            }
          } catch (e) {
            // Lỗi thì thôi, do link chưa tạo hoặc hết hạn
          }
        }
      }
    }

    res.json(orders)
  } catch (err) {
    console.error('Fetch My Orders Error:', err)
    res.status(500).json({ message: 'Lỗi khi lấy danh sách đơn hàng' })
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

    // Nếu là chuyển khoản thì để 'Chờ thanh toán', nếu là COD thì để 'Chờ xác nhận'
    const initialStatus = phuong_thuc_thanh_toan === 'Chuyển khoản' ? 'Chờ thanh toán' : 'Chờ xác nhận';
    orderRequest.input('status', sql.NVarChar(50), initialStatus);

    const orderResult = await orderRequest.query(`
      INSERT INTO DonHang (id_nguoi_dung, tong_tien_hang, dia_chi_giao_hang, phuong_thuc_thanh_toan, trang_thai_don_hang, ngay_dat)
      OUTPUT INSERTED.id
      VALUES (@userId, @totalAmount, @address, @paymentMethod, @status, GETUTCDATE())
    `);

    const orderId = orderResult.recordset[0].id;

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

    // --- THÊM THÔNG BÁO TỰ ĐỘNG ---
    try {
      await query(`
        INSERT INTO ThongBao (id_nguoi_dung, tieu_de, noi_dung, loai, ngay_tao)
        VALUES (@userId, N'Đặt hàng thành công', N'Đơn hàng #${orderId} của bạn đã được khởi tạo thành công.', 'DonHang', GETUTCDATE())
      `, { userId })
    } catch (notifErr) {
      console.error('Lỗi tạo thông báo checkout:', notifErr)
    }

    // 5. Nếu là chuyển khoản -> Tạo link PayOS
    if (phuong_thuc_thanh_toan === 'Chuyển khoản') {
      if (!payos) {
        return res.status(201).json({
          success: true,
          message: 'Đơn hàng đã tạo nhưng PayOS chưa cấu hình. Vui lòng thanh toán thủ công.',
          orderId
        });
      }

      try {
        const orderCode = Number(orderId.toString() + Date.now().toString().slice(-6));
        
        const body = {
          orderCode: orderCode,
          amount: Number(totalAmount),
          description: `AetherOrder ${orderId}`,
          items: cartItems.map(item => ({
            name: item.ten_san_pham,
            quantity: item.quantity,
            price: Number(item.gia_ban)
          })),
          returnUrl: `http://localhost:5173/my-orders`,
          cancelUrl: `http://localhost:5173/checkout`,
          expiredAt: Math.floor(Date.now() / 1000) + 600
        };

        const paymentLinkResponse = await payos.paymentRequests.create(body);

        // Lưu cả mã và link vào DB
        await query("UPDATE DonHang SET PayOSOrderCode = @code, PayOSCheckoutUrl = @url WHERE id = @id", { 
          code: paymentLinkResponse.orderCode, 
          url: paymentLinkResponse.checkoutUrl,
          id: orderId 
        });

        return res.status(201).json({
          success: true,
          message: 'Đang chuyển hướng thanh toán...',
          orderId: orderId,
          checkoutUrl: paymentLinkResponse.checkoutUrl
        });
      } catch (payosError) {
        console.error('❌ Lỗi PayOS Checkout:', payosError);
        return res.status(201).json({
          success: true,
          message: 'Lỗi PayOS: ' + payosError.message,
          orderId
        });
      }
    }

    // Nếu là COD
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

    // --- THÊM THÔNG BÁO CẬP NHẬT TRẠNG THÁI ---
    try {
      const orderInfo = await query("SELECT id_nguoi_dung FROM DonHang WHERE id = @id", { id })
      if (orderInfo.recordset.length > 0) {
        const userId = orderInfo.recordset[0].id_nguoi_dung
        await query(`
          INSERT INTO ThongBao (id_nguoi_dung, tieu_de, noi_dung, loai, ngay_tao)
          VALUES (@userId, N'Cập nhật đơn hàng', N'Đơn hàng #${id} đã được chuyển sang trạng thái: ${status}', 'DonHang', GETUTCDATE())
        `, { userId })
      }
    } catch (notifErr) {
      console.error('Lỗi tạo thông báo cập nhật status:', notifErr)
    }

    res.json({ success: true, message: 'Cập nhật trạng thái thành công' })
  } catch (err) {
    console.error('[Update Status Error]:', err.message)
    res.status(500).json({ error: 'Lỗi cập nhật trạng thái đơn hàng: ' + err.message })
  }
})

// [NEW] GET /api/don-hang/vouchers - Lấy danh sách voucher khả dụng
router.get('/vouchers', async (req, res) => {
  try {
    const result = await query(`
      SELECT * FROM Vouchers 
      WHERE ngay_bat_dau <= GETDATE() 
      AND ngay_ket_thuc >= GETDATE()
      AND trang_thai = 1
      AND so_luong > 0
      ORDER BY gia_tri DESC
    `)
    res.json(result.recordset)
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy danh sách voucher' })
  }
})

// [NEW] GET /api/don-hang/checkout-data - Chuẩn bị dữ liệu thanh toán
router.get('/checkout-data', async (req, res) => {
  const userId = req.query.userId || 1;
  try {
    const userRes = await query(`SELECT ho_ten, so_dien_thoai, dia_chi FROM NguoiDung WHERE id = @userId`, { userId })
    const voucherRes = await query(`SELECT * FROM Vouchers WHERE ngay_het_han > GETDATE()`)
    
    res.json({
      user: userRes.recordset[0],
      vouchers: voucherRes.recordset,
      shippingFee: 15000,
      deliveryDate: "29 Th04 - 06 Th05"
    })
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy dữ liệu checkout' })
  }
})

// Kiểm tra mã giảm giá
router.get('/check-voucher', async (req, res) => {
    const { code, totalAmount } = req.query;
    try {
        const result = await query(`
            SELECT * FROM Vouchers 
            WHERE ma_voucher = @code 
            AND ngay_bat_dau <= GETDATE() 
            AND ngay_ket_thuc >= GETDATE()
            AND trang_thai = 1
        `, { code });

        if (result.recordset.length === 0) {
            return res.status(404).json({ message: 'Mã giảm giá không tồn tại hoặc đã hết hạn!' });
        }

        const voucher = result.recordset[0];

        if (totalAmount < voucher.gia_tri_don_hang_toi_thieu) {
            return res.status(400).json({ 
                message: `Đơn hàng tối thiểu ${new Intl.NumberFormat('vi-VN').format(voucher.gia_tri_don_hang_toi_thieu)}đ mới được áp dụng mã này!` 
            });
        }

        if (voucher.so_luong <= 0) {
            return res.status(400).json({ message: 'Mã giảm giá này đã hết lượt sử dụng!' });
        }

        res.json(voucher);
    } catch (err) {
        res.status(500).json({ error: 'Lỗi server: ' + err.message });
    }
});

// [NEW] GET /api/don-hang/bank-info - Lấy thông tin tài khoản ngân hàng Mặc định của Admin
router.get('/bank-info', async (req, res) => {
  try {
    const result = await query('SELECT TOP 1 * FROM TaiKhoanThuHuong WHERE is_mac_dinh = 1 AND trang_thai = 1');
    if (result.recordset.length === 0) {
      // Nếu không có cái nào mặc định, lấy đại cái nào đang bật
      const fallback = await query('SELECT TOP 1 * FROM TaiKhoanThuHuong WHERE trang_thai = 1');
      if (fallback.recordset.length === 0) {
        return res.status(404).json({ error: 'Chưa cấu hình tài khoản thụ hưởng' });
      }
      return res.json(fallback.recordset[0]);
    }
    res.json(result.recordset[0]);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi lấy thông tin ngân hàng' });
  }
});

// [NEW] GET /api/don-hang/status/:id - Kiểm tra trạng thái đơn hàng (Dùng cho Polling thanh toán)
router.get('/status/:id', async (req, res) => {
  const { id } = req.params;
  try {
    // 1. Kiểm tra trong DB trước
    let result = await query("SELECT trang_thai_don_hang as trang_thai, PaymentStatus as status, PayOSOrderCode FROM DonHang WHERE id = @id", { id });
    
    if (!result.recordset || result.recordset.length === 0) {
      return res.status(404).json({ error: 'Không tìm thấy đơn hàng' });
    }

    let order = result.recordset[0];
    console.log(`📊 Đang kiểm tra đơn #${id}: Trạng thái DB = ${order.trang_thai}, Code = ${order.PayOSOrderCode}`);

    // 2. Nếu trong DB vẫn là "Chờ thanh toán", hãy hỏi trực tiếp PayOS cho chắc
    if (order.trang_thai === 'Chờ thanh toán' && payos && order.PayOSOrderCode) {
      try {
        console.log(`🔍 Đang hỏi PayOS cho đơn #${id} với mã code: ${order.PayOSOrderCode}`);
        const paymentInfo = await payos.paymentRequests.get(order.PayOSOrderCode);
        console.log(`📡 Phản hồi từ PayOS cho đơn #${id}:`, paymentInfo.status);
        
        if (paymentInfo.status === 'PAID' || paymentInfo.status === 'paid') {
          console.log(`💰 Xác nhận thanh toán THÀNH CÔNG cho đơn #${id}. Đang cập nhật DB...`);
          await query(
            `UPDATE DonHang SET 
              trang_thai_don_hang = N'Chờ xác nhận', 
              PaymentStatus = 'Paid', 
              PaymentDate = GETUTCDATE() 
             WHERE id = @id`, 
            { id }
          );
          order.trang_thai = 'Chờ xác nhận';
          order.status = 'Paid';
        }
      } catch (payosErr) {
        console.error(`❌ Lỗi khi hỏi PayOS cho đơn #${id}:`, payosErr.message);
      }
    }

    res.json(order);
  } catch (err) {
    console.error("Lỗi kiểm tra trạng thái:", err);
    res.status(500).json({ error: 'Lỗi kiểm tra trạng thái đơn hàng' });
  }
});

// [NEW] POST /api/don-hang/create-payment-link - Tạo link thanh toán PayOS
router.post('/create-payment-link', async (req, res) => {
  const { orderId } = req.body;

  try {
    // 1. Lấy thông tin đơn hàng từ DB
    const result = await query("SELECT * FROM DonHang WHERE id = @id", { id: orderId });
    if (!result.recordset || result.recordset.length === 0) {
      return res.status(404).json({ message: "Không tìm thấy đơn hàng" });
    }

    const order = result.recordset[0];
    const totalAmount = order.tong_tien_hang || order.tong_tien;

    // NẾU ĐÃ CÓ LINK TRONG DB THÌ TRẢ VỀ LUÔN
    if (order.PayOSCheckoutUrl) {
      console.log(`♻️ Dùng lại link cũ cho đơn #${orderId}`);
      return res.json({ checkoutUrl: order.PayOSCheckoutUrl, orderCode: order.PayOSOrderCode });
    }

    // Nếu chưa có, tạo mới
    const orderCode = Number(orderId.toString() + Date.now().toString().slice(-6));
    const body = {
      orderCode: Number(orderCode), 
      amount: Math.round(totalAmount),
      description: `Thanh toan don hang #${orderId}`,
      items: [], 
      returnUrl: `http://localhost:5173/my-orders`,
      cancelUrl: `http://localhost:5173/checkout`,
      expiredAt: Math.floor(Date.now() / 1000) + 600
    };

    // 5. Gọi PayOS tạo link
    const paymentLinkResponse = await payos.paymentRequests.create(body);

    // Cập nhật vào DB
    await query("UPDATE DonHang SET PayOSOrderCode = @code, PayOSCheckoutUrl = @url WHERE id = @id", { 
      code: paymentLinkResponse.orderCode, 
      url: paymentLinkResponse.checkoutUrl,
      id: orderId 
    });

    return res.json(paymentLinkResponse);
  } catch (err) {
    console.error("Lỗi tạo link PayOS:", err);
    res.status(500).json({ error: "Không thể tạo link thanh toán" });
  }
});

// [NEW] POST /api/don-hang/payment-webhook - Nhận thông báo từ PayOS
router.post('/payment-webhook', async (req, res) => {
  try {
    const webhookData = payos.webhooks.verify(req.body);

    if (webhookData.description === 'success' || req.body.code === '00') {
      const payosOrderCode = webhookData.orderCode;

      await query(
        `UPDATE DonHang SET 
          trang_thai_don_hang = N'Chờ xác nhận', 
          PaymentStatus = 'Paid', 
          PaymentDate = GETUTCDATE() 
         WHERE PayOSOrderCode = @payosOrderCode`, 
        { payosOrderCode }
      );
      
      console.log(`✅ Đã nhận thanh toán PayOS cho mã code #${payosOrderCode}`);
    }

    res.json({ success: true });
  } catch (err) {
    console.error("Lỗi Webhook PayOS:", err);
    res.status(500).json({ error: "Webhook verification failed" });
  }
});

router.post('/payment-failed/:id', async (req, res) => {
  const { id } = req.params;
  try {
    await query("UPDATE DonHang SET trang_thai_don_hang = N'Thanh toán thất bại', PaymentStatus = 'Failed' WHERE id = @id", { id });
    res.json({ message: 'Đã cập nhật trạng thái thanh toán thất bại' });
  } catch (err) {
    res.status(500).json({ error: 'Lỗi cập nhật trạng thái thất bại' });
  }
});

module.exports = router;
