/* 
   ===========================================================
   FILE: FullProjectDatabase.sql
   MÔ TẢ: File khởi tạo toàn bộ Cơ sở dữ liệu cho dự án Aether Plant Shop.
   DỰA TRÊN: Kết quả quét toàn bộ mã nguồn backend (routes & db logic).
   HỆ QUẢN TRỊ: SQL Server (MSSQL).
   ===========================================================
*/

-- 1. TẠO DATABASE NẾU CHƯA CÓ
IF NOT EXISTS (SELECT * FROM sys.databases WHERE name = 'AetherPlant')
BEGIN
    CREATE DATABASE AetherPlant;
END
GO

USE AetherPlant;
GO


-- 2. XOÁ CÁC BẢNG CŨ (Để đảm bảo tính nhất quán khi chạy lại script)
-- Thứ tự xoá quan trọng để tránh lỗi Foreign Key
IF OBJECT_ID('ChiTietDonHang', 'U') IS NOT NULL DROP TABLE ChiTietDonHang;
IF OBJECT_ID('DanhGia', 'U') IS NOT NULL DROP TABLE DanhGia;
IF OBJECT_ID('BaiViet', 'U') IS NOT NULL DROP TABLE BaiViet;
IF OBJECT_ID('ThongBao', 'U') IS NOT NULL DROP TABLE ThongBao;
IF OBJECT_ID('PhanHoiKhachHang', 'U') IS NOT NULL DROP TABLE PhanHoiKhachHang;
IF OBJECT_ID('LienHe', 'U') IS NOT NULL DROP TABLE LienHe;
IF OBJECT_ID('DonHang', 'U') IS NOT NULL DROP TABLE DonHang;
IF OBJECT_ID('AnhSanPham', 'U') IS NOT NULL DROP TABLE AnhSanPham;
IF OBJECT_ID('SanPham', 'U') IS NOT NULL DROP TABLE SanPham;
IF OBJECT_ID('DanhMucBlog', 'U') IS NOT NULL DROP TABLE DanhMucBlog;
IF OBJECT_ID('DanhMuc', 'U') IS NOT NULL DROP TABLE DanhMuc;
IF OBJECT_ID('DiaChiNguoiDung', 'U') IS NOT NULL DROP TABLE DiaChiNguoiDung;
IF OBJECT_ID('NguoiDung', 'U') IS NOT NULL DROP TABLE NguoiDung;
IF OBJECT_ID('Vouchers', 'U') IS NOT NULL DROP TABLE Vouchers;
IF OBJECT_ID('ChuyenGia', 'U') IS NOT NULL DROP TABLE ChuyenGia;
IF OBJECT_ID('TaiKhoanThuHuong', 'U') IS NOT NULL DROP TABLE TaiKhoanThuHuong;
GO

-- 3. ĐỊNH NGHĨA CÁC BẢNG VỚI ĐẦY ĐỦ CÁC TRƯỜNG TRONG DỰ ÁN

-- [Bảng 1] NguoiDung: Quản lý khách hàng và nhân viên/admin
CREATE TABLE NguoiDung (
    id              INT PRIMARY KEY IDENTITY(1,1),
    email           NVARCHAR(255) UNIQUE NOT NULL,
    mat_khau_hash   NVARCHAR(255) NOT NULL,
    ho_ten          NVARCHAR(255) NOT NULL,
    so_dien_thoai   NVARCHAR(20),
    vai_tro         NVARCHAR(50)  DEFAULT N'Khách hàng', -- 'Khách hàng', 'Admin', 'Admin Tổng'
    la_admin        BIT           DEFAULT 0,              -- 1 = Admin, 0 = Khách hàng
    anh_dai_dien    NVARCHAR(500),
    dang_hoat_dong  BIT           DEFAULT 1,
    -- Thông tin hồ sơ cá nhân
    dia_chi         NVARCHAR(500),                        -- Địa chỉ nhận hàng mặc định
    so_cccd         NVARCHAR(20),                         -- Số căn cước công dân
    ngay_sinh       DATE,                                 -- Ngày sinh
    gioi_tinh       NVARCHAR(10),                         -- 'Nam', 'Nữ'
    que_quan        NVARCHAR(500),                        -- Nguyên quán
    ngay_tao        DATETIME      DEFAULT GETDATE()
);

