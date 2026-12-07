-- ============================================================================
-- SEED DATA - HOMESTAY DORM MANAGEMENT SYSTEM
-- Synthetic demo records. Customer contact values use reserved emails and placeholder numbers.
-- ============================================================================

-- Xóa dữ liệu cũ trước khi nạp (Theo thứ tự ngược lại của khóa ngoại để tránh lỗi)
TRUNCATE TABLE
  "BienBanTraPhong",
  "ChiPhiPhatSinh",
  "BangDoiSoat",
  "PhieuTraPhong",
  "BaoCaoHuyLapHopDong",
  "PhieuThu",
  "BienBanBanGiao",
  "PhiDichVu",
  "DanhSachNguoiThue",
  "HopDongThue",
  "PDCThuePhong",
  "PDCThueGiuong",
  "PhieuDatCoc",
  "DanhSachPhongHenXem",
  "LichXemPhong",
  "PhieuDangKy",
  "NhanVienKeToan",
  "NhanVienQuanLy",
  "NhanVienSale",
  "NguoiDung",
  "KhachHang",
  "DichVu",
  "PhieuBaoTriTaiSan",
  "TaiSan_Phong",
  "TaiSan",
  "PhieuBaoTriPhongGiuong",
  "Giuong",
  "Phong",
  "ChiNhanh",
  "DieuKienThue",
  "NoiQuy"
RESTART IDENTITY CASCADE;

-- ============================================================================
-- 0. CỤM NỘI QUY VÀ ĐIỀU KIỆN THUÊ
-- ============================================================================
INSERT INTO "NoiQuy" ("MaNoiQuy", "TenNoiQuy", "MoTa", "TrangThai") VALUES
('NQ_001', 'Nội quy an ninh & giờ giấc', 'Không ra ngoài hoặc về muộn sau 23h00 hàng ngày. Khách ngoài không được ở lại qua đêm.', 'Hoạt động'),
('NQ_002', 'Nội quy giữ vệ sinh chung', 'Phải dọn dẹp phòng ở ngăn nắp, vệ sinh khu vực bếp và nhà vệ sinh chung theo lịch phân công.', 'Hoạt động'),
('NQ_003', 'Quy định phòng cháy chữa cháy', 'Không nấu ăn bằng bếp gas trong phòng, không tàng trữ chất dễ cháy nổ.', 'Hoạt động');

INSERT INTO "DieuKienThue" ("MaDKT", "TenDKT", "MoTa", "TrangThai") VALUES
('DKT_001', 'Độ tuổi quy định', 'Khách thuê phải nằm trong độ tuổi từ 18 đến 35 tuổi.', 'Hoạt động'),
('DKT_002', 'Giấy tờ tùy thân hợp lệ', 'Có căn cước công dân hoặc hộ chiếu còn hạn sử dụng.', 'Hoạt động'),
('DKT_003', 'Ràng buộc thời gian thuê tối thiểu', 'Thời hạn thuê tối thiểu theo hợp đồng ký kết là 6 tháng.', 'Hoạt động');

-- ============================================================================
-- 1. CỤM DANH MỤC & QUẢN LÝ PHÒNG
-- ============================================================================
INSERT INTO "ChiNhanh" ("MaCN", "TenCN", "DiaChi", "SoDienThoai") VALUES
('CN_001', 'Chi nhánh Demo 001', 'Địa chỉ demo 001', NULL),
('CN_002', 'Chi nhánh Demo 002', 'Địa chỉ demo 002', NULL);

-- Phòng có các loại trạng thái: Trống, Đang xử lý, Đã đặt, Có người ở, Bảo trì
INSERT INTO "Phong" ("MaPhong", "SoPhong", "GioiTinhChoPhep", "SoGiuongToiDa", "SoGiuongDaThue", "GiaThueNguyenPhong", "MoTaPhong", "TrangThai", "MaCN") VALUES
('PH_001', 'Room 101', 'Nam', 4, 0, 8000000, 'Phòng lớn tầng trệt, đầy đủ máy lạnh, tủ lạnh, bếp riêng', 'Trống', 'CN_001'),
('PH_002', 'Room 102', 'Nữ', 2, 0, 5000000, 'Phòng khép kín dành cho nữ, ban công thoáng mát', 'Trống', 'CN_001'),
('PH_003', 'Room 201', 'Nam', 4, 0, 7500000, 'Phòng gác lửng tầng 2 dành cho nam, ban công hướng phố', 'Trống', 'CN_002'),
('PH_004', 'Room 202', 'Nữ', 2, 0, 4800000, 'Phòng nhỏ ấm cúng tầng 2 đầy đủ tiện ích', 'Trống', 'CN_002'),
('PH_005', 'Room 203', 'Nam', 2, 0, 4000000, 'Phòng bảo trì sửa chữa cửa chính và ban công', 'Trống', 'CN_002'),
('PH_006', 'Room 204', 'Nữ', 4, 0, 8800000, 'Phòng ghép nữ cao cấp tầng 3', 'Trống', 'CN_002'),
('PH_007', 'Room 205', 'Nữ', 2, 0, 4400000, 'Phòng ghép nữ tầng 3 thoáng mát', 'Trống', 'CN_002'),
('PH_008', 'Room 206', 'Nam', 2, 0, 4000000, 'Phòng đang xử lý bàn giao cho khách', 'Trống', 'CN_002'),
('PH_009', 'Room 207', 'Nam', 4, 0, 8000000, 'Phòng đã cọc nguyên phòng', 'Trống', 'CN_002');

