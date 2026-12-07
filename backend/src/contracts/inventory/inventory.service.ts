import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class InventoryService {
  constructor(private readonly databaseService: DatabaseService) {}

  private createId(prefix: string) {
    return `${prefix}${Date.now().toString(36).toUpperCase()}${randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
  }

  async getRooms() {
    const rooms = await this.databaseService.query(
      `SELECT
        p."MaPhong" AS "ma_phong",
        p."SoPhong" AS "so_phong",
        p."GioiTinhChoPhep" AS "gioi_tinh_cho_phep",
        p."SoGiuongToiDa" AS "so_giuong_toi_da",
        p."SoGiuongDaThue" AS "so_giuong_da_thue",
        p."GiaThueNguyenPhong" AS "gia_thue_nguyen_phong",
        p."MoTaPhong" AS "mo_ta_phong",
        p."TrangThai" AS "trang_thai",
        p."MaCN" AS "ma_cn",
        cn."TenCN" AS "ten_cn"
       FROM "Phong" p
       LEFT JOIN "ChiNhanh" cn ON p."MaCN" = cn."MaCN"
       ORDER BY p."SoPhong"`,
    );
    const beds = await this.databaseService.query(
      `SELECT
        "MaPhong" AS "ma_phong",
        "STTGiuong" AS "stt_giuong",
        "GiaThueGiuong" AS "gia_thue_giuong",
        "TrangThai" AS "trang_thai"
       FROM "Giuong"
       ORDER BY "MaPhong", "STTGiuong"`,
    );
    return { rooms: rooms.rows, beds: beds.rows };
  }

  async updateRoomMaintenance(maPhong: string, body: any) {
    const status = body.status;
    const sttGiuong = body.sttGiuong;

    if (sttGiuong) {
      await this.databaseService.query(
        `UPDATE "Giuong" SET "TrangThai" = $1 WHERE "MaPhong" = $2 AND "STTGiuong" = $3`,
        [status, maPhong, Number(sttGiuong)],
      );
      if (status === 'Bảo trì') {
        const maBaoTri = this.createId('MBT');
        await this.databaseService.query(
          `INSERT INTO "PhieuBaoTriPhongGiuong" ("MaBaoTri", "MaPhong", "STTGiuong", "LyDoBaoTri", "NgayBD", "NgayKT", "TrangThai")
           VALUES ($1, $2, $3, $4, CURRENT_DATE, $5, 'Đang xử lý')`,
          [
            maBaoTri,
            maPhong,
            Number(sttGiuong),
            body.reason || 'Bảo trì định kỳ',
            body.endDate || null,
          ],
        );
      }
    } else {
      await this.databaseService.query(
        `UPDATE "Phong" SET "TrangThai" = $1 WHERE "MaPhong" = $2`,
        [status, maPhong],
      );
      if (status === 'Bảo trì') {
        const maBaoTri = this.createId('MBT');
        await this.databaseService.query(
          `INSERT INTO "PhieuBaoTriPhongGiuong" ("MaBaoTri", "MaPhong", "STTGiuong", "LyDoBaoTri", "NgayBD", "NgayKT", "TrangThai")
           VALUES ($1, $2, null, $3, CURRENT_DATE, $4, 'Đang xử lý')`,
          [
            maBaoTri,
            maPhong,
            body.reason || 'Bảo trì phòng định kỳ',
            body.endDate || null,
          ],
        );
      }
    }

    return { message: 'Cập nhật trạng thái bảo trì thành công.' };
  }
}
