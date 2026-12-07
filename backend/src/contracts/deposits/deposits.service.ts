import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { SupabaseService } from '../../supabase/supabase.service';

@Injectable()
export class DepositsService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly supabaseService: SupabaseService,
  ) {}

  private parseBedSelection(id: string) {
    const parts = id.split('-');
    return {
      room: parts[0] || '',
      bed: parts[1] || '',
    };
  }

  async getDeposits() {
    await this.cleanupExpiredDeposits();
    const result = await this.databaseService.query(
      `SELECT
        pdc."MaPhieuDC" AS "ma_phieu_dc",
        pdc."SoTienCoc" AS "so_tien_coc",
        pdc."HanThanhToan" AS "han_thanh_toan",
        pdc."NgayThanhToan" AS "ngay_thanh_toan",
        pdc."NgayNhanPhong" AS "ngay_nhan_phong",
        pdc."TrangThai" AS "trang_thai",
        pdc."MaKH" AS "ma_kh",
        pdc."MaNV_Sale" AS "ma_nv_sale",
        pdc."MaNV_KeToan" AS "ma_nv_ke_toan",
        pdc."AnhBill" AS "anh_bill",
        pdc."PhuongThucThanhToan" AS "phuong_thuc_thanh_toan",
        pdc."LyDoTuChoi" AS "ly_do_tu_choi",
        kh."HoTen" AS "hoTen",
        kh."SoDienThoai" AS "soDienThoai",
        kh."CCCD" AS "cccd",
        bch."LyDoHuy" AS "ly_do_huy",
        (SELECT string_agg("MaPhong", ',') FROM "PDCThuePhong" WHERE "MaPhieuDC" = pdc."MaPhieuDC") AS "rooms",
        (SELECT string_agg("MaPhong" || '-' || "STTGiuong", ',') FROM "PDCThueGiuong" WHERE "MaPhieuDC" = pdc."MaPhieuDC") AS "beds"
       FROM "PhieuDatCoc" pdc
       JOIN "KhachHang" kh ON kh."MaKH" = pdc."MaKH"
       LEFT JOIN "BaoCaoHuyLapHopDong" bch ON bch."MaPhieuDC" = pdc."MaPhieuDC"
       ORDER BY pdc."MaPhieuDC" DESC`,
    );
    return result.rows.map((row) => {
      let anh_bill = row.anh_bill;
      console.log('[DEBUG getDeposits] raw anh_bill:', anh_bill);
      if (anh_bill && !anh_bill.startsWith('http')) {
        anh_bill = this.supabaseService.getPublicUrl(
          anh_bill,
          'minh_chung_thanh_toan',
        );
        console.log('[DEBUG getDeposits] resolved anh_bill:', anh_bill);
      }
      return {
        ...row,
        anh_bill,
        rooms: row.rooms
          ? row.rooms
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean)
          : [],
        beds: row.beds
          ? row.beds
              .split(',')
              .map((x) => x.trim())
              .filter(Boolean)
          : [],
      };
    });
  }

  async createDeposit(body: any) {
    if (!body.maPhieuDK) {
      throw new BadRequestException('Mã phiếu đăng ký liên quan là bắt buộc.');
    }

    // Lấy thông tin phiếu đăng ký và khách hàng từ MaPhieuDK
    const regResult = await this.databaseService.query(
      `SELECT "TrangThai" AS "trang_thai", "MaKH" AS "ma_kh"
       FROM "PhieuDangKy"
       WHERE "MaPhieuDK" = $1 LIMIT 1`,
      [body.maPhieuDK],
    );
    const reg = regResult.rows[0];
    if (!reg) {
      throw new NotFoundException('Không tìm thấy phiếu đăng ký tương ứng.');
    }
    if (reg.trang_thai !== 'Đang đặt cọc') {
      throw new BadRequestException(
        `Phiếu đăng ký ${body.maPhieuDK} không ở trạng thái hợp lệ để đặt cọc (Yêu cầu trạng thái: Đang đặt cọc. Trạng thái hiện tại: ${reg.trang_thai})`,
      );
    }

    const khResult = await this.databaseService.query(
      `SELECT "MaKH" AS "ma_kh" FROM "KhachHang" WHERE "MaKH" = $1 LIMIT 1`,
      [reg.ma_kh],
    );
    const kh = khResult.rows[0];
    if (!kh) {
      throw new NotFoundException(
        'Không tìm thấy khách hàng liên kết với phiếu đăng ký này.',
      );
    }

    // Kiểm tra xem khách hàng đã có phiếu đặt cọc đang hoạt động chưa
    const activeDepResult = await this.databaseService.query(
      `SELECT "MaPhieuDC"
       FROM "PhieuDatCoc"
       WHERE "MaKH" = $1
         AND "TrangThai" IN ('Chờ xử lý', 'Chờ thanh toán', 'Chờ duyệt', 'Đã đặt cọc')
       LIMIT 1`,
      [kh.ma_kh],
    );
    if (activeDepResult.rows.length > 0) {
      throw new BadRequestException(
        'Khách hàng này đã có phiếu đặt cọc đang hoạt động trên hệ thống.',
      );
    }

    const maPhieuDC = await this.databaseService.generateNextPaddedId(
      'PDC',
      'PhieuDatCoc',
      'MaPhieuDC',
    );
    let activePdcId: string | number = maPhieuDC;
    await this.databaseService.transaction(async (client) => {
      // 1. Cập nhật thông tin khách hàng nếu có thay đổi từ request body
      if (
        body.hoTen ||
        body.email ||
        body.soDienThoai ||
        body.gioiTinh ||
        body.ngaySinh
      ) {
        await client.query(
          `UPDATE "KhachHang"
           SET "HoTen" = COALESCE($1, "HoTen"),
               "Email" = COALESCE($2, "Email"),
               "SoDienThoai" = COALESCE($3, "SoDienThoai"),
               "GioiTinh" = COALESCE($4, "GioiTinh"),
               "NgaySinh" = COALESCE($5::DATE, "NgaySinh")
           WHERE "MaKH" = $6`,
          [
            body.hoTen || null,
            body.email || null,
            body.soDienThoai || null,
            body.gioiTinh || null,
            body.ngaySinh || null,
            kh.ma_kh,
          ],
        );
      }

      // 2. Kiểm tra tính khả dụng của phòng/giường được đặt cọc
      const type = body.type;
      const selectionIds = body.selectionIds;
      if (selectionIds && Array.isArray(selectionIds)) {
        for (const id of selectionIds) {
          if (type === 'Phong') {
            const roomCheck = await client.query(
              `SELECT "TrangThai", "SoPhong" FROM "Phong" WHERE "MaPhong" = $1 LIMIT 1`,
              [id],
            );
            const rm = roomCheck.rows[0];
            if (!rm) {
              throw new BadRequestException(`Không tìm thấy phòng ${id}`);
            }
            if (rm.TrangThai === 'Bảo trì' || rm.TrangThai === 'Có người ở') {
              throw new BadRequestException(
                `Phòng ${rm.SoPhong} không khả dụng (Trạng thái: ${rm.TrangThai})`,
              );
            }

            const roomDepCheck = await client.query(
              `SELECT pdc."MaPhieuDC"
               FROM "PDCThuePhong" pt
               JOIN "PhieuDatCoc" pdc ON pdc."MaPhieuDC" = pt."MaPhieuDC"
               WHERE pt."MaPhong" = $1 AND pdc."TrangThai" IN ('Chờ xử lý', 'Chờ thanh toán', 'Chờ duyệt', 'Đã đặt cọc')
               LIMIT 1`,
              [id],
            );
            if (roomDepCheck.rows[0]) {
              throw new BadRequestException(
                `Phòng ${rm.SoPhong} đã có khách khác đặt cọc giữ chỗ (Phiếu cọc: ${roomDepCheck.rows[0].MaPhieuDC})`,
              );
            }

            const bedDepCheck = await client.query(
              `SELECT pdc."MaPhieuDC", tg."STTGiuong"
               FROM "PDCThueGiuong" tg
               JOIN "PhieuDatCoc" pdc ON pdc."MaPhieuDC" = tg."MaPhieuDC"
               WHERE tg."MaPhong" = $1 AND pdc."TrangThai" IN ('Chờ xử lý', 'Chờ thanh toán', 'Chờ duyệt', 'Đã đặt cọc')
               LIMIT 1`,
              [id],
            );
            if (bedDepCheck.rows[0]) {
              throw new BadRequestException(
                `Phòng ${rm.SoPhong} có giường G${bedDepCheck.rows[0].STTGiuong} đang có khách đặt cọc (Phiếu cọc: ${bedDepCheck.rows[0].MaPhieuDC})`,
              );
            }

            const bedStatusCheck = await client.query(
              `SELECT "STTGiuong", "TrangThai" FROM "Giuong" WHERE "MaPhong" = $1 AND "TrangThai" IN ('Bảo trì', 'Có người ở', 'Đã đặt') LIMIT 1`,
              [id],
            );
            if (bedStatusCheck.rows[0]) {
              throw new BadRequestException(
                `Phòng ${rm.SoPhong} không khả dụng vì giường G${bedStatusCheck.rows[0].STTGiuong} đang ở trạng thái: ${bedStatusCheck.rows[0].TrangThai}`,
              );
            }
          } else {
            const parts = id.split('-');
            const room = parts[0];
            const bed = parts[1];

            const roomCheck = await client.query(
              `SELECT "SoPhong" FROM "Phong" WHERE "MaPhong" = $1 LIMIT 1`,
              [room],
            );
            const rm = roomCheck.rows[0];

            const bedCheck = await client.query(
              `SELECT "TrangThai" FROM "Giuong" WHERE "MaPhong" = $1 AND "STTGiuong" = $2 LIMIT 1`,
              [room, bed],
            );
            const bd = bedCheck.rows[0];
            if (!bd) {
              throw new BadRequestException(
                `Không tìm thấy giường G${bed} trong phòng ${room}`,
              );
            }
            if (bd.TrangThai === 'Bảo trì' || bd.TrangThai === 'Có người ở') {
              throw new BadRequestException(
                `Giường G${bed} (Phòng ${rm?.SoPhong || room}) không khả dụng (Trạng thái: ${bd.TrangThai})`,
              );
            }

            const bedDepCheck = await client.query(
              `SELECT pdc."MaPhieuDC"
               FROM "PDCThueGiuong" tg
               JOIN "PhieuDatCoc" pdc ON pdc."MaPhieuDC" = tg."MaPhieuDC"
               WHERE tg."MaPhong" = $1 AND tg."STTGiuong" = $2 AND pdc."TrangThai" IN ('Chờ xử lý', 'Chờ thanh toán', 'Chờ duyệt', 'Đã đặt cọc')
               LIMIT 1`,
              [room, bed],
            );
            if (bedDepCheck.rows[0]) {
              throw new BadRequestException(
                `Giường G${bed} (Phòng ${rm?.SoPhong || room}) đã được đặt cọc giữ chỗ (Phiếu cọc: ${bedDepCheck.rows[0].MaPhieuDC})`,
              );
            }

            const roomDepCheck = await client.query(
              `SELECT pdc."MaPhieuDC"
               FROM "PDCThuePhong" pt
               JOIN "PhieuDatCoc" pdc ON pdc."MaPhieuDC" = pt."MaPhieuDC"
               WHERE pt."MaPhong" = $1 AND pdc."TrangThai" IN ('Chờ xử lý', 'Chờ thanh toán', 'Chờ duyệt', 'Đã đặt cọc')
               LIMIT 1`,
              [room],
            );
            if (roomDepCheck.rows[0]) {
              throw new BadRequestException(
                `Phòng ${rm?.SoPhong || room} chứa giường này đã được đặt cọc nguyên căn (Phiếu cọc: ${roomDepCheck.rows[0].MaPhieuDC})`,
              );
            }
          }
        }
      }

      // 3. Khởi tạo phiếu cọc
      const deadline = new Date();
      deadline.setHours(deadline.getHours() + 24);

      const pdcInsertResult = await client.query(
        `INSERT INTO "PhieuDatCoc" (
          "MaPhieuDC", "SoTienCoc", "HanThanhToan", "NgayNhanPhong", "TrangThai", "MaKH", "MaNV_Sale", "MaPhieuDK"
        ) VALUES ($1, 0, $2, $3, 'Chờ xử lý', $4, $5, $6)
        RETURNING "MaPhieuDC" AS id`,
        [
          activePdcId,
          deadline.toISOString(),
          body.ngayNhanPhong || new Date().toISOString().slice(0, 10),
          kh.ma_kh,
          body.maNVSale || 'ND_001',
          body.maPhieuDK,
        ],
      );
      activePdcId = pdcInsertResult.rows[0].id;

      // 4. Lưu liên kết phòng/giường cọc
      if (selectionIds && Array.isArray(selectionIds)) {
        for (const id of selectionIds) {
          if (type === 'Phong') {
            await client.query(
              `INSERT INTO "PDCThuePhong" ("MaPhieuDC", "MaPhong") VALUES ($1, $2)`,
              [activePdcId, id],
            );
            await client.query(
              `UPDATE "Phong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = $1`,
              [id],
            );
          } else {
            const { room, bed } = this.parseBedSelection(id);
            await client.query(
              `INSERT INTO "PDCThueGiuong" ("MaPhieuDC", "MaPhong", "STTGiuong") VALUES ($1, $2, $3)`,
              [activePdcId, room, bed],
            );
            await client.query(
              `UPDATE "Giuong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = $1 AND "STTGiuong" = $2`,
              [room, bed],
            );
          }
        }
      }
    });

    return {
      maPhieuDC: activePdcId.toString(),
      message: 'Lập phiếu đặt cọc thành công.',
    };
  }

  async updateDeposit(maPhieuDC: string, body: any) {
    const depositResult = await this.databaseService.query(
      `SELECT "TrangThai", "MaKH" AS "ma_kh" FROM "PhieuDatCoc" WHERE "MaPhieuDC" = $1 LIMIT 1`,
      [maPhieuDC],
    );
    const deposit = depositResult.rows[0];
    if (!deposit) {
      throw new NotFoundException('Không tìm thấy phiếu đặt cọc.');
    }
    if (
      deposit.TrangThai !== 'Chờ xử lý' &&
      deposit.TrangThai !== 'Chờ thanh toán'
    ) {
      throw new BadRequestException(
        'Chỉ cho phép chỉnh sửa phiếu đặt cọc ở trạng thái Chờ xử lý hoặc Chờ thanh toán.',
      );
    }

    await this.databaseService.transaction(async (client) => {
      // 1. Giải phóng các phòng/giường cũ của phiếu cọc này về trạng thái Trống
      const oldRooms = await client.query(
        `SELECT "MaPhong" AS "ma_phong" FROM "PDCThuePhong" WHERE "MaPhieuDC" = $1`,
        [maPhieuDC],
      );
      for (const r of oldRooms.rows) {
        await client.query(
          `UPDATE "Phong" SET "TrangThai" = 'Trống' WHERE "MaPhong" = $1`,
          [r.ma_phong],
        );
      }

      const oldBeds = await client.query(
        `SELECT "MaPhong" AS "ma_phong", "STTGiuong" AS "stt_giuong" FROM "PDCThueGiuong" WHERE "MaPhieuDC" = $1`,
        [maPhieuDC],
      );
      for (const b of oldBeds.rows) {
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

      // Xóa liên kết cũ trong CSDL
      await client.query(`DELETE FROM "PDCThuePhong" WHERE "MaPhieuDC" = $1`, [
        maPhieuDC,
      ]);
      await client.query(`DELETE FROM "PDCThueGiuong" WHERE "MaPhieuDC" = $1`, [
        maPhieuDC,
      ]);

      // 2. Kiểm tra tính khả dụng của phòng/giường mới
      const type = body.type;
      const selectionIds = body.selectionIds;
      if (selectionIds && Array.isArray(selectionIds)) {
        for (const id of selectionIds) {
          if (type === 'Đặt phòng' || type === 'Thuê nguyên phòng') {
            await client.query(
              `INSERT INTO "PDCThuePhong" ("MaPhieuDC", "MaPhong") VALUES ($1, $2)`,
              [maPhieuDC, id],
            );
            await client.query(
              `UPDATE "Phong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = $1`,
              [id],
            );
          } else {
            const parts = id.split('-');
            const room = parts[0];
            const bed = parts[1];
            await client.query(
              `INSERT INTO "PDCThueGiuong" ("MaPhieuDC", "MaPhong", "STTGiuong") VALUES ($1, $2, $3)`,
              [maPhieuDC, room, bed],
            );
            await client.query(
              `UPDATE "Giuong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = $1 AND "STTGiuong" = $2`,
              [room, bed],
            );
          }
        }
      }

      // 4. Cập nhật ngày nhận phòng dự kiến và reset trạng thái về Chờ xử lý để Kế toán duyệt lại mức tiền
      await client.query(
        `UPDATE "PhieuDatCoc"
         SET "NgayNhanPhong" = $1, "TrangThai" = 'Chờ xử lý', "SoTienCoc" = 0
         WHERE "MaPhieuDC" = $2`,
        [body.ngayNhanPhong || null, maPhieuDC],
      );
    });

    return { maPhieuDC, message: 'Cập nhật thông tin phiếu cọc thành công.' };
  }

  async cancelDeposit(maPhieuDC: string, body?: any) {
    const depositResult = await this.databaseService.query(
      `SELECT "MaKH" AS "ma_kh", "TrangThai" AS "trang_thai", "SoTienCoc" AS "so_tien_coc", "MaNV_Sale" AS "ma_nv_sale" FROM "PhieuDatCoc" WHERE "MaPhieuDC" = $1`,
      [maPhieuDC],
    );
    const deposit = depositResult.rows[0];
    if (!deposit) {
      throw new NotFoundException('Không tìm thấy phiếu đặt cọc');
    }

    if (deposit.trang_thai === 'Hủy đặt cọc' || deposit.trang_thai === 'Hủy') {
      throw new BadRequestException(
        'Phiếu đặt cọc đã bị hủy trước đó do quá hạn.',
      );
    }

    const activeContractCheck = await this.databaseService.query(
      `SELECT "MaHopDong" FROM "HopDongThue" WHERE "MaPhieuDC" = $1 LIMIT 1`,
      [maPhieuDC],
    );
    if (activeContractCheck.rows.length > 0) {
      throw new BadRequestException(
        'Không thể hủy phiếu đặt cọc do đã có hợp đồng liên kết.',
      );
    }

    const isPaid = deposit.trang_thai === 'Đã đặt cọc';
    await this.databaseService.transaction(async (client) => {
      const maPhieuHuy = await this.databaseService.generateNextPaddedId(
        'PCH',
        'BaoCaoHuyLapHopDong',
        'MaPhieuHuy',
        client,
      );
      const depResult = await client.query(
        `SELECT "MaPhieuDK" FROM "PhieuDatCoc" WHERE "MaPhieuDC" = $1 LIMIT 1`,
        [maPhieuDC],
      );
      const maPhieuDK = depResult.rows[0]?.MaPhieuDK;
      if (maPhieuDK) {
        await client.query(
          `UPDATE "PhieuDangKy" SET "TrangThai" = 'Chờ xử lý' WHERE "MaPhieuDK" = $1`,
          [maPhieuDK],
        );
      }

      const soTienHoanLai = isPaid ? Number(deposit.so_tien_coc || 0) * 0.8 : 0;
      await client.query(
        `INSERT INTO "BaoCaoHuyLapHopDong" (
          "MaPhieuHuy", "LyDoHuy", "NgayLap", "SoTienHoanLai", "PhuongThucThanhToan", "MaPhieuDC", "MaNV_Sale", "MaNV_KeToan"
        ) VALUES ($1, $2, CURRENT_DATE, $3, $4, $5, $6, $7)`,
        [
          maPhieuHuy,
          (body && body.lyDoHuy) || 'Hủy cọc chủ động trước khi ký hợp đồng',
          soTienHoanLai,
          isPaid ? 'Banking' : 'Tiền mặt',
          maPhieuDC,
          deposit.ma_nv_sale || 'ND_001',
          'ND_002',
        ],
      );

      await client.query(
        `UPDATE "PhieuDatCoc" SET "TrangThai" = $1 WHERE "MaPhieuDC" = $2`,
        [isPaid ? 'Hoàn cọc' : 'Hủy đặt cọc', maPhieuDC],
      );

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
    });

    return { message: 'Hủy phiếu đặt cọc thành công.' };
  }

  async cleanupExpiredDeposits() {
    await this.databaseService.transaction(async (client) => {
      const lock = await client.query(
        `SELECT pg_try_advisory_xact_lock(987654321) AS acquired`,
      );
      if (!lock.rows[0]?.acquired) {
        return;
      }

      const expired = await client.query(
        `SELECT "MaPhieuDC" AS "ma_phieu_dc", "MaKH" AS "ma_kh", "MaNV_Sale" AS "ma_nv_sale" FROM "PhieuDatCoc"
         WHERE "HanThanhToan" < CURRENT_TIMESTAMP
           AND "TrangThai" IN ('Chờ xử lý', 'Chờ thanh toán')`,
      );

      for (const pdc of expired.rows) {
        const updateResult = await client.query(
          `UPDATE "PhieuDatCoc" SET "TrangThai" = 'Hủy đặt cọc' WHERE "MaPhieuDC" = $1 AND "TrangThai" IN ('Chờ xử lý', 'Chờ thanh toán')`,
          [pdc.ma_phieu_dc],
        );
        if (updateResult.rowCount === 0) {
          continue;
        }

        const maPhieuHuy = await this.databaseService.generateNextPaddedId(
          'PCH',
          'BaoCaoHuyLapHopDong',
          'MaPhieuHuy',
          client,
        );
        const depResult = await client.query(
          `SELECT "MaPhieuDK" FROM "PhieuDatCoc" WHERE "MaPhieuDC" = $1 LIMIT 1`,
          [pdc.ma_phieu_dc],
        );
        const maPhieuDK = depResult.rows[0]?.MaPhieuDK;
        if (maPhieuDK) {
          await client.query(
            `UPDATE "PhieuDangKy" SET "TrangThai" = 'Chờ xử lý' WHERE "MaPhieuDK" = $1`,
            [maPhieuDK],
          );
        }

        await client.query(
          `INSERT INTO "BaoCaoHuyLapHopDong" (
            "MaPhieuHuy", "LyDoHuy", "NgayLap", "SoTienHoanLai", "PhuongThucThanhToan", "MaPhieuDC", "MaNV_Sale", "MaNV_KeToan"
          ) VALUES ($1, $2, CURRENT_DATE, $3, $4, $5, $6, $7)`,
          [
            maPhieuHuy,
            'Quá hạn 24 giờ chưa thanh toán',
            0,
            'Tiền mặt',
            pdc.ma_phieu_dc,
            pdc.ma_nv_sale || 'ND_001',
            'ND_002',
          ],
        );
        const rooms = await client.query(
          `SELECT "MaPhong" AS "ma_phong" FROM "PDCThuePhong" WHERE "MaPhieuDC" = $1`,
          [pdc.ma_phieu_dc],
        );
        for (const r of rooms.rows) {
          await client.query(
            `UPDATE "Phong" SET "TrangThai" = 'Trống' WHERE "MaPhong" = $1`,
            [r.ma_phong],
          );
        }
        const beds = await client.query(
          `SELECT "MaPhong" AS "ma_phong", "STTGiuong" AS "stt_giuong" FROM "PDCThueGiuong" WHERE "MaPhieuDC" = $1`,
          [pdc.ma_phieu_dc],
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
    });
    return { message: 'Dọn dẹp phiếu cọc quá hạn hoàn tất.' };
  }
}