-- Giường có các loại trạng thái: Trống, Đang xử lý, Đã đặt, Có người ở, Bảo trì
INSERT INTO "Giuong" ("MaPhong", "STTGiuong", "GiaThueGiuong", "TrangThai") VALUES
('PH_001', 1, 2000000, 'Trống'),
('PH_001', 2, 2000000, 'Trống'),
('PH_001', 3, 2000000, 'Trống'),
('PH_001', 4, 2000000, 'Trống'),
('PH_002', 5, 2500000, 'Trống'),
('PH_002', 6, 2500000, 'Trống'),
('PH_003', 7, 1875000, 'Trống'),
('PH_003', 8, 1875000, 'Trống'),
('PH_003', 9, 1875000, 'Trống'),
('PH_003', 10, 1875000, 'Trống'),
('PH_004', 11, 2400000, 'Trống'),
('PH_004', 12, 2400000, 'Trống'),
('PH_005', 13, 2000000, 'Trống'),
('PH_005', 14, 2000000, 'Trống'),
('PH_006', 15, 2200000, 'Trống'),
('PH_006', 16, 2200000, 'Trống'),
('PH_006', 17, 2200000, 'Trống'),
('PH_006', 18, 2200000, 'Trống'),
('PH_007', 19, 2200000, 'Trống'),
('PH_007', 20, 2200000, 'Trống');

-- ============================================================================
-- 2. CỤM QUẢN LÝ TÀI SẢN & DỊCH VỤ
-- ============================================================================
INSERT INTO "TaiSan" ("MaTaiSan", "TenTaiSan", "GiaTienTaiSan") VALUES
('TS_001', 'Máy lạnh Daikin 1.5 HP', 12000000),
('TS_002', 'Tủ lạnh Panasonic 180L', 7500000),
('TS_003', 'Giường gỗ sồi 1m2', 3500000),
('TS_004', 'Tủ quần áo gỗ 2 cánh', 2800000),
('TS_005', 'Bếp từ đôi Sunhouse', 3200000);

-- Chèn thiết bị vật lý cụ thể vào các phòng
INSERT INTO "TaiSan_Phong" ("MaTaiSan", "MaPhong", "TrangThai") VALUES
('TS_001', 'PH_001', 'Bình thường'),
('TS_002', 'PH_001', 'Bình thường'),
('TS_003', 'PH_001', 'Bình thường'),
('TS_004', 'PH_001', 'Bình thường'),
('TS_005', 'PH_001', 'Bình thường'),
('TS_001', 'PH_002', 'Bình thường'),
('TS_003', 'PH_002', 'Bình thường'),
('TS_001', 'PH_003', 'Bình thường'),
('TS_002', 'PH_003', 'Bình thường'),
('TS_003', 'PH_003', 'Bình thường');

INSERT INTO "DichVu" ("MaDV", "TenDV", "DonGia", "DonViTinh", "TinhTrang") VALUES
('DV_001', 'Điện sinh hoạt', 3500, 'kWh', 'Đang kinh doanh'),
('DV_002', 'Nước sinh hoạt', 15000, 'm3', 'Đang kinh doanh'),
('DV_003', 'Combo Internet & Dọn dẹp vệ sinh phòng', 150000, 'tháng/người', 'Đang kinh doanh'),
('DV_004', 'Dịch vụ gửi xe máy', 100000, 'tháng/xe', 'Đang kinh doanh'),
('DV_005', 'Giặt ủi sấy khô quần áo', 20000, 'lượt', 'Đang kinh doanh');

