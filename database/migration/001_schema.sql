-- ============================================================================
-- HỆ THỐNG QUẢN LÝ KÝ TÚC XÁ HOMESTAY DORM - POSTGRESQL SCHEMA (SUPABASE)
-- Thiết kế chi tiết Cơ sở dữ liệu dựa trên tệp DatabaseDesign.txt cập nhật mới nhất
-- ============================================================================

/*
DROP TABLE IF EXISTS "BienBanTraPhong" CASCADE;
DROP TABLE IF EXISTS "ChiPhiPhatSinh" CASCADE;
DROP TABLE IF EXISTS "BangDoiSoat" CASCADE;
DROP TABLE IF EXISTS "PhieuTraPhong" CASCADE;
DROP TABLE IF EXISTS "BaoCaoHuyLapHopDong" CASCADE;
DROP TABLE IF EXISTS "PhieuThu" CASCADE;
DROP TABLE IF EXISTS "BienBanBanGiao" CASCADE;
DROP TABLE IF EXISTS "PhiDichVu" CASCADE;
DROP TABLE IF EXISTS "DanhSachNguoiThue" CASCADE;
DROP TABLE IF EXISTS "HopDongThue" CASCADE;
DROP TABLE IF EXISTS "PDCThuePhong" CASCADE;
DROP TABLE IF EXISTS "PDCThueGiuong" CASCADE;
DROP TABLE IF EXISTS "PhieuDatCoc" CASCADE;
DROP TABLE IF EXISTS "DanhSachPhongHenXem" CASCADE;
DROP TABLE IF EXISTS "LichXemPhong" CASCADE;
DROP TABLE IF EXISTS "PhieuDangKy" CASCADE;
DROP TABLE IF EXISTS "NhanVienKeToan" CASCADE;
DROP TABLE IF EXISTS "NhanVienQuanLy" CASCADE;
DROP TABLE IF EXISTS "NhanVienSale" CASCADE;
DROP TABLE IF EXISTS "NguoiDung" CASCADE;
DROP TABLE IF EXISTS "KhachHang" CASCADE;
DROP TABLE IF EXISTS "DichVu" CASCADE;
DROP TABLE IF EXISTS "PhieuBaoTriTaiSan" CASCADE;
DROP TABLE IF EXISTS "TaiSan_Phong" CASCADE;
DROP TABLE IF EXISTS "TaiSan" CASCADE;
DROP TABLE IF EXISTS "PhieuBaoTriPhongGiuong" CASCADE;
DROP TABLE IF EXISTS "Giuong" CASCADE;
DROP TABLE IF EXISTS "Phong" CASCADE;
DROP TABLE IF EXISTS "ChiNhanh" CASCADE;
DROP TABLE IF EXISTS "DieuKienThue" CASCADE;
DROP TABLE IF EXISTS "NoiQuy" CASCADE;
*/

CREATE TABLE IF NOT EXISTS "NoiQuy" (
  "MaNoiQuy" VARCHAR(20) PRIMARY KEY,
  "TenNoiQuy" VARCHAR(100) NOT NULL,
  "MoTa" TEXT,
  "TrangThai" VARCHAR(50) DEFAULT 'Hoạt động'
);

CREATE TABLE IF NOT EXISTS "DieuKienThue" (
  "MaDKT" VARCHAR(20) PRIMARY KEY,
  "TenDKT" VARCHAR(100) NOT NULL,
  "MoTa" TEXT,
  "TrangThai" VARCHAR(50) DEFAULT 'Hoạt động'
);

CREATE TABLE IF NOT EXISTS "ChiNhanh" (
  "MaCN" VARCHAR(20) PRIMARY KEY,
  "TenCN" VARCHAR(100) NOT NULL,
  "DiaChi" VARCHAR(255) NOT NULL,
  "SoDienThoai" VARCHAR(20)
);

