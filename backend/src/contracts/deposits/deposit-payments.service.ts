import { Injectable } from '@nestjs/common';
import {
  DatabaseService,
  type TransactionClient,
} from '../../database/database.service';

@Injectable()
export class DepositPaymentsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async processDepositAmount(maPhieuDC: string, body: any) {
    const roomsResult = await this.databaseService.query(
      `SELECT p."GiaThueNguyenPhong" AS "gia_thue_nguyen_phong"
       FROM "PDCThuePhong" pt
       JOIN "Phong" p ON p."MaPhong" = pt."MaPhong"
       WHERE pt."MaPhieuDC" = $1`,
      [maPhieuDC],
    );

    const bedsResult = await this.databaseService.query(
      `SELECT g."GiaThueGiuong" AS "gia_thue_giuong"
       FROM "PDCThueGiuong" tg
       JOIN "Giuong" g ON g."MaPhong" = tg."MaPhong" AND g."STTGiuong" = tg."STTGiuong"
       WHERE tg."MaPhieuDC" = $1`,
      [maPhieuDC],
    );

    let monthlyTotal = 0;
    roomsResult.rows.forEach(
      (r) => (monthlyTotal += Number(r.gia_thue_nguyen_phong || 0)),
    );
    bedsResult.rows.forEach(
      (b) => (monthlyTotal += Number(b.gia_thue_giuong || 0)),
    );

    const totalCoc = monthlyTotal * 2;

    await this.databaseService.query(
      `UPDATE "PhieuDatCoc"
       SET "SoTienCoc" = $1, "TrangThai" = 'Chờ thanh toán', "MaNV_KeToan" = $2
       WHERE "MaPhieuDC" = $3`,
      [totalCoc, body.maKeToan || 'ND_002', maPhieuDC],
    );

