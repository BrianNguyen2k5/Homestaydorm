import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class UsersService {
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
        throw new BadRequestException(
          'Ngày sinh không hợp lệ (không thể lớn hơn ngày hiện tại).',
        );
      }
    }

    const pwd = String(body.mat_khau || '123456').trim();
    if (pwd.length < 6) {
      throw new BadRequestException('Mật khẩu phải có ít nhất 6 ký tự.');
    }
    if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
      throw new BadRequestException(
        'Mật khẩu phải chứa ít nhất 1 chữ cái và 1 chữ số.',
      );
    }

    const role = this.normalizeRole(body.loai_nd);
    const maNd =
      body.ma_nd ||
      (await this.databaseService.generateNextPaddedId(
        'ND',
        'NguoiDung',
        'MaND',
      ));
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
        throw new BadRequestException(
          'Ngày sinh không hợp lệ (không thể lớn hơn ngày hiện tại).',
        );
      }
    }

    if (body.mat_khau && String(body.mat_khau).trim().length > 0) {
      const pwd = String(body.mat_khau).trim();
      if (pwd.length < 6) {
        throw new BadRequestException('Mật khẩu mới phải có ít nhất 6 ký tự.');
      }
      if (!/[a-zA-Z]/.test(pwd) || !/[0-9]/.test(pwd)) {
        throw new BadRequestException(
          'Mật khẩu mới phải chứa ít nhất 1 chữ cái và 1 chữ số.',
        );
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
        throw new BadRequestException(
          'Không thể xóa người dùng này vì đang có dữ liệu liên quan (hợp đồng, phiếu, v.v.).',
        );
      }
      throw error;
    }
    return { message: 'Đã xóa tài khoản người dùng thành công.' };
  }
}
