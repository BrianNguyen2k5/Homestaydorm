import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class RoomCatalogService {
  constructor(private readonly databaseService: DatabaseService) {}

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

    const maPhong =
      body.ma_phong ||
      (await this.databaseService.generateNextPaddedId(
        'PH',
        'Phong',
        'MaPhong',
      ));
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
        throw new BadRequestException(
          'Không thể xóa phòng này vì đang có dữ liệu giường hoặc tài sản liên quan.',
        );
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
        throw new BadRequestException(
          'Không thể xóa giường này vì đang có khách thuê hoặc hợp đồng liên quan.',
        );
      }
      throw error;
    }
    return { message: 'Xóa giường thành công.' };
  }
}
