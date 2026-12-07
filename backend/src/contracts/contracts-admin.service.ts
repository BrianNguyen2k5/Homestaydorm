import { Injectable, BadRequestException } from '@nestjs/common';
import { randomBytes, scrypt as scryptCallback } from 'crypto';
import { promisify } from 'util';
const scryptAsync = promisify(scryptCallback);
import { DatabaseService } from '../database/database.service';

@Injectable()
export class ContractsAdminService {
  constructor(private readonly databaseService: DatabaseService) {}

  private async hashPassword(password: string) {
    // Tạm thời trả về mật khẩu thô (không mã hóa) để hỗ trợ dữ liệu mẫu (Seed Data)
    return password;
  }

  private normalizeRole(value?: string): string {
    if (!value) return 'customer';
    const role = value.trim().toLowerCase();
    if (role === 'nhân viên sale' || role === 'sale') return 'sale';
    if (role === 'kế toán' || role === 'accounting') return 'accounting';
    if (role === 'quản lý' || role === 'management') return 'management';
    if (role === 'quản trị' || role === 'staff' || role === 'admin')
      return 'staff';
    return 'customer';
  }

  private mapAuthRoleToDbRole(role: string): string {
    if (role === 'sale') return 'Nhân viên Sale';
    if (role === 'accounting') return 'Kế toán';
    if (role === 'management') return 'Quản lý';
    if (role === 'staff') return 'Quản trị';
    return 'Khách hàng';
  }

  // Admin: Users
  async getAdminUsers() {
    const res = await this.databaseService.query(
      `SELECT
        "MaND" AS "ma_nd",
        "HoTen" AS "ho_ten",
        "Email" AS "email",
        "SoDienThoai" AS "so_dien_thoai",
        "CCCD" AS "cccd",
        "GioiTinh" AS "gioi_tinh",
        "NgaySinh" AS "ngay_sinh",
        "LoaiND" AS "loai_nd",
        "TrangThai" AS "trang_thai"
       FROM "NguoiDung"
       ORDER BY "MaND"`,
    );
    return res.rows;
  }

  async createAdminUser(body: any) {
    if (!body.ho_ten || !String(body.ho_ten).trim()) {
      throw new BadRequestException('Họ và tên là bắt buộc.');
    }
    if (!body.email || !String(body.email).trim()) {
      throw new BadRequestException('Email là bắt buộc.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(body.email).trim())) {
      throw new BadRequestException('Email không đúng định dạng.');
    }
    if (body.ngay_sinh) {
      const birthDate = new Date(body.ngay_sinh);
      if (birthDate > new Date()) {
        throw new BadRequestException('Ngày sinh không hợp lệ (không thể lớn hơn ngày hiện tại).');
      }
    }

    const pwd = String(body.mat_khau || '123456').trim();
    if (pwd.length < 6) {
      throw new BadRequestException('Mật khẩu phải có ít nhất 6 ký tự.');
    }
    if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
      throw new BadRequestException('Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.');
    }

    const role = this.normalizeRole(body.loai_nd);
    const maNd =
      body.ma_nd || (await this.databaseService.generateNextPaddedId('ND', 'NguoiDung', 'MaND'));
    const passwordHash = await this.hashPassword(pwd);

    await this.databaseService.transaction(async (client) => {
      const existing = await client.query(
        `SELECT 1 FROM "NguoiDung" WHERE "Email" = $1 OR ("CCCD" IS NOT NULL AND "CCCD" = $2) OR ("SoDienThoai" IS NOT NULL AND "SoDienThoai" = $3)`,
        [body.email, body.cccd || null, body.so_dien_thoai || null],
      );
      if (existing.rows.length > 0) {
        throw new BadRequestException(
          'Email, CCCD hoặc Số điện thoại đã tồn tại trong hệ thống.',
        );
      }

      await client.query(
        `INSERT INTO "NguoiDung" ("MaND", "HoTen", "Email", "MatKhau", "SoDienThoai", "CCCD", "GioiTinh", "NgaySinh", "LoaiND", "TrangThai")
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)`,
        [
          maNd,
          body.ho_ten,
          body.email,
          passwordHash,
          body.so_dien_thoai || null,
          body.cccd || null,
          body.gioi_tinh || null,
          body.ngay_sinh || null,
          this.mapAuthRoleToDbRole(role),
          body.trang_thai || 'Hoạt động',
        ],
      );

      if (role === 'sale') {
        await client.query(`INSERT INTO "NhanVienSale" ("MaNV") VALUES ($1)`, [
          maNd,
        ]);
      } else if (role === 'accounting') {
        await client.query(
          `INSERT INTO "NhanVienKeToan" ("MaNV") VALUES ($1)`,
          [maNd],
        );
      } else if (role === 'management') {
        await client.query(
          `INSERT INTO "NhanVienQuanLy" ("MaNV") VALUES ($1)`,
          [maNd],
        );
      }
    });

    return { message: 'Tạo tài khoản người dùng thành công.', ma_nd: maNd };
  }

