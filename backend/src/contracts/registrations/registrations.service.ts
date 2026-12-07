import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class RegistrationsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async getRegistrations() {
    const result = await this.databaseService.query(
      `SELECT
        pdk."MaPhieuDK" AS "ma_phieu_dk",
        pdk."NgayLap" AS "ngay_lap",
        pdk."HinhThucDatPhong" AS "hinh_thuc_dat_phong",
        pdk."SoLuong" AS "so_luong",
        pdk."MucGia" AS "muc_gia",
        pdk."GioiTinh" AS "gioi_tinh",
        pdk."KhuVucMongMuon" AS "khu_vuc_mong_muon",
        pdk."ThoiGianThue" AS "thoi_gian_thue",
        pdk."TieuChiKhac" AS "tieu_chi_khac",
        pdk."NgayDuKienVaoO" AS "ngay_du_kien_vao_o",
        pdk."TrangThai" AS "trang_thai",
        pdk."MaKH" AS "ma_kh",
        kh."HoTen" AS "hoTen",
        kh."SoDienThoai" AS "soDienThoai",
        kh."CCCD" AS "cccd",
        kh."Email" AS "email",
        kh."NgaySinh" AS "ngay_sinh"
       FROM "PhieuDangKy" pdk
       JOIN "KhachHang" kh ON kh."MaKH" = pdk."MaKH"
       ORDER BY pdk."MaPhieuDK" DESC`,
    );
    return result.rows;
  }

  async createRegistration(body: any) {
    if (
      !body.hoTen ||
      typeof body.hoTen !== 'string' ||
      body.hoTen.trim() === ''
    ) {
      throw new BadRequestException('Họ tên khách hàng là bắt buộc.');
    }
    if (
      !body.soDienThoai ||
      typeof body.soDienThoai !== 'string' ||
      body.soDienThoai.trim() === ''
    ) {
      throw new BadRequestException('Số điện thoại là bắt buộc.');
    }
    if (
      !body.cccd ||
      typeof body.cccd !== 'string' ||
      body.cccd.trim() === ''
    ) {
      throw new BadRequestException('CCCD là bắt buộc.');
    }
    if (
      !body.ngayDuKienVaoO ||
      typeof body.ngayDuKienVaoO !== 'string' ||
      body.ngayDuKienVaoO.trim() === ''
    ) {
      throw new BadRequestException('Ngày dự kiến vào ở là bắt buộc.');
    }

    // Kiểm tra xem khách hàng có phiếu đăng ký chưa hoàn tất (Chờ xử lý, Đang đặt cọc) hoặc hợp đồng còn đang ở (Chờ thanh toán kỳ đầu, Chờ bàn giao, Đang hoạt động) không
    const existingActiveOccupancy = await this.databaseService.query(
      `SELECT kh."MaKH"
       FROM "KhachHang" kh
       LEFT JOIN "PhieuDangKy" pdk ON pdk."MaKH" = kh."MaKH" AND pdk."TrangThai" IN ('Chờ xử lý', 'Đang đặt cọc')
       LEFT JOIN "HopDongThue" hd ON hd."MaKH" = kh."MaKH" AND hd."TrangThai" NOT IN ('Đã thanh lý', 'Hủy')
       WHERE (kh."CCCD" = $1 OR kh."SoDienThoai" = $2)
         AND (pdk."MaPhieuDK" IS NOT NULL OR hd."MaHopDong" IS NOT NULL)
       LIMIT 1`,
      [body.cccd, body.soDienThoai],
    );
    if (existingActiveOccupancy.rows.length > 0) {
      throw new BadRequestException(
        'Số điện thoại hoặc CCCD này đã tồn tại trong hợp đồng hoặc phiếu đăng ký chưa hoàn tất.',
      );
    }

    const khach = await this.getOrCreateCustomer({
      hoTen: body.hoTen,
      email: body.email,
      soDienThoai: body.soDienThoai,
      cccd: body.cccd,
      gioiTinh: body.gioiTinh,
      ngaySinh: body.ngaySinh,
    });

    const maPhieuDK = await this.databaseService.generateNextPaddedId(
      'PDK',
      'PhieuDangKy',
      'MaPhieuDK',
    );

    let hinhThuc = 'Đặt giường';
    if (
      body.hinhThucDatPhong === 'Thuê nguyên phòng' ||
      body.hinhThucDatPhong === 'Đặt phòng'
    ) {
      hinhThuc = 'Đặt phòng';
    }

    await this.databaseService.query(
      `INSERT INTO "PhieuDangKy" (
        "MaPhieuDK", "NgayLap", "HinhThucDatPhong", "SoLuong", "MucGia",
        "GioiTinh", "KhuVucMongMuon", "ThoiGianThue", "TieuChiKhac",
        "NgayDuKienVaoO", "TrangThai", "MaKH"
      ) VALUES ($1, CURRENT_DATE, $2, $3, $4, $5, $6, $7, $8, $9, 'Chờ xử lý', $10)`,
      [
        maPhieuDK,
        hinhThuc,
        Number(body.soLuong || 1),
        Number(body.mucGia || 0),
        body.gioiTinh || 'Nam',
        body.khuVucMongMuon || '',
        Number(body.thoiGianThue || 6),
        body.tieuChiKhac || '',
        body.ngayDuKienVaoO || null,
        khach.ma_kh,
      ],
    );
    return { maPhieuDK, message: 'Lập phiếu đăng ký thành công.' };
  }

  async updateRegistrationStatus(maPhieuDK: string, body: any) {
    const existing = await this.databaseService.query(
      `SELECT "TrangThai" AS "trang_thai" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1`,
      [maPhieuDK],
    );
    if (existing.rows.length === 0) {
      throw new NotFoundException('Không tìm thấy phiếu đăng ký.');
    }
    if (existing.rows[0].trang_thai !== 'Chờ xử lý') {
      throw new BadRequestException(
        'Chỉ được thao tác với phiếu đăng ký có trạng thái Chờ xử lý.',
      );
    }

    const status = body.status;
    await this.databaseService.query(
      `UPDATE "PhieuDangKy" SET "TrangThai" = $1 WHERE "MaPhieuDK" = $2`,
      [status, maPhieuDK],
    );
    return { message: 'Cập nhật trạng thái phiếu đăng ký thành công.' };
  }

  async updateRegistration(maPhieuDK: string, body: any) {
    if (
      !body.soDienThoai ||
      typeof body.soDienThoai !== 'string' ||
      body.soDienThoai.trim() === ''
    ) {
      throw new BadRequestException('Số điện thoại là bắt buộc.');
    }
    const cleanPhone = body.soDienThoai.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      throw new BadRequestException('Số điện thoại phải có đúng 10 chữ số.');
    }

    if (
      !body.ngayDuKienVaoO ||
      typeof body.ngayDuKienVaoO !== 'string' ||
      body.ngayDuKienVaoO.trim() === ''
    ) {
      throw new BadRequestException('Ngày dự kiến vào ở là bắt buộc.');
    }

    const existing = await this.databaseService.query(
      `SELECT "NgayLap" AS "ngay_lap", "MaKH" AS "ma_kh", "TrangThai" AS "trang_thai" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1`,
      [maPhieuDK],
    );
    if (existing.rows.length === 0) {
      throw new NotFoundException('Không tìm thấy phiếu đăng ký.');
    }

    const phieu = existing.rows[0];
    if (phieu.trang_thai !== 'Chờ xử lý') {
      throw new BadRequestException(
        'Chỉ được cập nhật phiếu đăng ký có trạng thái Chờ xử lý.',
      );
    }

    const ngayLap = new Date(phieu.ngay_lap);
    ngayLap.setHours(0, 0, 0, 0);

    const ngayDuKien = new Date(body.ngayDuKienVaoO);
    ngayDuKien.setHours(0, 0, 0, 0);

    if (ngayDuKien.getTime() < ngayLap.getTime()) {
      throw new BadRequestException(
        'Ngày dự kiến vào không được nhỏ hơn ngày lập phiếu.',
      );
    }

    const maKH = phieu.ma_kh;
    const otherCustomer = await this.databaseService.query(
      `SELECT "MaKH" FROM "KhachHang" WHERE "SoDienThoai" = $1 AND "MaKH" <> $2`,
      [cleanPhone, maKH],
    );
    if (otherCustomer.rows.length > 0) {
      throw new BadRequestException(
        'Số điện thoại này đã được sử dụng bởi khách hàng khác.',
      );
    }

    await this.databaseService.query(
      `UPDATE "KhachHang"
       SET "SoDienThoai" = $1,
           "Email" = $2,
           "NgaySinh" = $3
       WHERE "MaKH" = $4`,
      [
        cleanPhone,
        body.email || null,
        body.ngaySinh ? new Date(body.ngaySinh) : null,
        maKH,
      ],
    );

    let hinhThuc = 'Đặt giường';
    if (
      body.hinhThucDatPhong === 'Thuê nguyên phòng' ||
      body.hinhThucDatPhong === 'Đặt phòng'
    ) {
      hinhThuc = 'Đặt phòng';
    }

    let trangThai = phieu.trang_thai;
    if (body.trangThai === 'Hủy') {
      trangThai = 'Hủy';
    }

    await this.databaseService.query(
      `UPDATE "PhieuDangKy"
       SET "HinhThucDatPhong" = $1,
           "KhuVucMongMuon" = $2,
           "MucGia" = $3,
           "ThoiGianThue" = $4,
           "TieuChiKhac" = $5,
           "NgayDuKienVaoO" = $6,
           "TrangThai" = $7,
           "SoLuong" = $8
       WHERE "MaPhieuDK" = $9`,
      [
        hinhThuc,
        body.khuVucMongMuon || '',
        Number(body.mucGia || 0),
        Number(body.thoiGianThue || 6),
        body.tieuChiKhac || '',
        body.ngayDuKienVaoO,
        trangThai,
        Number(body.soLuong || 1),
        maPhieuDK,
      ],
    );

    return { message: 'Cập nhật phiếu đăng ký thành công.' };
  }

  private async getOrCreateCustomer(data: any) {
    const existing = await this.databaseService.query(
      `SELECT
        "MaKH" AS "ma_kh",
        "HoTen" AS "ho_ten",
        "Email" AS "email",
        "SoDienThoai" AS "so_dien_thoai",
        "CCCD" AS "cccd",
        "GioiTinh" AS "gioi_tinh",
        "NgaySinh" AS "ngay_sinh",
        "TrangThai" AS "trang_thai"
       FROM "KhachHang"
       WHERE "CCCD" = $1 OR "SoDienThoai" = $2
       LIMIT 1`,
      [data.cccd, data.soDienThoai],
    );
    if (existing.rows[0]) {
      return existing.rows[0];
    }
    const maKH = await this.databaseService.generateNextPaddedId(
      'KH',
      'KhachHang',
      'MaKH',
    );
    await this.databaseService.query(
      `INSERT INTO "KhachHang" ("MaKH", "HoTen", "Email", "SoDienThoai", "CCCD", "GioiTinh", "NgaySinh", "TrangThai")
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Hoạt động')`,
      [
        maKH,
        data.hoTen,
        data.email || null,
        data.soDienThoai,
        data.cccd,
        data.gioiTinh || null,
        data.ngaySinh || null,
      ],
    );
    return {
      ma_kh: maKH,
      ho_ten: data.hoTen,
      so_dien_thoai: data.soDienThoai,
      cccd: data.cccd,
    };
  }
}
