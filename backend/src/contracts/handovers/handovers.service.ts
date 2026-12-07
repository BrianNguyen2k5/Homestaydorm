import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { LeaseQueriesService } from '../leases/lease-queries.service';
import { asRecord, createId } from '../leases/lease-input';

@Injectable()
export class HandoversService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly leaseQueries: LeaseQueriesService,
  ) {}

  async completeHandover(maHopDong: string, body: unknown) {
    const request = asRecord(body);
    const contract = await this.leaseQueries.findBaseContractOrFail(maHopDong);

    if (contract.status !== 'Chờ bàn giao') {
      throw new BadRequestException(
        'Chỉ hợp đồng ở trạng thái Chờ bàn giao mới được phép thực hiện bàn giao.',
      );
    }

    const handoverDateStr = request.handoverDate
      ? String(request.handoverDate)
      : new Date().toISOString().slice(0, 10);
    const todayStr = new Date().toISOString().slice(0, 10);
    if (handoverDateStr < todayStr) {
      throw new BadRequestException(
        'Ngày bàn giao không được trước ngày hiện tại.',
      );
    }
    const contractStartDateStr = contract.startDate
      ? new Date(contract.startDate).toISOString().slice(0, 10)
      : '';
    if (contractStartDateStr && handoverDateStr > contractStartDateStr) {
      throw new BadRequestException(
        `Ngày bàn giao không được sau ngày bắt đầu dọn vào ở của hợp đồng (${contractStartDateStr}).`,
      );
    }

    const maBienBan = createId('BBG');
    await this.databaseService.transaction(async (client) => {
      const existing = await client.query(
        `SELECT "MaBienBan" FROM "BienBanBanGiao" WHERE "MaHopDong" = $1`,
        [maHopDong],
      );

      if (existing.rows.length > 0) {
        throw new BadRequestException(
          'Biên bản bàn giao cho hợp đồng này đã được lập, không thể chỉnh sửa hoặc lập lại.',
        );
      }

      await client.query(
        `
          INSERT INTO "BienBanBanGiao" (
            "MaBienBan",
            "HienTrangKhiVuc",
            "MaNVLap",
            "NgayBanGiao",
            "TinhTrangTaiSan",
            "SoChiaKhoaBanGiao",
            "SoTheBanGiao",
            "GhiChu",
            "TrangThai",
            "MaHopDong"
          )
          VALUES ($1, $2, $3, COALESCE($4::DATE, CURRENT_DATE), $5, $6, $7, $8, 'Hoàn tất', $9)
        `,
        [
          maBienBan,
          request.areaCondition ?? 'Khu vực sạch, đủ điều kiện bàn giao.',
          request.managerId ?? 'ND_003',
          request.handoverDate ?? null,
          request.assetCondition ?? 'Tài sản đủ và hoạt động bình thường.',
          Number(request.keys ?? 1),
          Number(request.cards ?? 1),
          request.note ?? null,
          maHopDong,
        ],
      );

      await client.query(
        `
          UPDATE "HopDongThue"
          SET "TrangThai" = 'Đang hoạt động'
          WHERE "MaHopDong" = $1
        `,
        [maHopDong],
      );

      await client.query(
        `
          UPDATE "Phong"
          SET
            "TrangThai" = 'Có người ở',
            "SoGiuongDaThue" = "SoGiuongToiDa"
          WHERE "MaPhong" IN (
            SELECT pdcp."MaPhong"
            FROM "PDCThuePhong" pdcp
            JOIN "HopDongThue" hd ON hd."MaPhieuDC" = pdcp."MaPhieuDC"
            WHERE hd."MaHopDong" = $1
          )
        `,
        [maHopDong],
      );

      await client.query(
        `
          UPDATE "Giuong"
          SET "TrangThai" = 'Có người ở'
          WHERE "MaPhong" IN (
            SELECT pdcp."MaPhong"
            FROM "PDCThuePhong" pdcp
            JOIN "HopDongThue" hd ON hd."MaPhieuDC" = pdcp."MaPhieuDC"
            WHERE hd."MaHopDong" = $1
          )
        `,
        [maHopDong],
      );

      await client.query(
        `
          UPDATE "Giuong"
          SET "TrangThai" = 'Có người ở'
          WHERE ("MaPhong", "STTGiuong") IN (
            SELECT pdcg."MaPhong", pdcg."STTGiuong"
            FROM "PDCThueGiuong" pdcg
            JOIN "HopDongThue" hd ON hd."MaPhieuDC" = pdcg."MaPhieuDC"
            WHERE hd."MaHopDong" = $1
          )
        `,
        [maHopDong],
      );

      await client.query(
        `
          UPDATE "Phong" p
          SET
            "SoGiuongDaThue" = (
              SELECT COUNT(*)
              FROM "Giuong" g
              WHERE g."MaPhong" = p."MaPhong"
                AND g."TrangThai" = 'Có người ở'
            ),
            "TrangThai" = CASE
              WHEN EXISTS (
                SELECT 1
                FROM "Giuong" g
                WHERE g."MaPhong" = p."MaPhong"
                  AND g."TrangThai" = 'Có người ở'
              ) THEN 'Có người ở'
              ELSE p."TrangThai"
            END
          WHERE p."MaPhong" IN (
            SELECT pdcg."MaPhong"
            FROM "PDCThueGiuong" pdcg
            JOIN "HopDongThue" hd ON hd."MaPhieuDC" = pdcg."MaPhieuDC"
            WHERE hd."MaHopDong" = $1
          )
        `,
        [maHopDong],
      );
    });

    return this.leaseQueries.findOneOrFail(maHopDong);
  }

  async updateHandover(maHopDong: string, body: unknown) {
    const request = asRecord(body);
    await this.leaseQueries.findBaseContractOrFail(maHopDong);

    const existing = await this.databaseService.query(
      `SELECT "MaBienBan" FROM "BienBanBanGiao" WHERE "MaHopDong" = $1`,
      [maHopDong],
    );

    if (existing.rows.length === 0) {
      throw new NotFoundException(
        `Chưa có biên bản bàn giao cho hợp đồng ${maHopDong} để cập nhật.`,
      );
    }

    await this.databaseService.query(
      `
        UPDATE "BienBanBanGiao"
        SET
          "HienTrangKhiVuc" = $1,
          "TinhTrangTaiSan" = $2,
          "SoChiaKhoaBanGiao" = $3,
          "SoTheBanGiao" = $4,
          "GhiChu" = $5,
          "NgayBanGiao" = COALESCE($6::DATE, "NgayBanGiao")
        WHERE "MaHopDong" = $7
      `,
      [
        request.areaCondition ?? 'Khu vực sạch, đủ điều kiện bàn giao.',
        request.assetCondition ?? 'Tài sản đủ và hoạt động bình thường.',
        Number(request.keys ?? 1),
        Number(request.cards ?? 1),
        request.note ?? null,
        request.handoverDate ?? null,
        maHopDong,
      ],
    );

    return this.leaseQueries.findOneOrFail(maHopDong);
  }
}