  async updateAdminUser(maNd: string, body: any) {
    if (!body.ho_ten || !String(body.ho_ten).trim()) {
      throw new BadRequestException('Họ và tên là bắt buộc.');
    }
    if (!body.email || !String(body.email).trim()) {
      throw new BadRequestException('Email là bắt buộc.');
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(String(body.email).trim())) {
      throw new BadRequestException('Email không đúng định dạng.');
    }
    if (body.ngay_sinh) {
      const birthDate = new Date(body.ngay_sinh);
      if (birthDate > new Date()) {
        throw new BadRequestException('Ngày sinh không hợp lệ (không thể lớn hơn ngày hiện tại).');
      }
    }

    if (body.mat_khau && String(body.mat_khau).trim().length > 0) {
      const pwd = String(body.mat_khau).trim();
      if (pwd.length < 6) {
        throw new BadRequestException('Mật khẩu mới phải có ít nhất 6 ký tự.');
      }
      if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
        throw new BadRequestException('Mật khẩu mới phải chứa ít nhất 1 chữ cái và 1 chữ số.');
      }
    }

    const existing = await this.databaseService.query(
      `SELECT 1 FROM "NguoiDung" WHERE "MaND" != $4 AND ("Email" = $1 OR ("CCCD" IS NOT NULL AND "CCCD" = $2) OR ("SoDienThoai" IS NOT NULL AND "SoDienThoai" = $3))`,
      [body.email, body.cccd || null, body.so_dien_thoai || null, maNd],
    );
    if (existing.rows.length > 0) {
      throw new BadRequestException(
        'Email, CCCD hoặc Số điện thoại đã tồn tại ở một tài khoản khác trong hệ thống.',
      );
    }

    const role = this.normalizeRole(body.loai_nd);
    await this.databaseService.query(
      `UPDATE "NguoiDung" 
       SET "HoTen" = $1, "Email" = $2, "SoDienThoai" = $3, "CCCD" = $4, "GioiTinh" = $5, "NgaySinh" = $6, "LoaiND" = $7, "TrangThai" = $8
       WHERE "MaND" = $9`,
      [
        body.ho_ten,
        body.email,
        body.so_dien_thoai || null,
        body.cccd || null,
        body.gioi_tinh || null,
        body.ngay_sinh || null,
        this.mapAuthRoleToDbRole(role),
        body.trang_thai,
        maNd,
      ],
    );

    if (body.mat_khau && String(body.mat_khau).trim().length > 0) {
      const passwordHash = await this.hashPassword(String(body.mat_khau).trim());
      await this.databaseService.query(
        `UPDATE "NguoiDung" SET "MatKhau" = $1 WHERE "MaND" = $2`,
        [passwordHash, maNd],
      );
    }