CREATE TABLE IF NOT EXISTS "Phong" (
  "MaPhong" VARCHAR(20) PRIMARY KEY,
  "SoPhong" VARCHAR(20) NOT NULL,
  "GioiTinhChoPhep" VARCHAR(10) CHECK ("GioiTinhChoPhep" IN ('Nam', 'Nữ')),
  "SoGiuongToiDa" INT NOT NULL,
  "SoGiuongDaThue" INT DEFAULT 0,
  "GiaThueNguyenPhong" BIGINT,
  "MoTaPhong" TEXT,
  "TrangThai" VARCHAR(50) DEFAULT 'Trống',
  "MaCN" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaCN") REFERENCES "ChiNhanh"("MaCN") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "Giuong" (
  "MaPhong" VARCHAR(20),
  "STTGiuong" INTEGER,
  "GiaThueGiuong" BIGINT NOT NULL,
  "TrangThai" VARCHAR(50) DEFAULT 'Trống',
  PRIMARY KEY ("MaPhong", "STTGiuong"),
  FOREIGN KEY ("MaPhong") REFERENCES "Phong"("MaPhong") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "PhieuBaoTriPhongGiuong" (
  "MaBaoTri" VARCHAR(20) PRIMARY KEY,
  "MaPhong" VARCHAR(20) NOT NULL,
  "STTGiuong" INT NOT NULL,
  "LyDoBaoTri" TEXT NOT NULL,
  "MucDoNang" VARCHAR(50) CHECK ("MucDoNang" IN ('Nhẹ', 'Trung bình', 'Nghiêm trọng')),
  "NgayBD" DATE NOT NULL DEFAULT CURRENT_DATE,
  "NgayKT" DATE,
  "TrangThai" VARCHAR(50) DEFAULT 'Đang bảo trì',
  FOREIGN KEY ("MaPhong", "STTGiuong") REFERENCES "Giuong"("MaPhong", "STTGiuong") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "TaiSan" (
  "MaTaiSan" VARCHAR(20) PRIMARY KEY,
  "TenTaiSan" VARCHAR(100) NOT NULL,
  "GiaTienTaiSan" BIGINT NOT NULL
);

CREATE TABLE IF NOT EXISTS "TaiSan_Phong" (
  "STTTaiSan" SERIAL UNIQUE,
  "MaTaiSan" VARCHAR(20),
  "MaPhong" VARCHAR(20),
  "TrangThai" VARCHAR(50) DEFAULT 'Bình thường',
  PRIMARY KEY ("STTTaiSan", "MaTaiSan", "MaPhong"),
  FOREIGN KEY ("MaTaiSan") REFERENCES "TaiSan"("MaTaiSan") ON DELETE RESTRICT,
  FOREIGN KEY ("MaPhong") REFERENCES "Phong"("MaPhong") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "PhieuBaoTriTaiSan" (
  "MaBaoTriTS" VARCHAR(20) PRIMARY KEY,
  "MaPhong" VARCHAR(20) NOT NULL,
  "MaTaiSan" VARCHAR(20) NOT NULL,
  "STTTaiSan" INT NOT NULL,
  "LyDoBaoTri" TEXT NOT NULL,
  "MucDoNang" VARCHAR(50) CHECK ("MucDoNang" IN ('Nhẹ', 'Trung bình', 'Nghiêm trọng')),
  "NgayBD" DATE NOT NULL DEFAULT CURRENT_DATE,
  "NgayKT" DATE,
  "TrangThai" VARCHAR(50) DEFAULT 'Đang bảo trì',
  FOREIGN KEY ("STTTaiSan", "MaTaiSan", "MaPhong") REFERENCES "TaiSan_Phong"("STTTaiSan", "MaTaiSan", "MaPhong") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "DichVu" (
  "MaDV" VARCHAR(20) PRIMARY KEY,
  "TenDV" VARCHAR(100) NOT NULL,
  "DonGia" BIGINT NOT NULL,
  "DonViTinh" VARCHAR(20) NOT NULL,
  "TinhTrang" VARCHAR(50) DEFAULT 'Đang kinh doanh'
);

CREATE TABLE IF NOT EXISTS "KhachHang" (
  "MaKH" VARCHAR(20) PRIMARY KEY,
  "HoTen" VARCHAR(100) NOT NULL,
  "Email" VARCHAR(100),
  "SoDienThoai" VARCHAR(20) NOT NULL,
  "CCCD" VARCHAR(20) NOT NULL UNIQUE,
  "GioiTinh" VARCHAR(10) CHECK ("GioiTinh" IN ('Nam', 'Nữ')),
  "NgaySinh" DATE,
  "TrangThai" VARCHAR(50) DEFAULT 'Hoạt động'
);

CREATE TABLE IF NOT EXISTS "NguoiDung" (
  "MaND" VARCHAR(20) PRIMARY KEY,
  "HoTen" VARCHAR(100) NOT NULL,
  "Email" VARCHAR(100) NOT NULL UNIQUE,
  "MatKhau" VARCHAR(255) NOT NULL,
  "SoDienThoai" VARCHAR(20),
  "CCCD" VARCHAR(20),
  "GioiTinh" VARCHAR(10) CHECK ("GioiTinh" IN ('Nam', 'Nữ')),
  "NgaySinh" DATE,
  "LoaiND" VARCHAR(50) NOT NULL CHECK ("LoaiND" IN ('Nhân viên Sale', 'Quản lý', 'Kế toán', 'Quản trị', 'Khách hàng')),
  "TrangThai" VARCHAR(50) DEFAULT 'Hoạt động'
);

CREATE TABLE IF NOT EXISTS "NhanVienSale" (
  "MaNV" VARCHAR(20) PRIMARY KEY,
  FOREIGN KEY ("MaNV") REFERENCES "NguoiDung"("MaND") ON DELETE CASCADE
);



CREATE TABLE IF NOT EXISTS "NhanVienQuanLy" (
  "MaNV" VARCHAR(20) PRIMARY KEY,
  FOREIGN KEY ("MaNV") REFERENCES "NguoiDung"("MaND") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "NhanVienKeToan" (
  "MaNV" VARCHAR(20) PRIMARY KEY,
  FOREIGN KEY ("MaNV") REFERENCES "NguoiDung"("MaND") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "PhieuDangKy" (
  "MaPhieuDK" VARCHAR(20) PRIMARY KEY,
  "NgayLap" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "HinhThucDatPhong" VARCHAR(50) CHECK ("HinhThucDatPhong" IN ('Đặt phòng', 'Đặt giường')),
  "SoLuong" INT NOT NULL,
  "MucGia" BIGINT,
  "GioiTinh" VARCHAR(10) CHECK ("GioiTinh" IN ('Nam', 'Nữ', 'Cả hai')),
  "KhuVucMongMuon" VARCHAR(100),
  "ThoiGianThue" INT NOT NULL,
  "TieuChiKhac" TEXT,
  "NgayDuKienVaoO" DATE NOT NULL,
  "TrangThai" VARCHAR(50) DEFAULT 'Chờ xử lý',
  "MaKH" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaKH") REFERENCES "KhachHang"("MaKH") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "LichXemPhong" (
  "MaLich" VARCHAR(20) PRIMARY KEY,
  "NgayHen" TIMESTAMP NOT NULL,
  "TrangThai" VARCHAR(50) DEFAULT 'Chờ xem',
  "MaPhieuDK" VARCHAR(20) NOT NULL,
  "MaNV_Sale" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaPhieuDK") REFERENCES "PhieuDangKy"("MaPhieuDK") ON DELETE RESTRICT,
  FOREIGN KEY ("MaNV_Sale") REFERENCES "NhanVienSale"("MaNV") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "DanhSachPhongHenXem" (
  "MaPhong" VARCHAR(20),
  "MaLich" VARCHAR(20),
  "KetQua" VARCHAR(100),
  PRIMARY KEY ("MaPhong", "MaLich"),
  FOREIGN KEY ("MaPhong") REFERENCES "Phong"("MaPhong") ON DELETE RESTRICT,
  FOREIGN KEY ("MaLich") REFERENCES "LichXemPhong"("MaLich") ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS "PhieuDatCoc" (
  "MaPhieuDC" VARCHAR(20) PRIMARY KEY,
  "SoTienCoc" BIGINT NOT NULL,
  "HanThanhToan" TIMESTAMP NOT NULL,
  "NgayThanhToan" TIMESTAMP,
  "NgayNhanPhong" DATE NOT NULL,
  "TrangThai" VARCHAR(50) DEFAULT 'Chờ xử lý',
  "MaKH" VARCHAR(20) NOT NULL,
  "MaNV_Sale" VARCHAR(20) NOT NULL,
  "MaNV_KeToan" VARCHAR(20),
  "PhuongThucThanhToan" VARCHAR(50) CHECK ("PhuongThucThanhToan" IN ('Tiền mặt', 'Banking')),
  "AnhBill" VARCHAR(255),
  "MaPhieuDK" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaKH") REFERENCES "KhachHang"("MaKH") ON DELETE RESTRICT,
  FOREIGN KEY ("MaNV_Sale") REFERENCES "NhanVienSale"("MaNV") ON DELETE RESTRICT,
  FOREIGN KEY ("MaNV_KeToan") REFERENCES "NhanVienKeToan"("MaNV") ON DELETE RESTRICT,
  FOREIGN KEY ("MaPhieuDK") REFERENCES "PhieuDangKy"("MaPhieuDK") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "PDCThueGiuong" (
  "MaPhieuDC" VARCHAR(20),
  "STTGiuong" INT,
  "MaPhong" VARCHAR(20),
  PRIMARY KEY ("MaPhieuDC", "STTGiuong", "MaPhong"),
  FOREIGN KEY ("MaPhieuDC") REFERENCES "PhieuDatCoc"("MaPhieuDC") ON DELETE CASCADE,
  FOREIGN KEY ("MaPhong", "STTGiuong") REFERENCES "Giuong"("MaPhong", "STTGiuong") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "PDCThuePhong" (
  "MaPhieuDC" VARCHAR(20),
  "MaPhong" VARCHAR(20),
  PRIMARY KEY ("MaPhieuDC", "MaPhong"),
  FOREIGN KEY ("MaPhieuDC") REFERENCES "PhieuDatCoc"("MaPhieuDC") ON DELETE CASCADE,
  FOREIGN KEY ("MaPhong") REFERENCES "Phong"("MaPhong") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "HopDongThue" (
  "MaHopDong" VARCHAR(20) PRIMARY KEY,
  "TienThuePhongGiuong" BIGINT NOT NULL,
  "SoLuongNguoi" INT NOT NULL,
  "NgayBD" DATE NOT NULL,
  "NgayKT" DATE NOT NULL,
  "QuyDinh" TEXT,
  "SoThangThue" INT NOT NULL,
  "TrangThai" VARCHAR(50) DEFAULT 'Chờ thanh toán kỳ đầu',
  "MaKH" VARCHAR(20) NOT NULL,
  "MaNV_KeToan" VARCHAR(20) NOT NULL,
  "MaPhieuDC" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaKH") REFERENCES "KhachHang"("MaKH") ON DELETE RESTRICT,
  FOREIGN KEY ("MaNV_KeToan") REFERENCES "NhanVienKeToan"("MaNV") ON DELETE RESTRICT,
  FOREIGN KEY ("MaPhieuDC") REFERENCES "PhieuDatCoc"("MaPhieuDC") ON DELETE RESTRICT,
  CONSTRAINT chk_dates CHECK ("NgayKT" > "NgayBD")
);

CREATE TABLE IF NOT EXISTS "DanhSachNguoiThue" (
  "MaHopDong" VARCHAR(20),
  "MaKH" VARCHAR(20),
  PRIMARY KEY ("MaHopDong", "MaKH"),
  FOREIGN KEY ("MaHopDong") REFERENCES "HopDongThue"("MaHopDong") ON DELETE CASCADE,
  FOREIGN KEY ("MaKH") REFERENCES "KhachHang"("MaKH") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "PhiDichVu" (
  "MaHopDong" VARCHAR(20),
  "MaDV" VARCHAR(20),
  "TongDonGia" BIGINT NOT NULL,
  PRIMARY KEY ("MaHopDong", "MaDV"),
  FOREIGN KEY ("MaHopDong") REFERENCES "HopDongThue"("MaHopDong") ON DELETE CASCADE,
  FOREIGN KEY ("MaDV") REFERENCES "DichVu"("MaDV") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "BienBanBanGiao" (
  "MaBienBan" VARCHAR(20) PRIMARY KEY,
  "HienTrangKhiVuc" TEXT,
  "MaNVLap" VARCHAR(20) NOT NULL,
  "NgayBanGiao" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "TinhTrangTaiSan" TEXT,
  "SoChiaKhoaBanGiao" INT DEFAULT 0,
  "SoTheBanGiao" INT DEFAULT 0,
  "GhiChu" TEXT,
  "TrangThai" VARCHAR(50) DEFAULT 'Hoàn tất',
  "MaHopDong" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaNVLap") REFERENCES "NhanVienQuanLy"("MaNV") ON DELETE RESTRICT,
  FOREIGN KEY ("MaHopDong") REFERENCES "HopDongThue"("MaHopDong") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "PhieuThu" (
  "MaHopDong" VARCHAR(20),
  "STTKyThu" INT,
  "LoaiPhieuThu" VARCHAR(50) NOT NULL,
  "NgayBD" DATE,
  "NgayKT" DATE,
  "TienThuePhongGiuong" BIGINT NOT NULL,
  "ChiSoDien" INT,
  "ChiSoNuoc" INT,
  "TongTienCanDong" BIGINT NOT NULL,
  "NgayLap" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "NgayKHThanhToan" TIMESTAMP,
  "PhuongThucThanhToan" VARCHAR(50) CHECK ("PhuongThucThanhToan" IN ('Tiền mặt', 'Banking')),
  "MaKeToan" VARCHAR(20),
  "TrangThai" VARCHAR(50) DEFAULT 'Chưa thanh toán',
  PRIMARY KEY ("MaHopDong", "STTKyThu"),
  FOREIGN KEY ("MaHopDong") REFERENCES "HopDongThue"("MaHopDong") ON DELETE CASCADE,
  FOREIGN KEY ("MaKeToan") REFERENCES "NhanVienKeToan"("MaNV") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "BaoCaoHuyLapHopDong" (
  "MaPhieuHuy" VARCHAR(20) PRIMARY KEY,
  "LyDoHuy" TEXT NOT NULL,
  "NgayLap" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "SoTienHoanLai" BIGINT NOT NULL DEFAULT 0,
  "PhuongThucThanhToan" VARCHAR(50) CHECK ("PhuongThucThanhToan" IN ('Tiền mặt', 'Banking')),
  "MaPhieuDC" VARCHAR(20) NOT NULL,
  "MaNV_Sale" VARCHAR(20) NOT NULL,
  "MaNV_KeToan" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaPhieuDC") REFERENCES "PhieuDatCoc"("MaPhieuDC") ON DELETE RESTRICT,
  FOREIGN KEY ("MaNV_Sale") REFERENCES "NhanVienSale"("MaNV") ON DELETE RESTRICT,
  FOREIGN KEY ("MaNV_KeToan") REFERENCES "NhanVienKeToan"("MaNV") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "PhieuTraPhong" (
  "MaPhieuTP" VARCHAR(20) PRIMARY KEY,
  "NgayDKTra" DATE NOT NULL,
  "NgayTraThucTe" DATE,
  "LyDo" TEXT,
  "TrangThai" VARCHAR(50) DEFAULT 'Chờ ghi nhận tình trạng tài sản',
  "MaHopDong" VARCHAR(20) NOT NULL,
  "MaNV_QuanLy" VARCHAR(20),
  FOREIGN KEY ("MaHopDong") REFERENCES "HopDongThue"("MaHopDong") ON DELETE RESTRICT,
  FOREIGN KEY ("MaNV_QuanLy") REFERENCES "NhanVienQuanLy"("MaNV") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "BangDoiSoat" (
  "MaDoiSoat" VARCHAR(20) PRIMARY KEY,
  "MaPhieuTP" VARCHAR(20) NOT NULL,
  "NgayLap" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "MaKeToan" VARCHAR(20) NOT NULL,
  "SoThangThue" INT NOT NULL,
  "TyLeHoanCoc" FLOAT NOT NULL,
  "TienCocDuocNhan" BIGINT NOT NULL,
  "TienThueNo" BIGINT DEFAULT 0,
  "TienDienNo" BIGINT DEFAULT 0,
  "TienNuocNo" BIGINT DEFAULT 0,
  "TongTienDVNo" BIGINT DEFAULT 0,
  "ChiPhiHuHong" BIGINT DEFAULT 0,
  "TongTienPhatDoViPham" BIGINT DEFAULT 0,
  "TongTienTraThem" BIGINT DEFAULT 0,
  "SoTienChenhLech" BIGINT NOT NULL,
  "MinhChungTraTien" VARCHAR(255),
  "PhuongThucThanhToan" VARCHAR(50),
  "TrangThai" VARCHAR(50) DEFAULT 'Chờ thanh lý',
  FOREIGN KEY ("MaPhieuTP") REFERENCES "PhieuTraPhong"("MaPhieuTP") ON DELETE RESTRICT,
  FOREIGN KEY ("MaKeToan") REFERENCES "NhanVienKeToan"("MaNV") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "ChiPhiPhatSinh" (
  "MaPhieuTP" VARCHAR(20),
  "STTKhauTru" INT,
  "STTTaiSan" INT NOT NULL,
  "NoiDungHuHong" TEXT NOT NULL,
  "SoTienKhauTru" BIGINT NOT NULL,
  "GhiChu" TEXT,
  PRIMARY KEY ("MaPhieuTP", "STTKhauTru"),
  FOREIGN KEY ("MaPhieuTP") REFERENCES "PhieuTraPhong"("MaPhieuTP") ON DELETE CASCADE,
  FOREIGN KEY ("STTTaiSan") REFERENCES "TaiSan_Phong"("STTTaiSan") ON DELETE RESTRICT
);

CREATE TABLE IF NOT EXISTS "BienBanTraPhong" (
  "MaBienBanTP" VARCHAR(20) PRIMARY KEY,
  "NgayTra" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  "SoChiaKhoaThuHoi" INT DEFAULT 0,
  "SoTheThuHoi" INT DEFAULT 0,
  "MaPhieuTP" VARCHAR(20) NOT NULL,
  FOREIGN KEY ("MaPhieuTP") REFERENCES "PhieuTraPhong"("MaPhieuTP") ON DELETE RESTRICT
);

CREATE INDEX IF NOT EXISTS idx_nguoi_dung_email_lower ON "NguoiDung" (LOWER("Email"));
CREATE INDEX IF NOT EXISTS idx_khach_hang_cccd ON "KhachHang" ("CCCD");
CREATE INDEX IF NOT EXISTS idx_khach_hang_sdt ON "KhachHang" ("SoDienThoai");
CREATE INDEX IF NOT EXISTS idx_hop_dong_trang_thai ON "HopDongThue" ("TrangThai");
CREATE INDEX IF NOT EXISTS idx_phieu_dat_coc_trang_thai ON "PhieuDatCoc" ("TrangThai");
CREATE INDEX IF NOT EXISTS idx_phieu_thu_trang_thai ON "PhieuThu" ("TrangThai");