-- [Bảng 2] DiaChiNguoiDung: Danh bạ địa chỉ giao hàng của người dùng
CREATE TABLE DiaChiNguoiDung (
    id INT PRIMARY KEY IDENTITY(1,1),
    user_id INT FOREIGN KEY REFERENCES NguoiDung(id) ON DELETE CASCADE,
    ho_ten NVARCHAR(255) NOT NULL,
    so_dien_thoai NVARCHAR(20) NOT NULL,
    dia_chi NVARCHAR(500) NOT NULL,
    is_default BIT DEFAULT 0,
    ngay_tao DATETIME DEFAULT GETDATE()
);

-- [Bảng 3] DanhMuc: Phân loại sản phẩm
CREATE TABLE DanhMuc (
    id INT PRIMARY KEY IDENTITY(1,1),
    ten_danh_muc NVARCHAR(255) NOT NULL,
    duong_dan_seo NVARCHAR(255) UNIQUE NOT NULL
);

-- [Bảng 4] SanPham: Thông tin chi tiết sản phẩm
CREATE TABLE SanPham (
    id INT PRIMARY KEY IDENTITY(1,1),
    ten_san_pham NVARCHAR(255) NOT NULL,
    duong_dan_seo NVARCHAR(255) UNIQUE NOT NULL,
    ma_sku NVARCHAR(50) UNIQUE NOT NULL,
    id_danh_muc INT FOREIGN KEY REFERENCES DanhMuc(id),
    gia_ban DECIMAL(18,2) NOT NULL,
    gia_cu DECIMAL(18,2),
    gia_nhap DECIMAL(18,2) DEFAULT 0,
    so_luong_kho INT DEFAULT 0,
    so_luong_toi_thieu INT DEFAULT 5,
    trang_thai NVARCHAR(50) DEFAULT N'Đang bán', -- 'Đang bán', 'Hết hàng', 'Ẩn'
    nhan_san_pham NVARCHAR(50), -- 'Bán chạy', 'Mới', 'Giảm giá'
    chat_lieu_chau NVARCHAR(100),
    don_vi NVARCHAR(50) DEFAULT N'Chậu',
    mo_ta NVARCHAR(MAX),
    huong_dan_cham_soc NVARCHAR(MAX),
    diem_danh_gia_tb FLOAT DEFAULT 0,
    tong_luot_danh_gia INT DEFAULT 0,
    ngay_nhap_cuoi DATETIME, -- Dùng cho quản lý kho
    ngay_tao DATETIME DEFAULT GETDATE(),
    ngay_cap_nhat DATETIME DEFAULT GETDATE()
);

-- [Bảng 5] AnhSanPham: Hình ảnh chi tiết cho từng sản phẩm
CREATE TABLE AnhSanPham (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_san_pham INT FOREIGN KEY REFERENCES SanPham(id) ON DELETE CASCADE,
    duong_dan_anh NVARCHAR(500) NOT NULL,
    la_anh_chinh BIT DEFAULT 0
);

-- [Bảng 6] DonHang: Thông tin đơn đặt hàng
CREATE TABLE DonHang (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung INT FOREIGN KEY REFERENCES NguoiDung(id),
    tong_tien_hang DECIMAL(18,2) NOT NULL,
    dia_chi_giao_hang NVARCHAR(500) NOT NULL,
    phuong_thuc_thanh_toan NVARCHAR(50) DEFAULT 'COD', -- 'COD', 'VietQR', 'Chuyển khoản'
    trang_thai_don_hang NVARCHAR(50) DEFAULT N'Chờ xác nhận',
    PayOSOrderCode BIGINT,
    PayOSCheckoutUrl NVARCHAR(500),
    PayOSQrCode NVARCHAR(MAX),
    PaymentStatus VARCHAR(50),
    PaymentDate DATETIME,
    ngay_dat DATETIME DEFAULT GETDATE()
);

-- [Bảng 7] ChiTietDonHang: Sản phẩm trong mỗi đơn hàng
CREATE TABLE ChiTietDonHang (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_don_hang INT FOREIGN KEY REFERENCES DonHang(id) ON DELETE CASCADE,
    id_san_pham INT FOREIGN KEY REFERENCES SanPham(id),
    so_luong INT NOT NULL,
    gia_don_vi DECIMAL(18,2) NOT NULL
);

-- [Bảng 8] DanhMucBlog: Phân loại bài viết
CREATE TABLE DanhMucBlog (
    id INT PRIMARY KEY IDENTITY(1,1),
    ten NVARCHAR(255) NOT NULL
);

