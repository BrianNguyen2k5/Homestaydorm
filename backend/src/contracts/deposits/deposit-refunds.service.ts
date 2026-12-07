import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import {
  DatabaseService,
  type TransactionClient,
} from '../../database/database.service';

@Injectable()
export class DepositRefundsService {
  constructor(private readonly databaseService: DatabaseService) {}

  private async releaseSelection(client: TransactionClient, maPhieuDC: string) {
    const rooms = await client.query(
      `SELECT "MaPhong" AS "ma_phong" FROM "PDCThuePhong" WHERE "MaPhieuDC" = $1`,
      [maPhieuDC],
    );
    for (const r of rooms.rows) {
      await client.query(
        `UPDATE "Giuong" SET "TrangThai" = 'Trống' WHERE "MaPhong" = $1`,
        [r.ma_phong],
      );
      await client.query(
        `UPDATE "Phong" SET "TrangThai" = 'Trống', "SoGiuongDaThue" = 0 WHERE "MaPhong" = $1`,
        [r.ma_phong],
      );
    }

    const beds = await client.query(
      `SELECT "MaPhong" AS "ma_phong", "STTGiuong" AS "stt_giuong" FROM "PDCThueGiuong" WHERE "MaPhieuDC" = $1`,
      [maPhieuDC],
    );
    for (const b of beds.rows) {
      await client.query(
        `UPDATE "Giuong" SET "TrangThai" = 'Trống' WHERE "MaPhong" = $1 AND "STTGiuong" = $2`,
        [b.ma_phong, b.stt_giuong],
      );
      await client.query(
        `UPDATE "Phong"
         SET "SoGiuongDaThue" = (SELECT count(*) FROM "Giuong" WHERE "MaPhong" = $1 AND "TrangThai" = 'Có người ở'),
             "TrangThai" = CASE WHEN (SELECT count(*) FROM "Giuong" WHERE "MaPhong" = $2 AND "TrangThai" != 'Trống') > 0 THEN 'Có người ở' ELSE 'Trống' END
         WHERE "MaPhong" = $3`,
        [b.ma_phong, b.ma_phong, b.ma_phong],
      );
    }
  }

  async createRefundReport(maPhieuDC: string, body: any) {
    const depositResult = await this.databaseService.query(
      `SELECT "SoTienCoc" AS "so_tien_coc", "MaNV_Sale" AS "ma_nv_sale", "MaKH" AS "ma_kh" FROM "PhieuDatCoc" WHERE "MaPhieuDC" = $1`,
      [maPhieuDC],
    );
    const deposit = depositResult.rows[0];
    if (!deposit) {
      throw new NotFoundException('Không tìm thấy phiếu đặt cọc');
    }

    const activeContractCheck = await this.databaseService.query(
      `SELECT "MaHD" FROM "HopDongThue" WHERE "MaPhieuDC" = $1 AND "TrangThai" != 'Hủy' LIMIT 1`,
      [maPhieuDC],
    );
    if (activeContractCheck.rows.length > 0) {
      throw new BadRequestException(
        'Không thể lập báo cáo hoàn cọc vì tồn tại hợp đồng liên quan chưa được hủy.',
      );
    }

    const soTienHoanLai = Number(deposit.so_tien_coc || 0) * 0.8;

    let maPhieuHuy = '';
    await this.databaseService.transaction(async (client) => {
      maPhieuHuy = await this.databaseService.generateNextPaddedId(
        'PCH',
        'BaoCaoHuyLapHopDong',
        'MaPhieuHuy',
        client,
      );
      await client.query(
        `INSERT INTO "BaoCaoHuyLapHopDong" (
          "MaPhieuHuy", "LyDoHuy", "NgayLap", "SoTienHoanLai", "PhuongThucThanhToan", "MaPhieuDC", "MaNV_Sale", "MaNV_KeToan"
        ) VALUES ($1, $2, CURRENT_DATE, $3, $4, $5, $6, $7)`,
        [
          maPhieuHuy,
          body.lyDoHuy ||
            'Hủy do khách hàng không đáp ứng điều kiện hoặc xin rút cọc',
          soTienHoanLai,
          body.phuongThucThanhToan || 'Banking',
          maPhieuDC,
          deposit.ma_nv_sale || 'ND_001',
          body.maKeToan || 'ND_002',
        ],
      );

      await client.query(
        `UPDATE "PhieuDatCoc" SET "TrangThai" = 'Hoàn cọc' WHERE "MaPhieuDC" = $1`,
        [maPhieuDC],
      );

      await this.releaseSelection(client, maPhieuDC);
    });

    return {
      maPhieuHuy,
      soTienHoanLai,
      message: 'Lập báo cáo hủy và hoàn 80% cọc thành công.',
    };
  }

  async getRefundReports() {
    const result = await this.databaseService.query(
      `SELECT
        bc."MaPhieuHuy" AS "ma_phieu_huy",
        bc."LyDoHuy" AS "ly_do_huy",
        bc."NgayLap" AS "ngay_lap",
        bc."SoTienHoanLai" AS "so_tien_hoan_lai",
        bc."PhuongThucThanhToan" AS "phuong_thuc_thanh_toan",
        bc."MaPhieuDC" AS "ma_phieu_dc",
        bc."MaNV_Sale" AS "ma_nv_sale",
        bc."MaNV_KeToan" AS "ma_nv_ke_toan",
        pdc."SoTienCoc" AS "soTienCoc",
        kh."HoTen" AS "hoTenKhachHang",
        kh."SoDienThoai" AS "sdtKhachHang",
        nd_sale."HoTen" AS "hoTenSale",
        nd_kt."HoTen" AS "hoTenKeToan"
       FROM "BaoCaoHuyLapHopDong" bc
       JOIN "PhieuDatCoc" pdc ON pdc."MaPhieuDC" = bc."MaPhieuDC"
       JOIN "KhachHang" kh ON kh."MaKH" = pdc."MaKH"
       LEFT JOIN "NguoiDung" nd_sale ON nd_sale."MaND" = bc."MaNV_Sale"
       LEFT JOIN "NguoiDung" nd_kt ON nd_kt."MaND" = bc."MaNV_KeToan"
       ORDER BY bc."NgayLap" DESC`,
    );
    return result.rows;
  }
}
