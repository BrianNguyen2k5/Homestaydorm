import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { LeaseQueriesService } from '../leases/lease-queries.service';
import { asRecord, optionalText } from '../leases/lease-input';

@Injectable()
export class ReceiptsService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly leaseQueries: LeaseQueriesService,
  ) {}

  async createInitialReceipt(maHopDong: string, body: unknown) {
    const request = asRecord(body);
    const confirmPayment = request.confirmPayment === true;
    const contract = await this.leaseQueries.findBaseContractOrFail(maHopDong);
    const total = Number(request.total ?? Number(contract.rent) + 450000);
    const accountantId = optionalText(request.accountantId, 'ND_002');

    if (contract.status !== 'Chờ thanh toán kỳ đầu') {
      throw new BadRequestException(
        'Hợp đồng phải ở trạng thái Chờ thanh toán kỳ đầu mới được lập phiếu thu.',
      );
    }

    await this.databaseService.transaction(async (client) => {
      const existing = await client.query(
        `SELECT "TrangThai" FROM "PhieuThu" WHERE "MaHopDong" = $1 AND "STTKyThu" = 1`,
        [maHopDong],
      );

      if (existing.rows.length > 0) {
        const status = existing.rows[0].TrangThai;
        if (status === 'Đã thanh toán') {
          throw new BadRequestException(
            'Phiếu thu kỳ đầu đã thanh toán, không thể chỉnh sửa hoặc lập lại.',
          );
        } else if (status === 'Chưa thanh toán') {
          throw new BadRequestException(
            'Phiếu thu kỳ đầu đã được lập và đang ở trạng thái Chưa thanh toán. Hãy thực hiện xác nhận thanh toán để xử lý tiếp.',
          );
        } else if (status === 'Hủy') {
          await client.query(
            `DELETE FROM "PhieuThu" WHERE "MaHopDong" = $1 AND "STTKyThu" = 1`,
            [maHopDong],
          );
        }
      }

      await client.query(
        `
          INSERT INTO "PhieuThu" (
            "MaHopDong",
            "STTKyThu",
            "LoaiPhieuThu",
            "NgayBD",
            "NgayKT",
            "TienThuePhongGiuong",
            "ChiSoDien",
            "ChiSoNuoc",
            "TongTienCanDong",
            "NgayLap",
            "NgayKHThanhToan",
            "PhuongThucThanhToan",
            "MaKeToan",
            "TrangThai"
          )
          VALUES (
            $1, 1, 'Kỳ đầu', $2, $3, $4, NULL, NULL, $5,
            CURRENT_DATE, $6, $7, $8, $9
          )
        `,
        [
          maHopDong,
          request.startDate ?? contract.startDate,
          request.endDate ?? contract.startDate,
          contract.rent,
          total,
          confirmPayment
            ? (request.customerPaymentDate ?? new Date().toISOString())
            : null,
          request.paymentMethod ?? null,
          accountantId,
          confirmPayment ? 'Đã thanh toán' : 'Chưa thanh toán',
        ],
      );

      if (confirmPayment) {
        await client.query(
          `
            UPDATE "HopDongThue"
            SET "TrangThai" = 'Chờ bàn giao'
            WHERE "MaHopDong" = $1
              AND "TrangThai" = 'Chờ thanh toán kỳ đầu'
          `,
          [maHopDong],
        );
      }
    });

    return this.leaseQueries.findOneOrFail(maHopDong);
  }

  async confirmReceipt(maHopDong: string, sttKyThu: string, body: unknown) {
    const request = asRecord(body);
    const period = Number(sttKyThu);

    if (!Number.isInteger(period) || period < 1) {
      throw new BadRequestException('Kỳ thu không hợp lệ.');
    }

    await this.databaseService.transaction(async (client) => {
      const checkReceipt = await client.query(
        `SELECT "TrangThai" FROM "PhieuThu" WHERE "MaHopDong" = $1 AND "STTKyThu" = $2`,
        [maHopDong, period],
      );
      if (checkReceipt.rows.length === 0) {
        throw new NotFoundException('Không tìm thấy phiếu thu cần xác nhận.');
      }
      const currentStatus = checkReceipt.rows[0].TrangThai;
      if (currentStatus === 'Đã thanh toán') {
        throw new BadRequestException(
          'Phiếu thu này đã được thanh toán từ trước.',
        );
      }
      if (currentStatus === 'Hủy') {
        throw new BadRequestException(
          'Phiếu thu này đã bị hủy, không thể xác nhận thanh toán.',
        );
      }

      if (period === 1) {
        const contractCheck = await client.query(
          `SELECT "TrangThai" FROM "HopDongThue" WHERE "MaHopDong" = $1`,
          [maHopDong],
        );
        if (
          contractCheck.rows.length === 0 ||
          contractCheck.rows[0].TrangThai !== 'Chờ thanh toán kỳ đầu'
        ) {
          throw new BadRequestException(
            'Hợp đồng bắt buộc phải ở trạng thái Chờ thanh toán kỳ đầu.',
          );
        }
      }

      await client.query(
        `
          UPDATE "PhieuThu"
          SET
            "TrangThai" = 'Đã thanh toán',
            "NgayKHThanhToan" = COALESCE($3::DATE, CURRENT_DATE),
            "PhuongThucThanhToan" = COALESCE($4, "PhuongThucThanhToan")
          WHERE "MaHopDong" = $1
            AND "STTKyThu" = $2
        `,
        [
          maHopDong,
          period,
          request.customerPaymentDate ?? null,
          request.paymentMethod ?? null,
        ],
      );

      if (period === 1) {
        await client.query(
          `
            UPDATE "HopDongThue"
            SET "TrangThai" = 'Chờ bàn giao'
            WHERE "MaHopDong" = $1
              AND "TrangThai" = 'Chờ thanh toán kỳ đầu'
          `,
          [maHopDong],
        );
      }
    });

    return this.leaseQueries.findOneOrFail(maHopDong);
  }

  async getReceipts(maHopDong: string) {
    const result = await this.databaseService.query(
      `SELECT
        "MaHopDong" AS "ma_hop_dong",
        "STTKyThu" AS "stt_ky_thu",
        "LoaiPhieuThu" AS "loai_phieu_thu",
        "NgayBD" AS "ngay_bd",
        "NgayKT" AS "ngay_kt",
        "TienThuePhongGiuong" AS "tien_thue_phong_giuong",
        "ChiSoDien" AS "chi_so_dien",
        "ChiSoNuoc" AS "chi_so_nuoc",
        "TongTienCanDong" AS "tong_tien_can_dong",
        "NgayLap" AS "ngay_lap",
        "NgayKHThanhToan" AS "ngay_kh_thanh_toan",
        "PhuongThucThanhToan" AS "phuong_thuc_thanh_toan",
        "MaKeToan" AS "ma_ke_toan",
        "TrangThai" AS "trang_thai"
       FROM "PhieuThu"
       WHERE "MaHopDong" = $1
       ORDER BY "STTKyThu" DESC`,
      [maHopDong],
    );
    return result.rows;
  }

  async createMonthlyReceipt(maHopDong: string, body: any) {
    const contract = await this.leaseQueries.findBaseContractOrFail(maHopDong);
    if (contract.status !== 'Đang hoạt động') {
      throw new BadRequestException(
        'Chỉ hợp đồng đang hoạt động mới được lập hóa đơn thường kỳ.',
      );
    }

    const lastReceiptResult = await this.databaseService.query(
      `SELECT MAX("STTKyThu") AS max FROM "PhieuThu" WHERE "MaHopDong" = $1 AND "TrangThai" != 'Hủy'`,
      [maHopDong],
    );
    const nextStt = Number(lastReceiptResult.rows[0].max || 0) + 1;

    const dienMoi = Number(body.dienMoi || 0);
    const nuocMoi = Number(body.nuocMoi || 0);
    const dienCu = Number(body.dienCu || 0);
    const nuocCu = Number(body.nuocCu || 0);

    const electricityUsage = Math.max(dienMoi - dienCu, 0);
    const waterUsage = Math.max(nuocMoi - nuocCu, 0);

    const services = await this.databaseService.query(
      `SELECT "MaDV" AS "ma_dv", "DonGia" AS "don_gia" FROM "DichVu"`,
    );
    const rates: Record<string, number> = {};
    services.rows.forEach((s) => (rates[s.ma_dv] = Number(s.don_gia || 0)));

    const electricityCost = electricityUsage * (rates['DV001'] || 4000);
    const waterCost = waterUsage * (rates['DV002'] || 18000);
    const cleaningCost = rates['DV003'] || 100000;

    const rent = Number(contract.rent);
    const total = rent + electricityCost + waterCost + cleaningCost;

    await this.databaseService.query(
      `DELETE FROM "PhieuThu" WHERE "MaHopDong" = $1 AND "STTKyThu" = $2 AND "TrangThai" = 'Hủy'`,
      [maHopDong, nextStt],
    );

    await this.databaseService.query(
      `INSERT INTO "PhieuThu" (
        "MaHopDong", "STTKyThu", "LoaiPhieuThu", "NgayBD", "NgayKT",
        "TienThuePhongGiuong", "ChiSoDien", "ChiSoNuoc", "TongTienCanDong",
        "NgayLap", "NgayKHThanhToan", "PhuongThucThanhToan", "MaKeToan", "TrangThai"
      ) VALUES ($1, $2, 'Thường kỳ', CURRENT_DATE, CURRENT_DATE, $3, $4, $5, $6, CURRENT_DATE, null, null, $7, 'Chưa thanh toán')`,
      [
        maHopDong,
        nextStt,
        rent,
        dienMoi,
        nuocMoi,
        total,
        body.maKeToan || 'ND_002',
      ],
    );

    return { nextStt, total, message: 'Lập phiếu thu thường kỳ thành công.' };
  }

  async deleteReceipt(maHopDong: string, sttKyThu: string) {
    const period = Number(sttKyThu);
    const checkReceipt = await this.databaseService.query(
      `SELECT "TrangThai" FROM "PhieuThu" WHERE "MaHopDong" = $1 AND "STTKyThu" = $2`,
      [maHopDong, period],
    );
    if (checkReceipt.rows.length === 0) {
      throw new NotFoundException('Không tìm thấy phiếu thu cần hủy.');
    }
    const currentStatus = checkReceipt.rows[0].TrangThai;
    if (currentStatus === 'Đã thanh toán') {
      throw new BadRequestException(
        'Không thể hủy phiếu thu đã được thanh toán.',
      );
    }
    if (currentStatus === 'Hủy') {
      throw new BadRequestException('Phiếu thu này đã bị hủy từ trước.');
    }

    await this.databaseService.query(
      `UPDATE "PhieuThu" SET "TrangThai" = 'Hủy' WHERE "MaHopDong" = $1 AND "STTKyThu" = $2`,
      [maHopDong, period],
    );
    return { message: 'Đã hủy phiếu thu thành công.' };
  }
}