-- [Bảng 9] BaiViet: Tin tức, hướng dẫn chăm sóc cây
CREATE TABLE BaiViet (
    id INT PRIMARY KEY IDENTITY(1,1),
    ma_bai_viet NVARCHAR(50) UNIQUE,
    tieu_de NVARCHAR(500) NOT NULL,
    duong_dan_seo NVARCHAR(500) UNIQUE NOT NULL,
    id_danh_muc INT FOREIGN KEY REFERENCES DanhMucBlog(id),
    id_tac_gia INT FOREIGN KEY REFERENCES NguoiDung(id),
    tom_tat NVARCHAR(MAX),
    noi_dung NVARCHAR(MAX),
    anh_bia NVARCHAR(500),
    trang_thai NVARCHAR(50) DEFAULT N'Bản nháp', -- 'Bản nháp', 'Đã xuất bản'
    ngay_tao DATETIME DEFAULT GETDATE(),
    ngay_cap_nhat DATETIME DEFAULT GETDATE()
);

-- [Bảng 10] DanhGia: Đánh giá sản phẩm từ khách hàng
CREATE TABLE DanhGia (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_san_pham INT FOREIGN KEY REFERENCES SanPham(id) ON DELETE CASCADE,
    id_nguoi_dung INT FOREIGN KEY REFERENCES NguoiDung(id),
    so_sao INT CHECK (so_sao BETWEEN 1 AND 5),
    noi_dung NVARCHAR(MAX),
    ngay_viet DATETIME DEFAULT GETDATE()
);

-- [Bảng 11] PhanHoiKhachHang: Liên hệ/Feedback từ khách hàng
CREATE TABLE PhanHoiKhachHang (
    id INT PRIMARY KEY IDENTITY(1,1),
    ho_ten NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) NOT NULL,
    tin_nhan NVARCHAR(MAX) NOT NULL,
    so_sao INT DEFAULT 5,
    ngay_gui DATETIME DEFAULT GETDATE(),
    trang_thai NVARCHAR(50) DEFAULT N'Chờ phản hồi',
    phan_hoi_admin NVARCHAR(MAX),
    ngay_phan_hoi DATETIME
);

-- [Bảng 12] ThongBao: Thông báo gửi đến người dùng
CREATE TABLE ThongBao (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung INT FOREIGN KEY REFERENCES NguoiDung(id) ON DELETE CASCADE,
    tieu_de NVARCHAR(255) NOT NULL,
    noi_dung NVARCHAR(MAX) NOT NULL,
    loai NVARCHAR(50) DEFAULT 'HeThong', -- 'DonHang', 'HeThong', 'KhuyenMai'
    da_doc BIT DEFAULT 0,
    ngay_tao DATETIME DEFAULT GETDATE()
);

-- [Bảng 13] Vouchers: Mã giảm giá
CREATE TABLE Vouchers (
    id INT PRIMARY KEY IDENTITY(1,1),
    ma_voucher NVARCHAR(50) UNIQUE NOT NULL,
    mo_ta NVARCHAR(255),
    loai_giam_gia NVARCHAR(50) DEFAULT 'PhanTram', -- 'PhanTram', 'TienMat'
    gia_tri DECIMAL(18,2) NOT NULL,
    gia_tri_don_hang_toi_thieu DECIMAL(18,2) DEFAULT 0,
    giam_toi_da DECIMAL(18,2),
    so_luong INT DEFAULT 0,
    ngay_bat_dau DATETIME DEFAULT GETDATE(),
    ngay_ket_thuc DATETIME,
    trang_thai BIT DEFAULT 1
);

-- [Bảng 14] ChuyenGia: Danh sách chuyên gia
CREATE TABLE ChuyenGia (
    id INT PRIMARY KEY IDENTITY(1,1),
    ho_ten NVARCHAR(255) NOT NULL,
    vai_tro NVARCHAR(100),
    hinh_anh NVARCHAR(500),
    mo_ta NVARCHAR(MAX),
    kinh_nghiem NVARCHAR(100),
    chuyen_mon NVARCHAR(255),
    email NVARCHAR(255),
    social_fb NVARCHAR(255),
    social_ig NVARCHAR(255)
);

-- [Bảng 15] TaiKhoanThuHuong: Tài khoản ngân hàng nhận tiền
CREATE TABLE TaiKhoanThuHuong (
    id INT PRIMARY KEY IDENTITY(1,1),
    ten_ngan_hang NVARCHAR(255) NOT NULL,
    so_tai_khoan NVARCHAR(50) NOT NULL,
    chu_tai_khoan NVARCHAR(255) NOT NULL,
    is_mac_dinh BIT DEFAULT 0,
    trang_thai BIT DEFAULT 1
);
GO

-- 4. CHÈN DỮ LIỆU MẪU ĐẦY ĐỦ