    return { message: 'Cập nhật thông tin tài khoản thành công.' };
  }

  async deleteAdminUser(maNd: string) {
    try {
      await this.databaseService.query(
        `DELETE FROM "NguoiDung" WHERE "MaND" = $1`,
        [maNd],
      );
    } catch (error: any) {
      if (error.code === '23503') {
        throw new BadRequestException('Không thể xóa người dùng này vì đang có dữ liệu liên quan (hợp đồng, phiếu, v.v.).');
      }
      throw error;
    }
    return { message: 'Đã xóa tài khoản người dùng thành công.' };
  }

  // Admin: Rooms
  async createAdminRoom(body: any) {
    if (!body.so_phong || !String(body.so_phong).trim()) {
      throw new BadRequestException('Số phòng không được để trống.');
    }
    if (Number(body.so_giuong_toi_da || 0) <= 0) {
      throw new BadRequestException('Số giường tối đa phải lớn hơn 0.');
    }
    if (Number(body.gia_thue_nguyen_phong || 0) < 0) {
      throw new BadRequestException('Giá thuê hợp lệ phải từ 0 trở lên.');
    }

    const maPhong = body.ma_phong || (await this.databaseService.generateNextPaddedId('PH', 'Phong', 'MaPhong'));
    let maCn = body.ma_cn;
    if (!maCn) {
      const branches = await this.databaseService.query(
        `SELECT "MaCN" AS "ma_cn" FROM "ChiNhanh" LIMIT 1`,
      );
      if (branches.rows.length === 0) {
        maCn = 'CN_001';
        await this.databaseService.query(
          `INSERT INTO "ChiNhanh" ("MaCN", "TenCN", "DiaChi", "SoDienThoai") 
           VALUES ($1, 'Chi nhánh chính', '227 Nguyễn Văn Cừ, Quận 5, TP.HCM', '02838354266')`,
          [maCn],
        );
      } else {
        maCn = branches.rows[0].ma_cn;
      }
    }

    await this.databaseService.query(
      `INSERT INTO "Phong" ("MaPhong", "SoPhong", "GioiTinhChoPhep", "SoGiuongToiDa", "SoGiuongDaThue", "GiaThueNguyenPhong", "MoTaPhong", "TrangThai", "MaCN")
       VALUES ($1, $2, $3, $4, 0, $5, $6, $7, $8)`,
      [
        maPhong,
        body.so_phong,
        body.gioi_tinh_cho_phep || 'Nam',
        Number(body.so_giuong_toi_da || 0),
        Number(body.gia_thue_nguyen_phong || 0),
        body.mo_ta_phong || null,
        body.trang_thai || 'Trống',
        maCn,
      ],
    );
    return { message: 'Tạo phòng mới thành công.', ma_phong: maPhong };
  }

  async updateAdminRoom(maPhong: string, body: any) {
    if (!body.so_phong || !String(body.so_phong).trim()) {
      throw new BadRequestException('Số phòng không được để trống.');
    }
    if (Number(body.so_giuong_toi_da) <= 0) {
      throw new BadRequestException('Số giường tối đa phải lớn hơn 0.');
    }
    if (Number(body.gia_thue_nguyen_phong) < 0) {
      throw new BadRequestException('Giá thuê hợp lệ phải từ 0 trở lên.');
    }
    await this.databaseService.query(
      `UPDATE "Phong" 
       SET "SoPhong" = $1, "GioiTinhChoPhep" = $2, "SoGiuongToiDa" = $3, "GiaThueNguyenPhong" = $4, "MoTaPhong" = $5, "TrangThai" = $6
       WHERE "MaPhong" = $7`,
      [
        body.so_phong,
        body.gioi_tinh_cho_phep,
        Number(body.so_giuong_toi_da),
        Number(body.gia_thue_nguyen_phong),
        body.mo_ta_phong || null,
        body.trang_thai,
        maPhong,
      ],
    );
    return { message: 'Cập nhật phòng thành công.' };
  }

  async deleteAdminRoom(maPhong: string) {
    try {
      await this.databaseService.query(
        `DELETE FROM "Phong" WHERE "MaPhong" = $1`,
        [maPhong],
      );
    } catch (error: any) {
      if (error.code === '23503') {
        throw new BadRequestException('Không thể xóa phòng này vì đang có dữ liệu giường hoặc tài sản liên quan.');
      }
      throw error;
    }
    return { message: 'Xóa phòng thành công.' };
  }

  async createAdminBed(body: any) {
    await this.databaseService.query(
      `INSERT INTO "Giuong" ("MaPhong", "STTGiuong", "GiaThueGiuong", "TrangThai")
       VALUES ($1, $2, $3, $4)`,
      [
        body.ma_phong,
        Number(body.stt_giuong),
        Number(body.gia_thue_giuong || 0),
        body.trang_thai || 'Trống',
      ],
    );
    return { message: 'Thêm giường vào phòng thành công.' };
  }

  async updateAdminBed(maPhong: string, sttGiuong: number, body: any) {
    await this.databaseService.query(
      `UPDATE "Giuong" SET "GiaThueGiuong" = $1, "TrangThai" = $2
       WHERE "MaPhong" = $3 AND "STTGiuong" = $4`,
      [
        Number(body.gia_thue_giuong),
        body.trang_thai,
        maPhong,
        Number(sttGiuong),
      ],
    );
    return { message: 'Cập nhật giường thành công.' };
  }

  async deleteAdminBed(maPhong: string, sttGiuong: number) {
    try {
      await this.databaseService.query(
        `DELETE FROM "Giuong" WHERE "MaPhong" = $1 AND "STTGiuong" = $2`,
        [maPhong, Number(sttGiuong)],
      );
    } catch (error: any) {
      if (error.code === '23503') {
        throw new BadRequestException('Không thể xóa giường này vì đang có khách thuê hoặc hợp đồng liên quan.');
      }
      throw error;
    }
    return { message: 'Xóa giường thành công.' };
  }

  // Admin: Assets
  async getAdminAssets() {
    const assets = await this.databaseService.query(
      `SELECT
        "MaTaiSan" AS "ma_tai_san",
        "TenTaiSan" AS "ten_tai_san",
        "GiaTienTaiSan" AS "gia_tien_tai_san"
       FROM "TaiSan"
       ORDER BY "MaTaiSan"`,
    );
    const roomAssets = await this.databaseService.query(
      `SELECT
        tsp."STTTaiSan" AS "stt_tai_san",
        tsp."MaTaiSan" AS "ma_tai_san",
        tsp."MaPhong" AS "ma_phong",
        tsp."TrangThai" AS "trang_thai",
        ts."TenTaiSan" AS "ten_tai_san" 
       FROM "TaiSan_Phong" tsp
       JOIN "TaiSan" ts ON ts."MaTaiSan" = tsp."MaTaiSan"
       ORDER BY tsp."MaPhong", tsp."STTTaiSan"`,
    );
    return { assets: assets.rows, roomAssets: roomAssets.rows };
  }

  async createAdminAsset(body: any) {
    const maTaiSan = body.ma_tai_san || (await this.databaseService.generateNextPaddedId('TS', 'TaiSan', 'MaTaiSan'));
    await this.databaseService.query(
      `INSERT INTO "TaiSan" ("MaTaiSan", "TenTaiSan", "GiaTienTaiSan")
       VALUES ($1, $2, $3)`,
      [maTaiSan, body.ten_tai_san, Number(body.gia_tien_tai_san || 0)],
    );
    return { message: 'Tạo tài sản thành công.', ma_tai_san: maTaiSan };
  }

  async updateAdminAsset(maTaiSan: string, body: any) {
    await this.databaseService.query(
      `UPDATE "TaiSan" SET "TenTaiSan" = $1, "GiaTienTaiSan" = $2
       WHERE "MaTaiSan" = $3`,
      [body.ten_tai_san, Number(body.gia_tien_tai_san), maTaiSan],
    );
    return { message: 'Cập nhật thông tin tài sản thành công.' };
  }

  async deleteAdminAsset(maTaiSan: string) {
    try {
      await this.databaseService.query(
        `DELETE FROM "TaiSan" WHERE "MaTaiSan" = $1`,
        [maTaiSan],
      );
    } catch (error: any) {
      if (error.code === '23503') {
        throw new BadRequestException('Không thể xóa tài sản này vì đang được trang bị cho phòng.');
      }
      throw error;
    }
    return { message: 'Xóa danh mục tài sản thành công.' };
  }

  async assignAdminAsset(body: any) {
    const insertRes = await this.databaseService.query(
      `INSERT INTO "TaiSan_Phong" ("MaTaiSan", "MaPhong", "TrangThai")
       VALUES ($1, $2, $3)
       RETURNING "STTTaiSan" AS id`,
      [body.ma_tai_san, body.ma_phong, body.trang_thai || 'Tốt'],
    );
    const newStt = insertRes.rows[0].id;

    return {
      message: 'Phân bổ tài sản vào phòng thành công.',
      stt_tai_san: newStt,
    };
  }

  async unassignAdminAsset(body: any) {
    await this.databaseService.query(
      `DELETE FROM "TaiSan_Phong" 
       WHERE "STTTaiSan" = $1 AND "MaTaiSan" = $2 AND "MaPhong" = $3`,
      [Number(body.stt_tai_san), body.ma_tai_san, body.ma_phong],
    );
    return { message: 'Thu hồi tài sản khỏi phòng thành công.' };
  }

  async updateRoomAssetStatus(
    maPhong: string,
    maTaiSan: string,
    sttTaiSan: number,
    body: any,
  ) {
    await this.databaseService.query(
      `UPDATE "TaiSan_Phong" SET "TrangThai" = $1
       WHERE "MaPhong" = $2 AND "MaTaiSan" = $3 AND "STTTaiSan" = $4`,
      [body.trang_thai, maPhong, maTaiSan, Number(sttTaiSan)],
    );

    if (body.trang_thai === 'Hỏng' || body.trang_thai === 'Đang bảo trì') {
      const maBaoTriTS = await this.databaseService.generateNextPaddedId('BTTS', 'PhieuBaoTriTaiSan', 'MaBaoTriTS');
      await this.databaseService.query(
        `INSERT INTO "PhieuBaoTriTaiSan" ("MaBaoTriTS", "MaPhong", "MaTaiSan", "STTTaiSan", "LyDoBaoTri", "MucDoNang", "NgayBD", "NgayKT", "TrangThai")
         VALUES ($1, $2, $3, $4, $5, $6, CURRENT_DATE, $7, 'Đang xử lý')`,
        [
          maBaoTriTS,
          maPhong,
          maTaiSan,
          Number(sttTaiSan),
          body.reason || 'Sửa chữa hỏng hóc',
          body.severity || 'Thường',
          body.endDate || null,
        ],
      );
    }

    return { message: 'Cập nhật trạng thái tài sản thành công.' };
  }

  // Admin: Services
  async getAdminServices() {
    const res = await this.databaseService.query(
      `SELECT
        "MaDV" AS "ma_dv",
        "TenDV" AS "ten_dv",
        "DonGia" AS "don_gia",
        "DonViTinh" AS "don_vi_tinh",
        "TinhTrang" AS "tinh_trang"
       FROM "DichVu"
       ORDER BY "MaDV"`,
    );
    return res.rows;
  }

  async createAdminService(body: any) {
    const maDv = body.ma_dv || (await this.databaseService.generateNextPaddedId('DV', 'DichVu', 'MaDV'));
    await this.databaseService.query(
      `INSERT INTO "DichVu" ("MaDV", "TenDV", "DonGia", "DonViTinh", "TinhTrang")
       VALUES ($1, $2, $3, $4, $5)`,
      [
        maDv,
        body.ten_dv,
        Number(body.don_gia || 0),
        body.don_vi_tinh,
        body.tinh_trang || 'Đang kinh doanh',
      ],
    );
    return { message: 'Tạo dịch vụ thành công.', ma_dv: maDv };
  }

  async updateAdminService(maDv: string, body: any) {
    await this.databaseService.query(
      `UPDATE "DichVu" SET "TenDV" = $1, "DonGia" = $2, "DonViTinh" = $3, "TinhTrang" = $4
       WHERE "MaDV" = $5`,
      [
        body.ten_dv,
        Number(body.don_gia),
        body.don_vi_tinh,
        body.tinh_trang,
        maDv,
      ],
    );
    return { message: 'Cập nhật dịch vụ thành công.' };
  }

  async deleteAdminService(maDv: string) {
    try {
      await this.databaseService.query(`DELETE FROM "DichVu" WHERE "MaDV" = $1`, [
        maDv,
      ]);
    } catch (error: any) {
      if (error.code === '23503') {
        throw new BadRequestException('Không thể xóa dịch vụ này vì đang được sử dụng trong hợp đồng hoặc hóa đơn.');
      }
      throw error;
    }
    return { message: 'Xóa dịch vụ thành công.' };
  }

  // Admin: Rules
  async getAdminRules() {
    const noiQuy = await this.databaseService.query(
      `SELECT
        "MaNoiQuy" AS "ma_noi_quy",
        "TenNoiQuy" AS "ten_noi_quy",
        "MoTa" AS "mo_ta",
        "TrangThai" AS "trang_thai"
       FROM "NoiQuy"
       ORDER BY "MaNoiQuy"`,
    );
    const dieuKien = await this.databaseService.query(
      `SELECT
        "MaDKT" AS "ma_dkt",
        "TenDKT" AS "ten_dkt",
        "MoTa" AS "mo_ta",
        "TrangThai" AS "trang_thai"
       FROM "DieuKienThue"
       ORDER BY "MaDKT"`,
    );
    return {
      noiQuy: noiQuy.rows,
      dieuKien: dieuKien.rows,
    };
  }

  async createAdminRule(body: any) {
    const type = body.type;
    let code = body.code;
    if (!code) {
      code = type === 'Nội quy'
        ? await this.databaseService.generateNextPaddedId('NQ', 'NoiQuy', 'MaNoiQuy')
        : await this.databaseService.generateNextPaddedId('DKT', 'DieuKienThue', 'MaDKT');
    }

    if (!body.name || !String(body.name).trim()) {
      throw new BadRequestException('Tên nội quy/điều kiện là bắt buộc.');
    }
    if (!body.desc || !String(body.desc).trim()) {
      throw new BadRequestException('Mô tả là bắt buộc.');
    }

    if (type === 'Nội quy') {
      const existing = await this.databaseService.query(
        `SELECT 1 FROM "NoiQuy" WHERE "TenNoiQuy" = $1 AND "TrangThai" = 'Hoạt động'`,
        [body.name],
      );
      if (existing.rows.length > 0) {
        throw new BadRequestException('Tên nội quy đã tồn tại và đang áp dụng.');
      }

      await this.databaseService.query(
        `INSERT INTO "NoiQuy" ("MaNoiQuy", "TenNoiQuy", "MoTa", "TrangThai")
         VALUES ($1, $2, $3, $4)`,
        [code, body.name, body.desc, body.status || 'Hoạt động'],
      );
    } else {
      const existing = await this.databaseService.query(
        `SELECT 1 FROM "DieuKienThue" WHERE "TenDKT" = $1 AND "TrangThai" = 'Hoạt động'`,
        [body.name],
      );
      if (existing.rows.length > 0) {
        throw new BadRequestException('Tên điều kiện thuê đã tồn tại và đang áp dụng.');
      }

      await this.databaseService.query(
        `INSERT INTO "DieuKienThue" ("MaDKT", "TenDKT", "MoTa", "TrangThai")
         VALUES ($1, $2, $3, $4)`,
        [code, body.name, body.desc, body.status || 'Hoạt động'],
      );
    }

    return { message: 'Thêm nội quy/điều kiện thành công.', code };
  }

  async updateAdminRule(type: string, code: string, body: any) {
    if (!body.name || !String(body.name).trim()) {
      throw new BadRequestException('Tên nội quy/điều kiện là bắt buộc.');
    }
    if (!body.desc || !String(body.desc).trim()) {
      throw new BadRequestException('Mô tả là bắt buộc.');
    }

    if (type === 'Nội quy') {
      const existing = await this.databaseService.query(
        `SELECT 1 FROM "NoiQuy" WHERE "TenNoiQuy" = $1 AND "TrangThai" = 'Hoạt động' AND "MaNoiQuy" != $2`,
        [body.name, code],
      );
      if (existing.rows.length > 0) {
        throw new BadRequestException('Tên nội quy đã tồn tại và đang áp dụng.');
      }

      await this.databaseService.query(
        `UPDATE "NoiQuy" SET "TenNoiQuy" = $1, "MoTa" = $2, "TrangThai" = $3
         WHERE "MaNoiQuy" = $4`,
        [body.name, body.desc, body.status, code],
      );
    } else {
      const existing = await this.databaseService.query(
        `SELECT 1 FROM "DieuKienThue" WHERE "TenDKT" = $1 AND "TrangThai" = 'Hoạt động' AND "MaDKT" != $2`,
        [body.name, code],
      );
      if (existing.rows.length > 0) {
        throw new BadRequestException('Tên điều kiện thuê đã tồn tại và đang áp dụng.');
      }

      await this.databaseService.query(
        `UPDATE "DieuKienThue" SET "TenDKT" = $1, "MoTa" = $2, "TrangThai" = $3
         WHERE "MaDKT" = $4`,
        [body.name, body.desc, body.status, code],
      );
    }
    return { message: 'Cập nhật thành công.' };
  }

  async deleteAdminRule(type: string, code: string) {
    try {
      if (type === 'Nội quy') {
        await this.databaseService.query(
          `DELETE FROM "NoiQuy" WHERE "MaNoiQuy" = $1`,
          [code],
        );
      } else {
        await this.databaseService.query(
          `DELETE FROM "DieuKienThue" WHERE "MaDKT" = $1`,
          [code],
        );
      }
    } catch (error: any) {
      if (error.code === '23503') {
        throw new BadRequestException(`Không thể xóa ${type.toLowerCase()} này vì đang được áp dụng trong hợp đồng.`);
      }
      throw error;
    }
    return { message: 'Xóa thành công.' };
  }
}
