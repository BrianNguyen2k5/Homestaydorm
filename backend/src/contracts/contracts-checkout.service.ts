import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { DatabaseService } from '../database/database.service';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class ContractsCheckoutService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly supabaseService: SupabaseService,
  ) {}

  private createId(prefix: string) {
    return `${prefix}${Date.now().toString(36).toUpperCase()}${randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
  }

  // 4. Checkout Requests
  async getCheckoutRequests() {
    const result = await this.databaseService.query(
      `SELECT
        ptp."MaPhieuTP" AS "ma_phieu_tp",
        ptp."NgayDKTra" AS "ngay_dk_tra",
        ptp."NgayTraThucTe" AS "ngay_tra_thuc_te",
        ptp."LyDo" AS "ly_do",
        ptp."TrangThai" AS "trang_thai",
        ptp."MaHopDong" AS "ma_hop_dong",
        ptp."MaNV_QuanLy" AS "ma_nv_quan_ly",
        kh."HoTen" AS "hoTen",
        kh."SoDienThoai" AS "soDienThoai",
        kh."CCCD" AS "cccd",
        hd."MaPhieuDC" AS "maPhieuDc",
        bds."MaDoiSoat" AS "maDoiSoat",
        bds."TrangThai" AS "trangThaiDoiSoat",
        bds."SoTienChenhLech" AS "soTienChenhLech",
        bds."TyLeHoanCoc" AS "ty_le_hoan_coc",
        bds."TienCocDuocNhan" AS "tien_coc_duoc_nhan",
        bds."TienThueNo" AS "tien_thue_no",
        bds."TienDienNo" AS "tien_dien_no",
        bds."TienNuocNo" AS "tien_nuoc_no",
        bds."TongTienDVNo" AS "tong_tien_dv_no",
        bds."ChiPhiHuHong" AS "chi_phi_hu_hong",
        bds."TongTienPhatDoViPham" AS "tong_tien_phat_do_vi_pham",
        bds."PhuongThucThanhToan" AS "phuongThucThanhToan",
        bds."MinhChungTraTien" AS "minhChungTraTien",
        hd."NgayBD" AS "ngayBD",
        hd."NgayKT" AS "ngayKT",
        hd."SoThangThue" AS "soThangThue",
        COALESCE(
          (SELECT STRING_AGG(p."SoPhong", ', ') FROM "PDCThuePhong" tp JOIN "Phong" p ON p."MaPhong" = tp."MaPhong" WHERE tp."MaPhieuDC" = hd."MaPhieuDC"),
          (SELECT STRING_AGG(CONCAT(p."SoPhong", ' - Giường G', tg."STTGiuong"), ', ') FROM "PDCThueGiuong" tg JOIN "Phong" p ON p."MaPhong" = tg."MaPhong" WHERE tg."MaPhieuDC" = hd."MaPhieuDC")
        ) AS "so_phong",
        COALESCE(
          (SELECT STRING_AGG(p."MaPhong", ', ') FROM "PDCThuePhong" tp JOIN "Phong" p ON p."MaPhong" = tp."MaPhong" WHERE tp."MaPhieuDC" = hd."MaPhieuDC"),
          (SELECT STRING_AGG(CONCAT(p."MaPhong", '-', tg."STTGiuong"), ', ') FROM "PDCThueGiuong" tg JOIN "Phong" p ON p."MaPhong" = tg."MaPhong" WHERE tg."MaPhieuDC" = hd."MaPhieuDC")
        ) AS "ma_phong"
       FROM "PhieuTraPhong" ptp
       JOIN "HopDongThue" hd ON hd."MaHopDong" = ptp."MaHopDong"
       JOIN "KhachHang" kh ON kh."MaKH" = hd."MaKH"
       LEFT JOIN "BangDoiSoat" bds ON bds."MaPhieuTP" = ptp."MaPhieuTP"
       ORDER BY ptp."MaPhieuTP" DESC`,
    );

    const rows = result.rows;
    for (const row of rows) {
      const damagesRes = await this.databaseService.query(
        `SELECT 
          cpps."STTKhauTru" AS "stt_khau_tru",
          cpps."STTTaiSan" AS "stt_tai_san",
          cpps."NoiDungHuHong" AS "noi_dung_hu_hong",
          cpps."SoTienKhauTru" AS "so_tien_khau_tru",
          cpps."GhiChu" AS "ghi_chu",
          ts."TenTaiSan" AS "ten_tai_san",
          ts."MaTaiSan" AS "ma_tai_san"
         FROM "ChiPhiPhatSinh" cpps
         JOIN "TaiSan_Phong" tsp ON tsp."STTTaiSan" = cpps."STTTaiSan"
         JOIN "TaiSan" ts ON ts."MaTaiSan" = tsp."MaTaiSan"
         WHERE cpps."MaPhieuTP" = $1
         ORDER BY cpps."STTKhauTru" ASC`,
        [row.ma_phieu_tp],
      );
      row.damages = damagesRes.rows;
      if (row.minhChungTraTien) {
        row.minhChungTraTien = this.supabaseService.getPublicUrl(
          row.minhChungTraTien,
          'minh_chung_thanh_toan',
        );
      }
    }
    return rows;
  }

  async createCheckoutRequest(body: any) {
    const khResult = await this.databaseService.query(
      `SELECT "MaKH" AS "ma_kh" FROM "KhachHang" WHERE "CCCD" = $1 LIMIT 1`,
      [body.cccd],
    );
    const kh = khResult.rows[0];
    if (!kh) {
      throw new NotFoundException('Không tìm thấy khách hàng.');
    }

    const hdResult = await this.databaseService.query(
      `SELECT "MaHopDong" AS "ma_hop_dong", "NgayBD" AS "ngay_bd" FROM "HopDongThue" WHERE "MaKH" = $1 AND "TrangThai" = 'Đang hoạt động' LIMIT 1`,
      [kh.ma_kh],
    );
    const hd = hdResult.rows[0];
    if (!hd) {
      throw new BadRequestException(
        'Khách hàng không có hợp đồng đang hoạt động.',
      );
    }

    const ngayBDStr = hd.ngay_bd ? new Date(hd.ngay_bd).toISOString().slice(0, 10) : '';
    const ngayDkTraStr = body.ngayDkTra ? String(body.ngayDkTra) : '';
    if (ngayBDStr && ngayDkTraStr && ngayDkTraStr <= ngayBDStr) {
      throw new BadRequestException(
        `Ngày trả phòng dự kiến phải sau ngày bắt đầu dọn vào ở của hợp đồng (${ngayBDStr}).`,
      );
    }

    const maxResult = await this.databaseService.query(
      `SELECT "MaPhieuTP" AS id FROM "PhieuTraPhong" WHERE "MaPhieuTP" ~ '^PTP_[0-9]+$' ORDER BY "MaPhieuTP" DESC LIMIT 1`
    );
    let nextNum = 1;
    if (maxResult.rows.length > 0) {
      const maxId = maxResult.rows[0].id;
      const numPart = maxId.substring(4);
      const parsed = parseInt(numPart, 10);
      if (!isNaN(parsed)) {
        nextNum = parsed + 1;
      }
    }
    const maPhieuTP = `PTP_${String(nextNum).padStart(3, '0')}`;
    const insertResult = await this.databaseService.query(
      `INSERT INTO "PhieuTraPhong" ("MaPhieuTP", "NgayDKTra", "NgayTraThucTe", "LyDo", "TrangThai", "MaHopDong")
       VALUES ($1, $2, null, $3, 'Chờ ghi nhận tình trạng tài sản', $4)
       RETURNING "MaPhieuTP" AS id`,
      [
        maPhieuTP,
        body.ngayDkTra || new Date().toISOString().slice(0, 10),
        body.lyDo || '',
        hd.ma_hop_dong,
      ],
    );
    return { maPhieuTP, message: 'Lập phiếu trả phòng thành công.' };
  }

  async cancelCheckoutRequest(maPhieuTP: string) {
    await this.databaseService.transaction(async (client) => {
      const ptpResult = await client.query(
        `SELECT "MaHopDong" AS "ma_hop_dong", "TrangThai" AS "trang_thai" FROM "PhieuTraPhong" WHERE "MaPhieuTP" = $1 LIMIT 1`,
        [maPhieuTP],
      );
      const ptp = ptpResult.rows[0];
      if (!ptp) {
        throw new NotFoundException('Không tìm thấy phiếu trả phòng.');
      }
      if (ptp.trang_thai !== 'Chờ ghi nhận tình trạng tài sản') {
        throw new BadRequestException('Chỉ có thể hủy yêu cầu trả phòng khi ở trạng thái Chờ ghi nhận tình trạng tài sản.');
      }

      await client.query(
        `UPDATE "PhieuTraPhong" SET "TrangThai" = 'Hủy' WHERE "MaPhieuTP" = $1`,
        [maPhieuTP],
      );

      await client.query(
        `UPDATE "HopDongThue" SET "TrangThai" = 'Đang hoạt động' WHERE "MaHopDong" = $1`,
        [ptp.ma_hop_dong],
      );
    });

    return { message: 'Đã hủy yêu cầu trả phòng thành công.' };
  }

  async recordCheckoutAssets(maPhieuTP: string, body: any) {
    await this.databaseService.transaction(async (client) => {
      await client.query(
        `DELETE FROM "ChiPhiPhatSinh" WHERE "MaPhieuTP" = $1`,
        [maPhieuTP],
      );

      const damages = body.damages;
      if (damages && Array.isArray(damages)) {
        let idx = 1;
        for (const d of damages) {
          await client.query(
            `INSERT INTO "ChiPhiPhatSinh" ("MaPhieuTP", "STTKhauTru", "STTTaiSan", "NoiDungHuHong", "SoTienKhauTru", "GhiChu")
             VALUES ($1, $2, $3, $4, $5, $6)`,
            [
              maPhieuTP,
              idx++,
              d.sttTaiSan || null,
              d.content || '',
              Number(d.cost || 0),
              d.note || '',
            ],
          );
        }
      }

      await client.query(
        `UPDATE "PhieuTraPhong"
         SET "TrangThai" = 'Đã ghi nhận tình trạng tài sản', "MaNV_QuanLy" = $1
         WHERE "MaPhieuTP" = $2`,
        [body.managerId || 'ND_003', maPhieuTP],
      );
    });

    return { message: 'Ghi nhận tình trạng tài sản trả phòng thành công.' };
  }

  async createCheckoutDiscrepancy(maPhieuTP: string, body: any) {
    const infoResult = await this.databaseService.query(
      `SELECT hd."TienThuePhongGiuong" AS "tien_thue_phong_giuong", pdc."SoTienCoc" AS "so_tien_coc", hd."SoThangThue" AS "so_thang_thue", hd."MaHopDong" AS "ma_hop_dong"
       FROM "PhieuTraPhong" ptp
       JOIN "HopDongThue" hd ON hd."MaHopDong" = ptp."MaHopDong"
       JOIN "PhieuDatCoc" pdc ON pdc."MaPhieuDC" = hd."MaPhieuDC"
       WHERE ptp."MaPhieuTP" = $1`,
      [maPhieuTP],
    );
    const info = infoResult.rows[0];
    if (!info) {
      throw new NotFoundException(
        'Không tìm thấy thông tin hợp đồng liên quan.',
      );
    }

    const rate = Number(body.refundRate || 100);
    const cocGoc = Number(info.so_tien_coc || 0);
    const refundCoc = (cocGoc * rate) / 100;

    let finalAmount = 0;
    let damageCost = 0;
    let maDoiSoat: string | number;

    await this.databaseService.transaction(async (client) => {
      // 1. Update any edited damage costs in ChiPhiPhatSinh
      if (body.damages && Array.isArray(body.damages)) {
        for (const d of body.damages) {
          await client.query(
            `UPDATE "ChiPhiPhatSinh" 
             SET "SoTienKhauTru" = $1 
             WHERE "MaPhieuTP" = $2 AND "STTKhauTru" = $3`,
            [
              Number(d.so_tien_khau_tru || d.so_tien_khau_trung || 0),
              maPhieuTP,
              Number(d.stt_khau_tru),
            ],
          );
        }
      }

      // 2. Compute updated sum of damages
      const damagesSum = await client.query(
        `SELECT SUM("SoTienKhauTru") AS total FROM "ChiPhiPhatSinh" WHERE "MaPhieuTP" = $1`,
        [maPhieuTP],
      );
      damageCost = Number(damagesSum.rows[0].total || 0);

      const rentDebt = Number(body.rentDebt || 0);
      const electricityDebt = Number(body.electricityDebt || 0);
      const waterDebt = Number(body.waterDebt || 0);
      const otherDebt = Number(body.otherDebt || 0);
      const penaltyDebt = Number(body.penaltyDebt || 0);

      const totalDebt =
        rentDebt +
        electricityDebt +
        waterDebt +
        otherDebt +
        damageCost +
        penaltyDebt;
      finalAmount = refundCoc - totalDebt;

      await client.query(`DELETE FROM "BangDoiSoat" WHERE "MaPhieuTP" = $1`, [
        maPhieuTP,
      ]);
      const maxResult = await client.query(
        `SELECT "MaDoiSoat" AS id FROM "BangDoiSoat" WHERE "MaDoiSoat" ~ '^BDS_[0-9]+$' ORDER BY "MaDoiSoat" DESC LIMIT 1`
      );
      let nextNum = 1;
      if (maxResult.rows.length > 0) {
        const maxId = maxResult.rows[0].id;
        const numPart = maxId.substring(4);
        const parsed = parseInt(numPart, 10);
        if (!isNaN(parsed)) {
          nextNum = parsed + 1;
        }
      }
      const newMaDoiSoat = `BDS_${String(nextNum).padStart(3, '0')}`;
      const insertResult = await client.query(
        `INSERT INTO "BangDoiSoat" (
          "MaDoiSoat", "MaPhieuTP", "NgayLap", "MaKeToan", "SoThangThue",
          "TyLeHoanCoc", "TienCocDuocNhan", "TienThueNo", "TienDienNo",
          "TienNuocNo", "TongTienDVNo", "ChiPhiHuHong", "TongTienPhatDoViPham",
          "TongTienTraThem", "SoTienChenhLech", "TrangThai"
        ) VALUES ($1, $2, CURRENT_DATE, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 0, $13, 'Chờ xác nhận')
        RETURNING "MaDoiSoat" AS id`,
        [
          newMaDoiSoat,
          maPhieuTP,
          body.maKeToan || 'ND_002',
          Number(info.so_thang_thue || 6),
          rate,
          refundCoc,
          rentDebt,
          electricityDebt,
          waterDebt,
          otherDebt,
          damageCost,
          penaltyDebt,
          finalAmount,
        ],
      );
      maDoiSoat = insertResult.rows[0].id;

      await client.query(
        `UPDATE "PhieuTraPhong" SET "TrangThai" = 'Chờ xác nhận bảng đối soát' WHERE "MaPhieuTP" = $1`,
        [maPhieuTP],
      );
    });

    return { maDoiSoat, finalAmount, message: 'Tạo bảng đối soát thành công.' };
  }

  async confirmCheckoutDiscrepancy(maPhieuTP: string) {
    await this.databaseService.query(
      `UPDATE "PhieuTraPhong" SET "TrangThai" = 'Khách hàng xác nhận' WHERE "MaPhieuTP" = $1`,
      [maPhieuTP],
    );
    await this.databaseService.query(
      `UPDATE "BangDoiSoat" SET "TrangThai" = 'Đã xác nhận' WHERE "MaPhieuTP" = $1`,
      [maPhieuTP],
    );
    return { message: 'Xác nhận đối soát thành công.' };
  }

  async payCheckoutSettlement(maPhieuTP: string, body: any) {
    await this.databaseService.transaction(async (client) => {
      await client.query(
        `UPDATE "PhieuTraPhong" SET "TrangThai" = 'Đã thanh toán', "NgayTraThucTe" = CURRENT_DATE WHERE "MaPhieuTP" = $1`,
        [maPhieuTP],
      );
      await client.query(
        `UPDATE "BangDoiSoat"
         SET "TrangThai" = 'Đã thanh toán', "MinhChungTraTien" = $1, "PhuongThucThanhToan" = $2
         WHERE "MaPhieuTP" = $3`,
        [
          body.evidence || 'Giao dịch tài chính hoàn tất',
          body.method || 'Banking',
          maPhieuTP,
        ],
      );
    });
    return { message: 'Thanh toán đối soát trả phòng thành công.' };
  }

  async closeCheckoutRequest(maPhieuTP: string, body?: any) {
    const keys = Number(body?.soChiaKhoaThuHoi ?? 1);
    const cards = Number(body?.soTheThuHoi ?? 1);
    await this.databaseService.transaction(async (client) => {
      const maxResult = await client.query(
        `SELECT "MaBienBanTP" AS id FROM "BienBanTraPhong" WHERE "MaBienBanTP" ~ '^BBTP_[0-9]+$' ORDER BY "MaBienBanTP" DESC LIMIT 1`
      );
      let nextNum = 1;
      if (maxResult.rows.length > 0) {
        const maxId = maxResult.rows[0].id;
        const numPart = maxId.substring(5);
        const parsed = parseInt(numPart, 10);
        if (!isNaN(parsed)) {
          nextNum = parsed + 1;
        }
      }
      const maBienBanTP = `BBTP_${String(nextNum).padStart(3, '0')}`;
      const insertResult2 = await client.query(
        `INSERT INTO "BienBanTraPhong" ("MaBienBanTP", "NgayTra", "SoChiaKhoaThuHoi", "SoTheThuHoi", "MaPhieuTP")
         VALUES ($1, CURRENT_DATE, $2, $3, $4)
         RETURNING "MaBienBanTP" AS id`,
        [maBienBanTP, keys, cards, maPhieuTP],
      );

      const ptpResult = await client.query(
        `SELECT "MaHopDong" AS "ma_hop_dong" FROM "PhieuTraPhong" WHERE "MaPhieuTP" = $1 LIMIT 1`,
        [maPhieuTP],
      );
      const ptp = ptpResult.rows[0];
      if (!ptp) {
        throw new NotFoundException('Không tìm thấy phiếu trả phòng.');
      }

      await client.query(
        `UPDATE "HopDongThue" SET "TrangThai" = 'Đã thanh lý' WHERE "MaHopDong" = $1`,
        [ptp.ma_hop_dong],
      );

      await client.query(
        `UPDATE "PhieuTraPhong" SET "TrangThai" = 'Đã hoàn thành' WHERE "MaPhieuTP" = $1`,
        [maPhieuTP],
      );

      await client.query(
        `UPDATE "PhieuDatCoc"
         SET "TrangThai" = 'Hoàn cọc'
         WHERE "MaPhieuDC" = (SELECT "MaPhieuDC" FROM "HopDongThue" WHERE "MaHopDong" = $1)`,
        [ptp.ma_hop_dong],
      );

      await this.releaseSeizedResourcesOfContract(client, ptp.ma_hop_dong);
    });

    return { message: 'Ký biên bản trả phòng và thu hồi phòng thành công.' };
  }

  private async releaseSeizedResourcesOfContract(
    client: any,
    maHopDong: string,
  ) {
    const contract = await client.query(
      `SELECT "MaPhieuDC" AS "ma_phieu_dc" FROM "HopDongThue" WHERE "MaHopDong" = $1`,
      [maHopDong],
    );
    const pdcId = contract.rows[0]?.ma_phieu_dc;
    if (!pdcId) return;

    await client.query(
      `UPDATE "Phong" SET "TrangThai" = 'Trống' WHERE "MaPhong" IN (
        SELECT "MaPhong" FROM "PDCThuePhong" WHERE "MaPhieuDC" = $1
      )`,
      [pdcId],
    );

    const beds = await client.query(
      `SELECT "MaPhong" AS "ma_phong", "STTGiuong" AS "stt_giuong" FROM "PDCThueGiuong" WHERE "MaPhieuDC" = $1`,
      [pdcId],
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

  // 5. Monthly billing & Room/Bed maintenance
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