-- Chèn Danh mục sản phẩm
SET IDENTITY_INSERT DanhMuc ON;
INSERT INTO DanhMuc (id, ten_danh_muc, duong_dan_seo) VALUES 
(1, N'Cây Trong Nhà',      'cay-trong-nha'),
(2, N'Cây Ngoài Trời',     'cay-ngoai-troi'),
(3, N'Sen Đá & Xương Rồng', 'sen-da-xuong-rong'),
(4, N'Chăm Sóc Cây',       'cham-soc-cay'),
(5, N'Chậu & Bình Hoa',    'chau-binh-hoa'),
(6, N'Hạt Giống & Củ',     'hat-giong-cu');
SET IDENTITY_INSERT DanhMuc OFF;

-- Chèn Người dùng (Mặc định có 1 Admin và 1 Khách mẫu)
-- Mật khẩu hash của 'admin123'
INSERT INTO NguoiDung (email, mat_khau_hash, ho_ten, vai_tro) VALUES 
('admin@aether.com', '$2b$10$JOBpcuUG628HGrkCENcMjOU48WqDoalNIT2uPCvLJ4tWawRjuezei', N'Quản trị viên', N'Admin Tổng'),
('admin@aether.vn', '$2b$10$JOBpcuUG628HGrkCENcMjOU48WqDoalNIT2uPCvLJ4tWawRjuezei', N'Quản trị viên', N'Admin Tổng'),
('khachhang@gmail.com', '$2b$10$JOBpcuUG628HGrkCENcMjOU48WqDoalNIT2uPCvLJ4tWawRjuezei', N'Nguyễn Văn Khách', N'Khách hàng');

-- Chèn Danh mục Blog
INSERT INTO DanhMucBlog (ten) VALUES (N'Hướng dẫn chăm sóc'), (N'Xu hướng trang trí'), (N'Kiến thức cây cảnh');

-- Chèn Sản phẩm mẫu (Nhập từ danh sách quét được)
DECLARE @BulkPlants TABLE (
    ten NVARCHAR(200), slug VARCHAR(220), sku VARCHAR(50), dm_id INT, gia DECIMAL(18,2), 
    nhan NVARCHAR(20), chau NVARCHAR(100), mota NVARCHAR(MAX), cham NVARCHAR(MAX), img NVARCHAR(255), donvi NVARCHAR(20)
);

INSERT INTO @BulkPlants VALUES 
(N'Monstera Deliciosa', 'monstera-deliciosa', 'IN-001', 1, 450000, N'Bán chạy', N'Chậu gốm', N'Lá xẻ quý phái, phong cách Urban Jungle.', N'Tưới khi đất khô, ưa bóng râm.', 'https://images.unsplash.com/photo-1614594975525-e45190c55d0b?w=800', N'Chậu'),
(N'Kim Tiền Lộc', 'kim-tien-loc', 'IN-002', 1, 220000, N'Phổ biến', N'Chậu sứ', N'Thân vươn cao, lá xanh mướt tượng trưng tài lộc.', N'Ít tưới nước, chịu máy lạnh tốt.', 'https://images.unsplash.com/photo-1632207691143-643e2a9a9361?w=800', N'Chậu'),
(N'Lưỡi Hổ Thái', 'luoi-ho-thai', 'IN-003', 1, 180000, N'Mới', N'Chậu đá mài', N'Cây lọc khí cực tốt, phù hợp phòng ngủ.', N'1 tuần tưới 1 lần.', 'https://images.unsplash.com/photo-1599598477150-13f898305f0a?w=800', N'Chậu'),
(N'Bàng Singapore', 'bang-singapore', 'IN-004', 1, 350000, N'Bán chạy', N'Chậu xi măng', N'Lá to tròn, dáng đứng hiện đại.', N'Cần ánh sáng nhẹ gần cửa sổ.', 'https://images.unsplash.com/photo-1597055181300-e3633a917e3c?w=800', N'Chậu'),
(N'Lan Ý Mỹ', 'lan-y-my', 'IN-005', 1, 150000, N'Giảm giá', N'Chậu sứ trắng', N'Hoa trắng thanh tao, hút khí độc benzen.', N'Cây ưa ẩm, cần xịt phun sương.', 'https://images.unsplash.com/photo-1593691509543-c55fb32e7355?w=800', N'Chậu'),
(N'Cau Vua Công Trình', 'cau-vua-ngoai-troi', 'OUT-001', 2, 1500000, N'Mới', N'Chậu lớn', N'Thân to, dáng đẹp, chịu nắng cực tốt.', N'Cần nhiều nước và nắng.', 'https://images.unsplash.com/photo-1516048015710-7a3b4c66be30?w=800', N'Cây'),
(N'Hoa Giấy Ngũ Sắc', 'hoa-giay-ngu-sac', 'OUT-002', 2, 650000, N'Bán chạy', N'Chậu gốm', N'Hoa nở nhiều màu, rực rỡ dưới nắng.', N'Tưới nước hàng ngày, cắt tỉa cành.', 'https://images.unsplash.com/photo-1596547609652-9cf5d8d76921?w=800', N'Cây'),
(N'Sen Đá Nâu', 'sen-da-nau', 'SUC-001', 3, 45000, N'Bán chạy', N'Chậu đất nung', N'Màu nâu trầm đặc trưng, cánh dày khỏe.', N'Phơi nắng sáng, tưới nước vào gốc.', 'https://images.unsplash.com/photo-1509423350716-97f9360b4e09?w=800', N'Chậu'),
(N'Xương Rồng Kim Hổ', 'xuong-rong-kim-ho', 'SUC-002', 3, 150000, N'Mới', N'Chậu gốm', N'Gai vàng óng, hình cầu tròn trịa độc đáo.', N'Ưa khô hạn, tránh tưới trực tiếp lên thân.', 'https://images.unsplash.com/photo-1551893665-f843f600794e?w=800', N'Chậu');

