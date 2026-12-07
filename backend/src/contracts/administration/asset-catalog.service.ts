import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class AssetCatalogService {
  constructor(private readonly databaseService: DatabaseService) {}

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
    const maTaiSan =
      body.ma_tai_san ||
      (await this.databaseService.generateNextPaddedId(
        'TS',
        'TaiSan',
        'MaTaiSan',
      ));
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
        throw new BadRequestException(
          'Không thể xóa tài sản này vì đang được trang bị cho phòng.',
        );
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
      const maBaoTriTS = await this.databaseService.generateNextPaddedId(
        'BTTS',
        'PhieuBaoTriTaiSan',
        'MaBaoTriTS',
      );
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
}