    return { totalCoc, message: 'Kế toán phê duyệt tiền cọc thành công.' };
  }

  async payDeposit(maPhieuDC: string, body: any) {
    const method = body.method;
    const evidence = body.evidence || body.billImage || null;

    console.log('[payDeposit] maPhieuDC:', maPhieuDC);
    console.log('[payDeposit] method:', method);
    console.log('[payDeposit] evidence:', evidence);
    console.log('[payDeposit] body keys:', Object.keys(body));

    await this.databaseService.transaction(async (client) => {
      if (method === 'Tiền mặt') {
        await client.query(
          `UPDATE "PhieuDatCoc"
           SET "TrangThai" = 'Đã đặt cọc',
               "NgayThanhToan" = CURRENT_TIMESTAMP,
               "PhuongThucThanhToan" = 'Tiền mặt',
               "LyDoTuChoi" = NULL
           WHERE "MaPhieuDC" = $1`,
          [maPhieuDC],
        );
        const depResult = await client.query(
          `SELECT "MaPhieuDK" FROM "PhieuDatCoc" WHERE "MaPhieuDC" = $1 LIMIT 1`,
          [maPhieuDC],
        );
        const maPhieuDK = depResult.rows[0]?.MaPhieuDK;
        if (maPhieuDK) {
          await client.query(
            `UPDATE "PhieuDangKy" SET "TrangThai" = 'Hoàn tất' WHERE "MaPhieuDK" = $1`,
            [maPhieuDK],
          );
        }
        await this.setSelectionStatus(client, maPhieuDC, 'Đã đặt');
      } else {
        console.log(
          '[payDeposit] Saving Banking evidence to AnhBill:',
          evidence,
        );
        await client.query(
          `UPDATE "PhieuDatCoc"
           SET "TrangThai" = 'Chờ duyệt',
               "PhuongThucThanhToan" = 'Banking',
               "AnhBill" = $1,
               "LyDoTuChoi" = NULL
           WHERE "MaPhieuDC" = $2`,
          [evidence, maPhieuDC],
        );
      }
    });

    return { message: 'Ghi nhận thanh toán cọc thành công.' };
  }

  async updateDepositBill(maPhieuDC: string, anhBill: string) {
    console.log(
      '[updateDepositBill] maPhieuDC:',
      maPhieuDC,
      'anhBill:',
      anhBill,
    );
    await this.databaseService.query(
      `UPDATE "PhieuDatCoc" SET "AnhBill" = $1 WHERE "MaPhieuDC" = $2`,
      [anhBill, maPhieuDC],
    );
    return { message: 'Cập nhật ảnh minh chứng thành công.' };
  }

  private async setSelectionStatus(
    client: TransactionClient,
    maPhieuDC: string,
    status: string,
  ) {
    await client.query(
      `UPDATE "Phong" SET "TrangThai" = $1 WHERE "MaPhong" IN (
        SELECT "MaPhong" FROM "PDCThuePhong" WHERE "MaPhieuDC" = $2
      )`,
      [status, maPhieuDC],
    );

    await client.query(
      `UPDATE "Giuong" SET "TrangThai" = $1 WHERE ("MaPhong", "STTGiuong") IN (
        SELECT "MaPhong", "STTGiuong" FROM "PDCThueGiuong" WHERE "MaPhieuDC" = $2
      )`,
      [status, maPhieuDC],
    );

    const beds = await client.query(
      `SELECT DISTINCT "MaPhong" AS "ma_phong" FROM "PDCThueGiuong" WHERE "MaPhieuDC" = $1`,
      [maPhieuDC],
    );
    for (const b of beds.rows) {
      const activeBeds = await client.query(
        `SELECT count(*) as count FROM "Giuong" WHERE "MaPhong" = $1 AND "TrangThai" = 'Có người ở'`,
        [b.ma_phong],
      );
      const bookedBeds = await client.query(
        `SELECT count(*) as count FROM "Giuong" WHERE "MaPhong" = $1 AND "TrangThai" = 'Đã đặt'`,
        [b.ma_phong],
      );
      const count =
        Number(activeBeds.rows[0].count) + Number(bookedBeds.rows[0].count);
      const roomStatus =
        count > 0
          ? Number(activeBeds.rows[0].count) > 0
            ? 'Có người ở'
            : 'Đã đặt'
          : 'Trống';
      await client.query(
        `UPDATE "Phong"
         SET "SoGiuongDaThue" = (SELECT count(*) FROM "Giuong" WHERE "MaPhong" = $1 AND "TrangThai" = 'Có người ở'),
             "TrangThai" = $2
         WHERE "MaPhong" = $3`,
        [b.ma_phong, roomStatus, b.ma_phong],
      );
    }
  }

  async approveDepositBanking(maPhieuDC: string, body: any) {
    await this.databaseService.transaction(async (client) => {
      await client.query(
        `UPDATE "PhieuDatCoc"
         SET "TrangThai" = 'Đã đặt cọc', "NgayThanhToan" = CURRENT_TIMESTAMP
         WHERE "MaPhieuDC" = $1`,
        [maPhieuDC],
      );
      const depResult = await client.query(
        `SELECT "MaPhieuDK" FROM "PhieuDatCoc" WHERE "MaPhieuDC" = $1 LIMIT 1`,
        [maPhieuDC],
      );
      const maPhieuDK = depResult.rows[0]?.MaPhieuDK;
      if (maPhieuDK) {
        await client.query(
          `UPDATE "PhieuDangKy" SET "TrangThai" = 'Hoàn tất' WHERE "MaPhieuDK" = $1`,
          [maPhieuDK],
        );
      }
      await this.setSelectionStatus(client, maPhieuDC, 'Đã đặt');
    });
    return { message: 'Duyệt đặt cọc banking thành công.' };
  }

  async rejectDepositBanking(maPhieuDC: string, body: any) {
    const lyDo = body?.lyDo || 'Minh chứng chuyển khoản không hợp lệ';

    await this.databaseService.query(
      `UPDATE "PhieuDatCoc"
       SET "TrangThai" = 'Chờ thanh toán',
           "AnhBill" = NULL,
           "PhuongThucThanhToan" = NULL,
           "LyDoTuChoi" = $1
       WHERE "MaPhieuDC" = $2 AND "TrangThai" = 'Chờ duyệt'`,
      [lyDo, maPhieuDC],
    );

    return { message: `Đã từ chối duyệt cọc ${maPhieuDC}. Lý do: ${lyDo}` };
  }
}