-- Chèn dữ liệu từ Bulk vào bảng SanPham
INSERT INTO SanPham (ten_san_pham, duong_dan_seo, ma_sku, id_danh_muc, gia_ban, gia_nhap, so_luong_kho, nhan_san_pham, chat_lieu_chau, mo_ta, huong_dan_cham_soc, don_vi, trang_thai)
SELECT ten, slug, sku, dm_id, gia, gia*0.5, 100, nhan, chau, mota, cham, donvi, N'Đang bán' FROM @BulkPlants;

-- Chèn ảnh chính cho các sản phẩm vừa thêm
INSERT INTO AnhSanPham (id_san_pham, duong_dan_anh, la_anh_chinh)
SELECT s.id, b.img, 1
FROM SanPham s
JOIN @BulkPlants b ON s.ma_sku = b.sku;
GO

-- Chèn Tài khoản thụ hưởng mẫu (Hỗ trợ PayOS / VietQR)
INSERT INTO TaiKhoanThuHuong (ten_ngan_hang, so_tai_khoan, chu_tai_khoan, is_mac_dinh, trang_thai) VALUES 
(N'MB Bank', '0366448294', N'Aether Shop', 1, 1);
GO


-- [Bảng 14] ChuyenGia: Dữ liệu mẫu
INSERT INTO ChuyenGia (ho_ten, vai_tro, hinh_anh, mo_ta, kinh_nghiem, chuyen_mon, email, social_fb) VALUES 
(N'TS. Nguyễn Văn Thảo', N'Chuyên gia Thực vật học', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400', N'Hơn 15 năm nghiên cứu về các loài cây nhiệt đới và hệ sinh thái đô thị.', N'15 Năm', N'Thực vật học, Hệ sinh thái', 'thao.nguyen@aether.vn', 'fb.com/drthao.plant'),
(N'ThS. Lê Thị Mai', N'Nghệ nhân Bonsai', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400', N'Chuyên gia về nghệ thuật Bonsai Nhật Bản và tạo dáng cây cảnh nghệ thuật.', N'10 Năm', N'Bonsai, Cây cảnh nghệ thuật', 'mai.le@aether.vn', 'fb.com/maibonsai'),
(N'KTS. Trần Hoàng Nam', N'Kiến trúc sư Cảnh quan', 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400', N'Thiết kế giải pháp không gian xanh cho căn hộ chung cư và văn phòng hiện đại.', N'8 Năm', N'Thiết kế cảnh quan, Urban Jungle', 'nam.tran@aether.vn', 'fb.com/namlandscape');

-- 5. KIỂM TRA SAU KHI CHÈN
SELECT 'Bảng' AS [Đối tượng], 'Số lượng' AS [Kết quả]
UNION ALL SELECT N'Người dùng', CAST(COUNT(*) AS NVARCHAR) FROM NguoiDung
UNION ALL SELECT N'Danh mục SP', CAST(COUNT(*) AS NVARCHAR) FROM DanhMuc
UNION ALL SELECT N'Sản phẩm', CAST(COUNT(*) AS NVARCHAR) FROM SanPham
UNION ALL SELECT N'Bài viết Blog', CAST(COUNT(*) AS NVARCHAR) FROM BaiViet
UNION ALL SELECT N'Chuyên gia', CAST(COUNT(*) AS NVARCHAR) FROM ChuyenGia;
GO