-- ============================================================================
-- 3. CỤM KHÁCH HÀNG & NGƯỜI DÙNG HỆ THỐNG
-- ============================================================================
INSERT INTO "KhachHang" ("MaKH", "HoTen", "Email", "SoDienThoai", "CCCD", "GioiTinh", "NgaySinh", "TrangThai") VALUES
('KH_001', 'Khách demo 001', 'khach-001@example.com', '0000000001', '000000000001', 'Nữ', '2000-01-01', 'Hoạt động'),
('KH_002', 'Khách demo 002', 'khach-002@example.com', '0000000002', '000000000002', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_003', 'Khách demo 003', 'khach-003@example.com', '0000000003', '000000000003', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_004', 'Khách demo 004', 'khach-004@example.com', '0000000004', '000000000004', 'Nữ', '2000-01-01', 'Hoạt động'),
('KH_005', 'Khách demo 005', 'khach-005@example.com', '0000000005', '000000000005', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_006', 'Khách demo 006', 'khach-006@example.com', '0000000006', '000000000006', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_007', 'Khách demo 007', 'khach-007@example.com', '0000000007', '000000000007', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_008', 'Khách demo 008', 'khach-008@example.com', '0000000008', '000000000008', 'Nữ', '2000-01-01', 'Hoạt động'),
('KH_009', 'Khách demo 009', 'khach-009@example.com', '0000000009', '000000000009', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_010', 'Khách demo 010', 'khach-010@example.com', '0000000010', '000000000010', 'Nữ', '2000-01-01', 'Hoạt động'),
('KH_011', 'Khách demo 011', 'khach-011@example.com', '0000000011', '000000000011', 'Nữ', '2000-01-01', 'Hoạt động'),
('KH_012', 'Khách demo 012', 'khach-012@example.com', '0000000012', '000000000012', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_013', 'Khách demo 013', 'khach-013@example.com', '0000000013', '000000000013', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_014', 'Khách demo 014', 'khach-014@example.com', '0000000014', '000000000014', 'Nữ', '2000-01-01', 'Hoạt động'),
('KH_015', 'Khách demo 015', 'khach-015@example.com', '0000000015', '000000000015', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_016', 'Khách demo 016', 'khach-016@example.com', '0000000016', '000000000016', 'Nam', '2000-01-01', 'Hoạt động'),
('KH_017', 'Khách demo 017', 'khach-017@example.com', '0000000017', '000000000017', 'Nữ', '2000-01-01', 'Hoạt động'),
('KH_018', 'Khách demo 018', 'khach-018@example.com', '0000000018', '000000000018', 'Nam', '2000-01-01', 'Hoạt động');

INSERT INTO "NguoiDung" ("MaND", "HoTen", "Email", "MatKhau", "SoDienThoai", "CCCD", "GioiTinh", "NgaySinh", "LoaiND", "TrangThai") VALUES
('ND_001', 'Nhân viên Sale demo', 'sale@homestay.local', '123', NULL, NULL, 'Nam', NULL, 'Nhân viên Sale', 'Hoạt động'),
('ND_002', 'Kế toán demo', 'accounting@homestay.local', '123', NULL, NULL, 'Nam', NULL, 'Kế toán', 'Hoạt động'),
('ND_003', 'Quản lý demo', 'manager@homestay.local', '123', NULL, NULL, 'Nam', NULL, 'Quản lý', 'Hoạt động'),
('ND_004', 'Quản trị demo', 'staff@homestay.local', '123', NULL, NULL, 'Nam', NULL, 'Quản trị', 'Hoạt động');

INSERT INTO "NhanVienSale" ("MaNV") VALUES ('ND_001');
INSERT INTO "NhanVienKeToan" ("MaNV") VALUES ('ND_002');
INSERT INTO "NhanVienQuanLy" ("MaNV") VALUES ('ND_003');

-- ============================================================================
-- 4. CỤM GIAO DỊCH, ĐẶT PHÒNG & HỢP ĐỒNG
-- ============================================================================
-- Phiếu đăng ký có 3 loại trạng thái: Chờ xử lý, Hoàn tất, Hủy
INSERT INTO "PhieuDangKy" ("MaPhieuDK", "HinhThucDatPhong", "SoLuong", "MucGia", "GioiTinh", "KhuVucMongMuon", "ThoiGianThue", "TieuChiKhac", "NgayDuKienVaoO", "TrangThai", "MaKH") VALUES
('PDK_001', 'Đặt giường', 1, 2000000, 'Nữ', 'Quận 1', 6, 'Phòng yên tĩnh', '2026-07-10', 'Hoàn tất', 'KH_001'),
('PDK_002', 'Đặt phòng', 4, 8000000, 'Nam', 'Quận 1', 12, 'Có điều hòa', '2026-07-15', 'Hoàn tất', 'KH_002'),
('PDK_003', 'Đặt giường', 1, 1875000, 'Nam', 'Bình Thạnh', 6, 'Gần xe buýt', '2026-07-20', 'Hủy', 'KH_003'),
('PDK_004', 'Đặt giường', 1, 2500000, 'Nam', 'Quận 1', 6, 'Tầng cao', '2026-07-12', 'Đang đặt cọc', 'KH_006'),
('PDK_005', 'Đặt giường', 1, 1875000, 'Nam', 'Bình Thạnh', 6, 'Gần công viên', '2026-07-15', 'Đang đặt cọc', 'KH_007'),
('PDK_006', 'Đặt giường', 1, 1875000, 'Nữ', 'Bình Thạnh', 6, 'Gần trường học', '2026-07-16', 'Đang đặt cọc', 'KH_008'),
('PDK_007', 'Đặt giường', 1, 1875000, 'Nam', 'Bình Thạnh', 6, 'Có tủ quần áo', '2026-07-17', 'Đang đặt cọc', 'KH_009'),
('PDK_008', 'Đặt giường', 1, 1875000, 'Nữ', 'Bình Thạnh', 6, 'Phòng sạch sẽ', '2026-07-18', 'Hoàn tất', 'KH_010'),
('PDK_009', 'Đặt giường', 1, 2400000, 'Nữ', 'Bình Thạnh', 6, 'Có máy giặt', '2026-07-19', 'Hoàn tất', 'KH_011'),
('PDK_010', 'Đặt giường', 1, 2400000, 'Nam', 'Bình Thạnh', 12, 'Có ban công', '2026-07-20', 'Hoàn tất', 'KH_012'),
('PDK_011', 'Đặt giường', 1, 2200000, 'Nam', 'Bình Thạnh', 6, 'Yên tĩnh', '2026-07-21', 'Hoàn tất', 'KH_013'),
('PDK_012', 'Đặt giường', 1, 2200000, 'Nữ', 'Bình Thạnh', 12, 'Đầy đủ tiện ích', '2026-07-22', 'Hoàn tất', 'KH_014'),
('PDK_013', 'Đặt giường', 1, 2200000, 'Nam', 'Bình Thạnh', 6, 'Gần siêu thị', '2026-07-23', 'Hoàn tất', 'KH_015'),
('PDK_014', 'Đặt giường', 1, 2200000, 'Nam', 'Bình Thạnh', 12, 'Phòng nam', '2026-07-24', 'Hoàn tất', 'KH_016'),
('PDK_015', 'Đặt giường', 1, 2200000, 'Nữ', 'Bình Thạnh', 6, 'Phòng nữ', '2026-07-25', 'Hoàn tất', 'KH_017'),
('PDK_016', 'Đặt giường', 1, 1875000, 'Nam', 'Bình Thạnh', 6, 'Chờ xử lý', '2026-07-26', 'Chờ xử lý', 'KH_003'),
('PDK_017', 'Đặt phòng', 1, 8000000, 'Nam', 'Bình Thạnh', 12, 'Thuê nguyên căn', '2026-07-27', 'Hoàn tất', 'KH_018'),
('PDK_018', 'Đặt giường', 1, 4800000, 'Nữ', 'Quận 1', 6, 'Yêu cầu phòng 202', '2026-07-10', 'Chờ xử lý', 'KH_004');

-- Lịch xem phòng có 4 loại trạng thái: Chờ xem, Đã xem, Thành công, Hủy
INSERT INTO "LichXemPhong" ("MaLich", "NgayHen", "TrangThai", "MaPhieuDK", "MaNV_Sale") VALUES
('LXP_001', '2026-07-05 09:30:00', 'Đã xem', 'PDK_001', 'ND_001'),
('LXP_002', '2026-07-06 14:00:00', 'Đã xem', 'PDK_002', 'ND_001'),
('LXP_003', '2026-07-08 16:30:00', 'Hủy', 'PDK_003', 'ND_001'),
('LXP_004', '2026-07-09 10:00:00', 'Thành công', 'PDK_004', 'ND_001'),
('LXP_005', '2026-07-10 11:30:00', 'Chờ xem', 'PDK_016', 'ND_001');

INSERT INTO "DanhSachPhongHenXem" ("MaPhong", "MaLich", "KetQua") VALUES
('PH_002', 'LXP_001', 'Khách ưng ý và muốn cọc'),
('PH_001', 'LXP_002', 'Khách đồng ý thuê nguyên căn'),
('PH_003', 'LXP_003', 'Không đến xem'),
('PH_002', 'LXP_004', 'Khách đồng ý thuê giường'),
('PH_003', 'LXP_005', 'Chưa xem');

-- Phiếu đặt cọc có 6 loại trạng thái: Chờ xử lý, Chờ thanh toán, Chờ duyệt, Đã đặt cọc, Hủy đặt cọc, Hoàn cọc
INSERT INTO "PhieuDatCoc" ("MaPhieuDC", "SoTienCoc", "HanThanhToan", "NgayThanhToan", "NgayNhanPhong", "TrangThai", "MaKH", "MaNV_Sale", "MaNV_KeToan", "PhuongThucThanhToan", "AnhBill", "MaPhieuDK") VALUES
('PDC_001', 5000000, '2026-07-07 09:30:00', '2026-07-06 10:15:00', '2026-07-10', 'Hoàn cọc', 'KH_001', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_001.png', 'PDK_001'),
('PDC_002', 16000000, '2026-07-08 14:00:00', '2026-07-07 15:45:00', '2026-07-15', 'Đã đặt cọc', 'KH_002', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_002.png', 'PDK_002'),
('PDC_003', 9600000, '2026-07-02 12:00:00', NULL, '2026-07-10', 'Hủy đặt cọc', 'KH_004', 'ND_001', 'ND_002', NULL, NULL, 'PDK_018'),
('PDC_004', 3750000, '2026-07-14 12:00:00', NULL, '2026-07-18', 'Chờ thanh toán', 'KH_007', 'ND_001', 'ND_002', NULL, NULL, 'PDK_005'),
('PDC_005', 3750000, '2026-07-15 12:00:00', NULL, '2026-07-19', 'Chờ duyệt', 'KH_008', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_005.png', 'PDK_006'),
('PDC_006', 3750000, '2026-07-16 12:00:00', NULL, '2026-07-20', 'Chờ xử lý', 'KH_009', 'ND_001', NULL, NULL, NULL, 'PDK_007'),
('PDC_007', 3750000, '2026-07-17 12:00:00', '2026-07-16 14:30:00', '2026-07-21', 'Đã đặt cọc', 'KH_010', 'ND_001', 'ND_002', 'Tiền mặt', NULL, 'PDK_008'),
('PDC_008', 4800000, '2026-07-18 12:00:00', '2026-07-17 16:15:00', '2026-07-22', 'Đã đặt cọc', 'KH_011', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_008.png', 'PDK_009'),
('PDC_009', 4800000, '2026-07-19 12:00:00', '2026-07-18 10:20:00', '2026-07-23', 'Đã đặt cọc', 'KH_012', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_009.png', 'PDK_010'),
('PDC_010', 4400000, '2026-07-20 12:00:00', '2026-07-19 11:30:00', '2026-07-24', 'Đã đặt cọc', 'KH_013', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_010.png', 'PDK_011'),
('PDC_011', 4400000, '2026-07-21 12:00:00', '2026-07-20 12:45:00', '2026-07-25', 'Đã đặt cọc', 'KH_014', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_011.png', 'PDK_012'),
('PDC_012', 4400000, '2026-07-22 12:00:00', '2026-07-21 09:10:00', '2026-07-26', 'Đã đặt cọc', 'KH_015', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_012.png', 'PDK_013'),
('PDC_013', 4400000, '2026-07-23 12:00:00', '2026-07-22 15:20:00', '2026-07-27', 'Đã đặt cọc', 'KH_016', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_013.png', 'PDK_014'),
('PDC_014', 4400000, '2026-07-24 12:00:00', '2026-07-23 14:00:00', '2026-07-28', 'Đã đặt cọc', 'KH_017', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_014.png', 'PDK_015'),
('PDC_015', 16000000, '2026-07-25 12:00:00', '2026-07-24 16:30:00', '2026-07-29', 'Đã đặt cọc', 'KH_018', 'ND_001', 'ND_002', 'Banking', 'evidence_pdc_015.png', 'PDK_017');

INSERT INTO "PDCThueGiuong" ("MaPhieuDC", "STTGiuong", "MaPhong") VALUES
('PDC_001', 5, 'PH_002'),
('PDC_004', 7, 'PH_003'),
('PDC_005', 8, 'PH_003'),
('PDC_006', 9, 'PH_003'),
('PDC_007', 10, 'PH_003'),
('PDC_008', 11, 'PH_004'),
('PDC_009', 12, 'PH_004'),
('PDC_010', 15, 'PH_006'),
('PDC_011', 16, 'PH_006'),
('PDC_012', 17, 'PH_006'),
('PDC_013', 18, 'PH_006'),
('PDC_014', 19, 'PH_007');

INSERT INTO "PDCThuePhong" ("MaPhieuDC", "MaPhong") VALUES
('PDC_002', 'PH_001'),
('PDC_015', 'PH_009');

-- Hợp đồng thuê nhà có 4 loại trạng thái: Chờ thanh toán kỳ đầu, Chờ bàn giao, Đang hoạt động, Đã thanh lý
-- Dựa trên quy tắc liên kết, các phiếu cọc Đã đặt cọc đều được liên kết tới hợp đồng chưa thanh lý.
INSERT INTO "HopDongThue" ("MaHopDong", "TienThuePhongGiuong", "SoLuongNguoi", "NgayBD", "NgayKT", "QuyDinh", "SoThangThue", "TrangThai", "MaKH", "MaNV_KeToan", "MaPhieuDC") VALUES
('HD_001', 2500000, 1, '2026-07-10', '2027-01-10', 'Tuân thủ nội quy ký túc xá', 6, 'Đã thanh lý', 'KH_001', 'ND_002', 'PDC_001'),
('HD_002', 8000000, 4, '2026-07-15', '2027-07-15', 'Đóng tiền điện nước trước ngày 5 hàng tháng', 12, 'Đang hoạt động', 'KH_002', 'ND_002', 'PDC_002'),
('HD_003', 1875000, 1, '2026-07-21', '2027-01-21', 'Ký hợp đồng 6 tháng', 6, 'Chờ thanh toán kỳ đầu', 'KH_010', 'ND_002', 'PDC_007'),
('HD_004', 2400000, 1, '2026-07-22', '2027-01-22', 'Đóng tiền đúng hạn', 6, 'Chờ bàn giao', 'KH_011', 'ND_002', 'PDC_008'),
('HD_005', 2400000, 1, '2026-07-23', '2027-01-23', 'Phòng ở giữ gìn vệ sinh', 6, 'Đang hoạt động', 'KH_012', 'ND_002', 'PDC_009'),
('HD_006', 2200000, 1, '2026-07-24', '2027-01-24', 'Giữ im lặng sau 23h', 6, 'Đang hoạt động', 'KH_013', 'ND_002', 'PDC_010'),
('HD_007', 2200000, 1, '2026-07-25', '2027-01-25', 'Không mang khách lạ về qua đêm', 6, 'Đang hoạt động', 'KH_014', 'ND_002', 'PDC_011'),
('HD_008', 2200000, 1, '2026-07-26', '2027-01-26', 'Tuân thủ giờ giấc an ninh', 6, 'Đang hoạt động', 'KH_015', 'ND_002', 'PDC_012'),
('HD_010', 2200000, 1, '2026-07-27', '2027-01-27', 'Giữ vệ sinh phòng sạch sẽ', 6, 'Đang hoạt động', 'KH_016', 'ND_002', 'PDC_013'),
('HD_011', 2200000, 1, '2026-07-28', '2027-01-28', 'Không nấu ăn trong phòng ngủ', 6, 'Đang hoạt động', 'KH_017', 'ND_002', 'PDC_014'),
('HD_012', 8000000, 4, '2026-07-29', '2027-07-29', 'Thuê nguyên căn phòng 207', 12, 'Đang hoạt động', 'KH_018', 'ND_002', 'PDC_015');

INSERT INTO "DanhSachNguoiThue" ("MaHopDong", "MaKH") VALUES
('HD_002', 'KH_003'),
('HD_002', 'KH_005');

INSERT INTO "PhiDichVu" ("MaHopDong", "MaDV", "TongDonGia") VALUES
('HD_001', 'DV_003', 150000),
('HD_002', 'DV_003', 600000),
('HD_002', 'DV_004', 200000);

-- ============================================================================
-- 5. CỤM BÀN GIAO, THANH TOÁN & THANH LÝ
-- ============================================================================
INSERT INTO "BienBanBanGiao" ("MaBienBan", "HienTrangKhiVuc", "MaNVLap", "NgayBanGiao", "TinhTrangTaiSan", "SoChiaKhoaBanGiao", "SoTheBanGiao", "GhiChu", "TrangThai", "MaHopDong") VALUES
('BBG_001', 'Phòng sạch sẽ, tường mới sơn', 'ND_003', '2026-07-10 10:00:00', 'Máy lạnh Daikin tốt, giường gỗ chắc.', 1, 1, 'Đã bàn giao đủ khóa', 'Hoàn tất', 'HD_001'),
('BBG_002', 'Khu bếp chung ngăn nắp', 'ND_003', '2026-07-15 11:30:00', 'Máy lạnh, tủ lạnh, bếp đôi tốt.', 4, 4, 'Đã bàn giao đủ thẻ từ', 'Hoàn tất', 'HD_002'),
('BBG_005', 'Bàn giao giường đơn G12', 'ND_003', '2026-07-23 09:00:00', 'Mọi tài sản bình thường.', 1, 1, 'Đầy đủ', 'Hoàn tất', 'HD_005'),
('BBG_006', 'Bàn giao giường đơn G15', 'ND_003', '2026-07-24 10:00:00', 'Giường mới, nệm êm.', 1, 1, 'Đầy đủ', 'Hoàn tất', 'HD_006'),
('BBG_007', 'Bàn giao giường đơn G16', 'ND_003', '2026-07-25 11:00:00', 'Tài sản bình thường.', 1, 1, 'Đầy đủ', 'Hoàn tất', 'HD_007'),
('BBG_008', 'Bàn giao giường đơn G17', 'ND_003', '2026-07-26 14:00:00', 'Giường gỗ sồi chắc chắn.', 1, 1, 'Đầy đủ', 'Hoàn tất', 'HD_008'),
('BBG_010', 'Bàn giao giường đơn G18', 'ND_003', '2026-07-27 15:00:00', 'Tài sản bình thường.', 1, 1, 'Đầy đủ', 'Hoàn tất', 'HD_010'),
('BBG_011', 'Bàn giao giường đơn G19', 'ND_003', '2026-07-28 16:00:00', 'Tường mới lăn sơn.', 1, 1, 'Đầy đủ', 'Hoàn tất', 'HD_011');

-- Phiếu thu có 3 loại trạng thái: Chưa thanh toán, Đã thanh toán, Hủy
INSERT INTO "PhieuThu" ("MaHopDong", "STTKyThu", "LoaiPhieuThu", "NgayBD", "NgayKT", "TienThuePhongGiuong", "ChiSoDien", "ChiSoNuoc", "TongTienCanDong", "NgayLap", "NgayKHThanhToan", "PhuongThucThanhToan", "MaKeToan", "TrangThai") VALUES
('HD_001', 1, 'Tiền phòng kỳ 1', '2026-07-10', '2026-08-10', 2500000, NULL, NULL, 2650000, '2026-07-10 10:30:00', '2026-07-10 10:45:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_001', 2, 'Tiền phòng & Dịch vụ kỳ 2', '2026-08-10', '2026-09-10', 2500000, 120, 8, 3190000, '2026-08-09 08:00:00', NULL, NULL, NULL, 'Hủy'),
('HD_002', 1, 'Tiền phòng kỳ 1', '2026-07-15', '2026-08-15', 8000000, NULL, NULL, 8800000, '2026-07-15 12:00:00', '2026-07-15 12:15:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_003', 1, 'Tiền phòng kỳ 1', '2026-07-21', '2026-08-21', 1875000, NULL, NULL, 1875000, '2026-07-21 09:00:00', NULL, NULL, NULL, 'Chưa thanh toán'),
('HD_004', 1, 'Tiền phòng kỳ 1', '2026-07-22', '2026-08-22', 2400000, NULL, NULL, 2400000, '2026-07-22 10:00:00', '2026-07-22 10:30:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_005', 1, 'Tiền phòng kỳ 1', '2026-07-23', '2026-08-23', 2400000, NULL, NULL, 2400000, '2026-07-23 10:00:00', '2026-07-23 10:30:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_006', 1, 'Tiền phòng kỳ 1', '2026-07-24', '2026-08-24', 2200000, NULL, NULL, 2200000, '2026-07-24 10:00:00', '2026-07-24 10:30:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_007', 1, 'Tiền phòng kỳ 1', '2026-07-25', '2026-08-25', 2200000, NULL, NULL, 2200000, '2026-07-25 10:00:00', '2026-07-25 10:30:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_008', 1, 'Tiền phòng kỳ 1', '2026-07-26', '2026-08-26', 2200000, NULL, NULL, 2200000, '2026-07-26 10:00:00', '2026-07-26 10:30:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_010', 1, 'Tiền phòng kỳ 1', '2026-07-27', '2026-08-27', 2200000, NULL, NULL, 2200000, '2026-07-27 10:00:00', '2026-07-27 10:30:00', 'Banking', 'ND_002', 'Đã thanh toán'),
('HD_011', 1, 'Tiền phòng kỳ 1', '2026-07-28', '2026-08-28', 2200000, NULL, NULL, 2200000, '2026-07-28 10:00:00', '2026-07-28 10:30:00', 'Banking', 'ND_002', 'Đã thanh toán');

INSERT INTO "BaoCaoHuyLapHopDong" ("MaPhieuHuy", "LyDoHuy", "NgayLap", "SoTienHoanLai", "PhuongThucThanhToan", "MaPhieuDC", "MaNV_Sale", "MaNV_KeToan") VALUES
('PCH_001', 'Khách hàng đổi ý đi công tác đột xuất, không ký hợp đồng thuê.', '2026-07-03 09:00:00', 7680000, 'Banking', 'PDC_003', 'ND_001', 'ND_002');

-- Phiếu trả phòng có 7 trạng thái: Chờ ghi nhận tình trạng tài sản, Đã ghi nhận tình trạng tài sản, Chờ xác nhận bảng đối soát, Khách hàng xác nhận, Đã thanh toán, Đã hoàn thành, Hủy
INSERT INTO "PhieuTraPhong" ("MaPhieuTP", "NgayDKTra", "NgayTraThucTe", "LyDo", "TrangThai", "MaHopDong", "MaNV_QuanLy") VALUES
('PTP_001', '2027-01-10', '2027-01-10', 'Hết hạn hợp đồng, chuyển địa điểm làm việc', 'Đã hoàn thành', 'HD_001', 'ND_003'),
('PTP_002', '2027-01-20', NULL, 'Chuyển công tác', 'Chờ ghi nhận tình trạng tài sản', 'HD_005', 'ND_003'),
('PTP_003', '2027-01-21', NULL, 'Chuyển địa điểm học', 'Đã ghi nhận tình trạng tài sản', 'HD_006', 'ND_003'),
('PTP_004', '2027-01-22', NULL, 'Tìm được chỗ ở mới', 'Chờ xác nhận bảng đối soát', 'HD_007', 'ND_003'),
('PTP_005', '2027-01-23', NULL, 'Về quê sinh sống', 'Khách hàng xác nhận', 'HD_008', 'ND_003'),
('PTP_006', '2027-01-24', '2027-01-24', 'Hết hạn hợp đồng', 'Đã thanh toán', 'HD_010', 'ND_003'),
('PTP_007', '2027-01-25', NULL, 'Đổi ý không trả phòng nữa', 'Hủy', 'HD_011', 'ND_003');

-- Bảng đối soát có các trạng thái: Chờ xác nhận, Đã xác nhận, Đã thanh toán, Hoàn tất
INSERT INTO "BangDoiSoat" ("MaDoiSoat", "MaPhieuTP", "NgayLap", "MaKeToan", "SoThangThue", "TyLeHoanCoc", "TienCocDuocNhan", "TienThueNo", "TienDienNo", "TienNuocNo", "TongTienDVNo", "ChiPhiHuHong", "TongTienPhatDoViPham", "TongTienTraThem", "SoTienChenhLech", "MinhChungTraTien", "PhuongThucThanhToan", "TrangThai") VALUES
('BDS_001', 'PTP_001', '2027-01-10 14:00:00', 'ND_002', 6, 1.0, 5000000, 0, 250000, 100000, 0, 150000, 0, 0, 4500000, 'invoice_refund_1.png', 'Banking', 'Hoàn tất'),
('BDS_002', 'PTP_004', '2027-01-22 14:00:00', 'ND_002', 6, 1.0, 4400000, 0, 200000, 80000, 0, 0, 0, 0, 4120000, NULL, NULL, 'Chờ xác nhận'),
('BDS_003', 'PTP_005', '2027-01-23 15:00:00', 'ND_002', 6, 1.0, 4400000, 0, 150000, 60000, 0, 100000, 0, 0, 4090000, NULL, NULL, 'Đã xác nhận'),
('BDS_004', 'PTP_006', '2027-01-24 16:00:00', 'ND_002', 6, 1.0, 4400000, 0, 0, 0, 0, 0, 0, 0, 4400000, 'receipt_refund_6.png', 'Banking', 'Đã thanh toán');

INSERT INTO "ChiPhiPhatSinh" ("MaPhieuTP", "STTKhauTru", "STTTaiSan", "NoiDungHuHong", "SoTienKhauTru", "GhiChu") VALUES
('PTP_001', 1, 7, 'Khách làm nứt kệ gỗ đựng quần áo', 150000, 'Khấu trừ trực tiếp vào tiền cọc hoàn'),
('PTP_003', 1, 8, 'Hỏng remote máy lạnh Daikin', 200000, 'Tính tiền đền bù tài sản');

INSERT INTO "BienBanTraPhong" ("MaBienBanTP", "NgayTra", "SoChiaKhoaThuHoi", "SoTheThuHoi", "MaPhieuTP") VALUES
('BBTP_001', '2027-01-10 15:00:00', 1, 1, 'PTP_001'),
('BBTP_006', '2027-01-24 17:00:00', 1, 1, 'PTP_006');

-- ============================================================================
-- 6. PHỤ LỤC: PHIẾU BẢO TRÌ PHÒNG, THIẾT BỊ
-- ============================================================================
INSERT INTO "PhieuBaoTriPhongGiuong" ("MaBaoTri", "MaPhong", "STTGiuong", "LyDoBaoTri", "MucDoNang", "NgayBD", "NgayKT", "TrangThai") VALUES
('MBT_001', 'PH_003', 7, 'Giường bị lỏng ốc vít khung đầu giường', 'Nhẹ', '2026-07-02', '2026-07-02', 'Đã bảo trì xong'),
('MBT_002', 'PH_005', 13, 'Sửa chữa giát giường mục hỏng và thay nệm mới', 'Trung bình', '2026-07-12', NULL, 'Đang bảo trì');

-- 2. Phiếu bảo trì tài sản thiết bị (MaBaoTriTS tự tăng)
INSERT INTO "PhieuBaoTriTaiSan" ("MaBaoTriTS", "MaPhong", "MaTaiSan", "STTTaiSan", "LyDoBaoTri", "MucDoNang", "NgayBD", "NgayKT", "TrangThai") VALUES
('BTTS_001', 'PH_001', 'TS_001', 1, 'Máy lạnh Daikin chảy nước, block kêu to', 'Trung bình', '2026-07-01', '2026-07-01', 'Đã bảo trì xong');

-- ============================================================================
-- 7. CẬP NHẬT CÁC TRẠNG THÁI PHÒNG/GIƯỜNG THỰC TẾ
-- ============================================================================
-- Cập nhật trạng thái giường cụ thể theo luồng dữ liệu
UPDATE "Giuong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = 'PH_002' AND "STTGiuong" = 6;
UPDATE "Giuong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = 'PH_003' AND "STTGiuong" = 7;
UPDATE "Giuong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = 'PH_003' AND "STTGiuong" = 8;
UPDATE "Giuong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = 'PH_003' AND "STTGiuong" = 9;
UPDATE "Giuong" SET "TrangThai" = 'Đã đặt' WHERE "MaPhong" = 'PH_003' AND "STTGiuong" = 10;
UPDATE "Giuong" SET "TrangThai" = 'Đã đặt' WHERE "MaPhong" = 'PH_004' AND "STTGiuong" = 11;
UPDATE "Giuong" SET "TrangThai" = 'Có người ở' WHERE "MaPhong" = 'PH_004' AND "STTGiuong" = 12;
UPDATE "Giuong" SET "TrangThai" = 'Bảo trì' WHERE "MaPhong" = 'PH_005' AND "STTGiuong" = 13;
UPDATE "Giuong" SET "TrangThai" = 'Trống' WHERE "MaPhong" = 'PH_005' AND "STTGiuong" = 14;
UPDATE "Giuong" SET "TrangThai" = 'Có người ở' WHERE "MaPhong" = 'PH_006' AND "STTGiuong" = 15;
UPDATE "Giuong" SET "TrangThai" = 'Có người ở' WHERE "MaPhong" = 'PH_006' AND "STTGiuong" = 16;
UPDATE "Giuong" SET "TrangThai" = 'Có người ở' WHERE "MaPhong" = 'PH_006' AND "STTGiuong" = 17;
UPDATE "Giuong" SET "TrangThai" = 'Có người ở' WHERE "MaPhong" = 'PH_006' AND "STTGiuong" = 18;
UPDATE "Giuong" SET "TrangThai" = 'Có người ở' WHERE "MaPhong" = 'PH_007' AND "STTGiuong" = 19;
UPDATE "Giuong" SET "TrangThai" = 'Trống' WHERE "MaPhong" = 'PH_007' AND "STTGiuong" = 20;

-- Cập nhật trạng thái phòng cụ thể
UPDATE "Phong" SET "TrangThai" = 'Có người ở', "SoGiuongDaThue" = 4 WHERE "MaPhong" = 'PH_001';
UPDATE "Phong" SET "TrangThai" = 'Có người ở', "SoGiuongDaThue" = 1 WHERE "MaPhong" = 'PH_002';
UPDATE "Phong" SET "TrangThai" = 'Có người ở', "SoGiuongDaThue" = 2 WHERE "MaPhong" = 'PH_003';
UPDATE "Phong" SET "TrangThai" = 'Có người ở', "SoGiuongDaThue" = 1 WHERE "MaPhong" = 'PH_004';
UPDATE "Phong" SET "TrangThai" = 'Bảo trì', "SoGiuongDaThue" = 0 WHERE "MaPhong" = 'PH_005';
UPDATE "Phong" SET "TrangThai" = 'Có người ở', "SoGiuongDaThue" = 4 WHERE "MaPhong" = 'PH_006';
UPDATE "Phong" SET "TrangThai" = 'Có người ở', "SoGiuongDaThue" = 1 WHERE "MaPhong" = 'PH_007';
UPDATE "Phong" SET "TrangThai" = 'Đang xử lý', "SoGiuongDaThue" = 0 WHERE "MaPhong" = 'PH_008';
UPDATE "Phong" SET "TrangThai" = 'Đã đặt', "SoGiuongDaThue" = 0 WHERE "MaPhong" = 'PH_009';
