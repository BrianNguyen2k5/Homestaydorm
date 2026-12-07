import { Injectable, BadRequestException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class CatalogService {
  constructor(private readonly databaseService: DatabaseService) {}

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
    const maDv =
      body.ma_dv ||
      (await this.databaseService.generateNextPaddedId('DV', 'DichVu', 'MaDV'));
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
      await this.databaseService.query(
        `DELETE FROM "DichVu" WHERE "MaDV" = $1`,
        [maDv],
      );
    } catch (error: any) {
      if (error.code === '23503') {
        throw new BadRequestException(
          'Không thể xóa dịch vụ này vì đang được sử dụng trong hợp đồng hoặc hóa đơn.',
        );
      }
      throw error;
    }
    return { message: 'Xóa dịch vụ thành công.' };
  }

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
      code =
        type === 'Nội quy'
          ? await this.databaseService.generateNextPaddedId(
              'NQ',
              'NoiQuy',
              'MaNoiQuy',
            )
          : await this.databaseService.generateNextPaddedId(
              'DKT',
              'DieuKienThue',
              'MaDKT',
            );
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
        throw new BadRequestException(
          'Tên nội quy đã tồn tại và đang áp dụng.',
        );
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
        throw new BadRequestException(
          'Tên điều kiện thuê đã tồn tại và đang áp dụng.',
        );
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
        throw new BadRequestException(
          'Tên nội quy đã tồn tại và đang áp dụng.',
        );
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
        throw new BadRequestException(
          'Tên điều kiện thuê đã tồn tại và đang áp dụng.',
        );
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
        throw new BadRequestException(
          `Không thể xóa ${type.toLowerCase()} này vì đang được áp dụng trong hợp đồng.`,
        );
      }
      throw error;
    }
    return { message: 'Xóa thành công.' };
  }
}
