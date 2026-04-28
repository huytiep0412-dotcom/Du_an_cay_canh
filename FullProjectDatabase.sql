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
IF OBJECT_ID('DanhGia', 'U') IS NOT NULL DROP TABLE DanhGia;
IF OBJECT_ID('BaiViet', 'U') IS NOT NULL DROP TABLE BaiViet;
IF OBJECT_ID('DanhMucBlog', 'U') IS NOT NULL DROP TABLE DanhMucBlog;
IF OBJECT_ID('ChiTietDonHang', 'U') IS NOT NULL DROP TABLE ChiTietDonHang;
IF OBJECT_ID('DonHang', 'U') IS NOT NULL DROP TABLE DonHang;
IF OBJECT_ID('AnhSanPham', 'U') IS NOT NULL DROP TABLE AnhSanPham;
IF OBJECT_ID('SanPham', 'U') IS NOT NULL DROP TABLE SanPham;
IF OBJECT_ID('DanhMuc', 'U') IS NOT NULL DROP TABLE DanhMuc;
IF OBJECT_ID('NguoiDung', 'U') IS NOT NULL DROP TABLE NguoiDung;
GO

-- 3. ĐỊNH NGHĨA CÁC BẢNG VỚI ĐẦY ĐỦ CÁC TRƯỜNG TRONG DỰ ÁN

-- [Bảng 1] NguoiDung: Quản lý khách hàng và nhân viên/admin
CREATE TABLE NguoiDung (
    id INT PRIMARY KEY IDENTITY(1,1),
    email NVARCHAR(255) UNIQUE NOT NULL,
    mat_khau_hash NVARCHAR(255) NOT NULL,
    ho_ten NVARCHAR(255) NOT NULL,
    so_dien_thoai NVARCHAR(20),
    vai_tro NVARCHAR(50) DEFAULT N'Khách hàng', -- 'Khách hàng', 'Admin', 'Admin Tổng'
    anh_dai_dien NVARCHAR(500),
    dang_hoat_dong BIT DEFAULT 1,
    ngay_tao DATETIME DEFAULT GETDATE()
);

-- [Bảng 2] DanhMuc: Phân loại sản phẩm
CREATE TABLE DanhMuc (
    id INT PRIMARY KEY IDENTITY(1,1),
    ten_danh_muc NVARCHAR(255) NOT NULL,
    duong_dan_seo NVARCHAR(255) UNIQUE NOT NULL
);

-- [Bảng 3] SanPham: Thông tin chi tiết sản phẩm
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

-- [Bảng 4] AnhSanPham: Hình ảnh chi tiết cho từng sản phẩm
CREATE TABLE AnhSanPham (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_san_pham INT FOREIGN KEY REFERENCES SanPham(id) ON DELETE CASCADE,
    duong_dan_anh NVARCHAR(500) NOT NULL,
    la_anh_chinh BIT DEFAULT 0
);

-- [Bảng 5] DonHang: Thông tin đơn đặt hàng
CREATE TABLE DonHang (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_nguoi_dung INT FOREIGN KEY REFERENCES NguoiDung(id),
    tong_tien_hang DECIMAL(18,2) NOT NULL,
    dia_chi_giao_hang NVARCHAR(500) NOT NULL,
    phuong_thuc_thanh_toan NVARCHAR(50) DEFAULT 'COD', -- 'COD', 'VietQR', 'Chuyển khoản'
    trang_thai_don_hang NVARCHAR(50) DEFAULT N'Chờ xác nhận',
    ngay_dat DATETIME DEFAULT GETDATE()
);

-- [Bảng 6] ChiTietDonHang: Sản phẩm trong mỗi đơn hàng
CREATE TABLE ChiTietDonHang (
    id INT PRIMARY KEY IDENTITY(1,1),
    id_don_hang INT FOREIGN KEY REFERENCES DonHang(id) ON DELETE CASCADE,
    id_san_pham INT FOREIGN KEY REFERENCES SanPham(id),
    so_luong INT NOT NULL,
    gia_don_vi DECIMAL(18,2) NOT NULL
);

-- [Bảng 7] DanhMucBlog: Phân loại bài viết
CREATE TABLE DanhMucBlog (
    id INT PRIMARY KEY IDENTITY(1,1),
    ten NVARCHAR(255) NOT NULL
);

-- [Bảng 8] BaiViet: Tin tức, hướng dẫn chăm sóc cây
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

    noi_dung NVARCHAR(MAX),
    ngay_viet DATETIME DEFAULT GETDATE()
);

-- [Bảng 10] LienHe: Thông tin liên hệ từ khách hàng
CREATE TABLE LienHe (
    id INT PRIMARY KEY IDENTITY(1,1),
    ho_ten NVARCHAR(255) NOT NULL,
    email NVARCHAR(255) NOT NULL,
    tin_nhan NVARCHAR(MAX) NOT NULL,
    ngay_gui DATETIME DEFAULT GETDATE(),
    trang_thai NVARCHAR(50) DEFAULT N'Chưa xử lý' -- 'Chưa xử lý', 'Đã xử lý'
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

-- 5. KIỂM TRA SAU KHI CHÈN
SELECT 'Bảng' AS [Đối tượng], 'Số lượng' AS [Kết quả]
UNION ALL SELECT N'Người dùng', CAST(COUNT(*) AS NVARCHAR) FROM NguoiDung
UNION ALL SELECT N'Danh mục SP', CAST(COUNT(*) AS NVARCHAR) FROM DanhMuc
UNION ALL SELECT N'Sản phẩm', CAST(COUNT(*) AS NVARCHAR) FROM SanPham
UNION ALL SELECT N'Bài viết Blog', CAST(COUNT(*) AS NVARCHAR) FROM BaiViet;
GO
