import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { DatabaseService } from '../database/database.service';

type ContractStatus =
  | 'Chờ thanh toán kỳ đầu'
  | 'Chờ bàn giao'
  | 'Đang hoạt động'
  | 'Đã thanh lý';

@Injectable()
export class ContractsService {
  constructor(private readonly databaseService: DatabaseService) {}

  async findAll() {
    const rows = await this.findContractRows();

    return {
      workflow: [
        'Lập hợp đồng',
        'Thanh toán kỳ đầu',
        'Bàn giao phòng',
        'Đang hoạt động',
      ],
      rules: [
        'Hợp đồng mới tạo ở trạng thái Chờ thanh toán kỳ đầu.',
        'Phiếu thu kỳ đầu không nhập chỉ số điện nước.',
        'Chỉ sau khi thanh toán kỳ đầu, hợp đồng mới chuyển sang Chờ bàn giao.',
        'Chỉ sau biên bản bàn giao hoàn thành, hợp đồng mới chuyển sang Đang hoạt động.',
      ],
      data: rows.map((row) => this.toContract(row)),
    };
  }

  async findOne(maHopDong: string) {
    const rows = await this.findContractRows(maHopDong);
    const row = rows[0];

    return row ? this.toContract(row) : null;
  }

  async lookupCustomer(identityValue: string) {
    const identity = this.requireText(identityValue, 'CCCD, số điện thoại hoặc mã phiếu đăng ký');
    const customerResult = await this.databaseService.query<CustomerRow>(
      `
        SELECT
          "MaKH" AS "maKh",
          "HoTen" AS "hoTen",
          "Email" AS "email",
          "SoDienThoai" AS "soDienThoai",
          "CCCD" AS "cccd",
          "GioiTinh" AS "gioiTinh",
          "NgaySinh" AS "ngaySinh",
          "TrangThai" AS "trangThai"
        FROM "KhachHang"
        WHERE "CCCD" = $1 
           OR "SoDienThoai" = $1 
           OR "MaKH" = (SELECT "MaKH" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1 LIMIT 1)
        LIMIT 1
      `,
      [identity],
    );
    const customer = customerResult.rows[0];

    if (!customer) {
      throw new NotFoundException('Không tìm thấy khách hàng theo CCCD/SĐT.');
    }

    const [registrations, deposits, contracts, schedules] = await Promise.all([
      this.databaseService.query(
        `
          SELECT
            "MaPhieuDK" AS "maPhieuDk",
            "NgayLap" AS "ngayLap",
            "HinhThucDatPhong" AS "hinhThucDatPhong",
            "SoLuong" AS "soLuong",
            "MucGia" AS "mucGia",
            "NgayDuKienVaoO" AS "ngayDuKienVaoO",
            "ThoiGianThue" AS "thoiGianThue",
            "TrangThai" AS "trangThai"
          FROM "PhieuDangKy"
          WHERE "MaKH" = $1
          ORDER BY "NgayLap" DESC
        `,
        [customer.maKh],
      ),
      this.databaseService.query(
        `
          SELECT
            pdc."MaPhieuDC" AS "maPhieuDc",
            pdc."SoTienCoc" AS "soTienCoc",
            pdc."HanThanhToan" AS "hanThanhToan",
            pdc."NgayThanhToan" AS "ngayThanhToan",
            pdc."NgayNhanPhong" AS "ngayNhanPhong",
            pdc."TrangThai" AS "trangThai",
            pdc."MaPhieuDK" AS "maPhieuDk",
            COALESCE(
              (
                SELECT STRING_AGG(CONCAT(ptp."MaPhong", ' - Nguyên phòng'), ', ')
                FROM "PDCThuePhong" ptp
                WHERE ptp."MaPhieuDC" = pdc."MaPhieuDC"
              ),
              (
                SELECT STRING_AGG(CONCAT(ptg."MaPhong", ' - Giường G', ptg."STTGiuong"), ', ')
                FROM "PDCThueGiuong" ptg
                WHERE ptg."MaPhieuDC" = pdc."MaPhieuDC"
              )
            ) AS "phongGiuong",
            COALESCE(p."GiaThueNguyenPhong", g."GiaThueGiuong") AS "tienThue"
          FROM "PhieuDatCoc" pdc
          LEFT JOIN "PDCThuePhong" ptp ON ptp."MaPhieuDC" = pdc."MaPhieuDC"
          LEFT JOIN "Phong" p ON p."MaPhong" = ptp."MaPhong"
          LEFT JOIN "PDCThueGiuong" ptg ON ptg."MaPhieuDC" = pdc."MaPhieuDC"
          LEFT JOIN "Giuong" g ON g."MaPhong" = ptg."MaPhong" AND g."STTGiuong" = ptg."STTGiuong"
          WHERE pdc."MaKH" = $1
            AND pdc."TrangThai" = 'Đã đặt cọc'
            AND NOT EXISTS (
              SELECT 1
              FROM "HopDongThue" hd
              WHERE hd."MaPhieuDC" = pdc."MaPhieuDC"
                AND hd."TrangThai" != 'Hủy'
            )
          ORDER BY pdc."NgayNhanPhong" DESC NULLS LAST
        `,
        [customer.maKh],
      ),
      this.databaseService.query(
        `
          SELECT
            "MaHopDong" AS "maHopDong",
            "MaPhieuDC" AS "maPhieuDc",
            "NgayBD" AS "ngayBd",
            "NgayKT" AS "ngayKt",
            "TienThuePhongGiuong" AS "tienThuePhongGiuong",
            "TrangThai" AS "trangThai"
          FROM "HopDongThue"
          WHERE "MaKH" = $1
          ORDER BY "NgayBD" DESC
        `,
        [customer.maKh],
      ),
      this.databaseService.query(
        `
          SELECT
            lxp."MaLich" AS "maLich",
            lxp."NgayHen" AS "ngayHen",
            lxp."TrangThai" AS "trangThai",
            lxp."MaPhieuDK" AS "maPhieuDk"
          FROM "LichXemPhong" lxp
          JOIN "PhieuDangKy" pdk ON pdk."MaPhieuDK" = lxp."MaPhieuDK"
          WHERE pdk."MaKH" = $1
            AND lxp."TrangThai" = 'Thành công'
          ORDER BY lxp."NgayHen" DESC
        `,
        [customer.maKh],
      ),
    ]);

    const regIds = registrations.rows.map(r => r.maPhieuDk);
    let viewedItems: string[] = [];
    if (regIds.length > 0) {
      const viewedResult = await this.databaseService.query<{ maPhong: string; ketQua: string }>(
        `
          SELECT 
            px."MaPhong" AS "maPhong", 
            px."KetQua" AS "ketQua"
          FROM "DanhSachPhongHenXem" px
          JOIN "LichXemPhong" lxp ON lxp."MaLich" = px."MaLich"
          WHERE lxp."MaPhieuDK" = ANY($1)
            AND (px."KetQua" LIKE 'Thành công%' OR px."KetQua" LIKE '%Chốt%' OR px."KetQua" LIKE '%đồng ý thuê%' OR px."KetQua" LIKE '%ưng ý%' OR px."KetQua" LIKE '%muốn cọc%')
        `,
        [regIds],
      );
      
      for (const row of viewedResult.rows) {
        const maPhong = row.maPhong;
        const ketQua = row.ketQua || '';
        const chotMatch = ketQua.match(/Chốt:\s*([^\n\r|]*)/i) || ketQua.match(/Giường:\s*([^\n\r|]*)/i);
        if (chotMatch) {
          const beds = chotMatch[1].split(',').map((b: any) => String(b).trim().replace('G', ''));
          for (const bed of beds) {
            if (bed) {
              viewedItems.push(`${maPhong}-${bed}`);
            }
          }
        } else {
          viewedItems.push(maPhong);
        }
      }
    }

    return {
      customer,
      registrations: registrations.rows,
      deposits: deposits.rows,
      contracts: contracts.rows,
      viewedItems,
      schedules: schedules.rows,
    };
  }

  async createContract(body: unknown) {
    const request = this.asRecord(body);
    const identity = this.requireText(
      request.identity ?? request.cccd ?? request.phone,
      'CCCD hoặc số điện thoại',
    );
    const rent = this.requireNumber(
      request.rent ?? request.monthlyRent,
      'Tiền thuê phòng/giường',
    );
    const startDate = this.normalizeDateInput(
      request.startDate,
      'Ngày bắt đầu thuê',
    );
    const endDate = this.normalizeDateInput(
      request.endDate,
      'Ngày kết thúc thuê',
    );

    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    const todayStr = `${yyyy}-${mm}-${dd}`;
    if (startDate <= todayStr) {
      throw new BadRequestException(
        'Ngày bắt đầu thuê phải lớn hơn ngày hiện tại.',
      );
    }

    if (new Date(endDate).getTime() <= new Date(startDate).getTime()) {
      throw new BadRequestException(
        'Ngày kết thúc phải sau ngày bắt đầu thuê.',
      );
    }
    const accountantId = this.optionalText(
      request.accountantId || request.responsibleStaffId,
      'ND_002',
    );
    const tenantCount = Number(request.tenantCount ?? 1);
    const additionalTenants = this.parseTenantMembers(request.members);
    const contractId = await this.databaseService.generateNextPaddedId(
      'HD',
      'HopDongThue',
      'MaHopDong',
    );

    await this.databaseService.transaction(async (client) => {
      const customerResult = await client.query<{ maKh: string }>(
        `
          SELECT "MaKH" AS "maKh"
          FROM "KhachHang"
          WHERE "CCCD" = $1 
             OR "SoDienThoai" = $1
             OR "MaKH" = (SELECT "MaKH" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1 LIMIT 1)
          LIMIT 1
        `,
        [identity],
      );
      const customer = customerResult.rows[0];

      if (!customer) {
        throw new NotFoundException(
          'Không tìm thấy khách hàng để lập hợp đồng.',
        );
      }

      const depositResult = await client.query<DepositForContractRow>(
        `
          SELECT pdc."MaPhieuDC" AS "maPhieuDc"
          FROM "PhieuDatCoc" pdc
          WHERE pdc."MaKH" = $1
            AND pdc."TrangThai" = 'Đã đặt cọc'
            AND NOT EXISTS (
              SELECT 1
              FROM "HopDongThue" hd
              WHERE hd."MaPhieuDC" = pdc."MaPhieuDC"
                AND hd."TrangThai" != 'Hủy'
            )
          ORDER BY pdc."NgayNhanPhong" DESC NULLS LAST
          LIMIT 1
        `,
        [customer.maKh],
      );
      const deposit = depositResult.rows[0];

      if (!deposit) {
        throw new BadRequestException(
          'Khách chưa có phiếu đặt cọc thành công hoặc phiếu cọc đã lập hợp đồng.',
        );
      }

      const insertResult = await client.query(
        `
          INSERT INTO "HopDongThue" (
            "MaHopDong",
            "TienThuePhongGiuong",
            "SoLuongNguoi",
            "NgayBD",
            "NgayKT",
            "QuyDinh",
            "SoThangThue",
            "TrangThai",
            "MaKH",
            "MaNV_KeToan",
            "MaPhieuDC"
          )
          VALUES (
            $1, $2, $3, $4, $5, $6, $7,
            'Chờ thanh toán kỳ đầu', $8, $9, $10
          )
          RETURNING "MaHopDong" AS id
        `,
        [
          contractId,
          rent,
          tenantCount,
          startDate,
          endDate,
          this.optionalText(
            request.rules,
            'Tuân thủ nội quy Homestay Dorm và thanh toán đúng hạn.',
          ),
          this.monthDiff(startDate, endDate),
          customer.maKh,
          accountantId,
          deposit.maPhieuDc,
        ],
      );
      await client.query(
        `
          INSERT INTO "DanhSachNguoiThue" ("MaHopDong", "MaKH")
          VALUES ($1, $2)
          ON CONFLICT DO NOTHING
        `,
        [contractId, customer.maKh],
      );

      for (const tenantToken of additionalTenants) {
        const tenantMaKh = await this.resolveTenantCustomer(
          client,
          tenantToken,
        );
        await client.query(
          `
            INSERT INTO "DanhSachNguoiThue" ("MaHopDong", "MaKH")
            VALUES ($1, $2)
            ON CONFLICT DO NOTHING
          `,
          [contractId, tenantMaKh],
        );
      }
    });

    return this.findOneOrFail(contractId);
  }

  async createInitialReceipt(maHopDong: string, body: unknown) {
    const request = this.asRecord(body);
    const confirmPayment = request.confirmPayment === true;
    const contract = await this.findBaseContractOrFail(maHopDong);
    const total = Number(request.total ?? Number(contract.rent) + 450000);
    const accountantId = this.optionalText(request.accountantId, 'ND_002');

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

    return this.findOneOrFail(maHopDong);
  }

  async confirmReceipt(maHopDong: string, sttKyThu: string, body: unknown) {
    const request = this.asRecord(body);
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
        if (contractCheck.rows.length === 0 || contractCheck.rows[0].TrangThai !== 'Chờ thanh toán kỳ đầu') {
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

    return this.findOneOrFail(maHopDong);
  }

  async completeHandover(maHopDong: string, body: unknown) {
    const request = this.asRecord(body);
    const contract = await this.findBaseContractOrFail(maHopDong);

    if (contract.status !== 'Chờ bàn giao') {
      throw new BadRequestException(
        'Chỉ hợp đồng ở trạng thái Chờ bàn giao mới được phép thực hiện bàn giao.',
      );
    }

    const handoverDateStr = request.handoverDate ? String(request.handoverDate) : new Date().toISOString().slice(0, 10);
    const todayStr = new Date().toISOString().slice(0, 10);
    if (handoverDateStr < todayStr) {
      throw new BadRequestException('Ngày bàn giao không được trước ngày hiện tại.');
    }
    const contractStartDateStr = contract.startDate ? new Date(contract.startDate).toISOString().slice(0, 10) : '';
    if (contractStartDateStr && handoverDateStr > contractStartDateStr) {
      throw new BadRequestException(
        `Ngày bàn giao không được sau ngày bắt đầu dọn vào ở của hợp đồng (${contractStartDateStr}).`,
      );
    }

    const maBienBan = this.createId('BBG');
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

    return this.findOneOrFail(maHopDong);
  }

  async updateHandover(maHopDong: string, body: unknown) {
    const request = this.asRecord(body);
    await this.findBaseContractOrFail(maHopDong);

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

    return this.findOneOrFail(maHopDong);
  }

  // Receipts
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
    const contract = await this.findBaseContractOrFail(maHopDong);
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

  private async findContractRows(maHopDong?: string) {
    const result = await this.databaseService.query<ContractRow>(
      `
        SELECT
          hd."MaHopDong" AS "maHopDong",
          kh."HoTen" AS "khachHang",
          kh."CCCD" AS "cccd",
          kh."SoDienThoai" AS "phone",
          hd."SoLuongNguoi" AS "soLuongNguoi",
          COALESCE(
            (
              SELECT STRING_AGG(CONCAT(ptp."MaPhong", ' - Nguyên phòng'), ', ')
              FROM "PDCThuePhong" ptp
              WHERE ptp."MaPhieuDC" = hd."MaPhieuDC"
            ),
            (
              SELECT STRING_AGG(CONCAT(ptg."MaPhong", ' - Giường G', ptg."STTGiuong"), ', ')
              FROM "PDCThueGiuong" ptg
              WHERE ptg."MaPhieuDC" = hd."MaPhieuDC"
            ),
            'Chưa gán phòng/giường'
          ) AS "phongGiuong",
          ARRAY(
            SELECT kh2."HoTen"
            FROM "DanhSachNguoiThue" dsnt
            JOIN "KhachHang" kh2 ON kh2."MaKH" = dsnt."MaKH"
            WHERE dsnt."MaHopDong" = hd."MaHopDong"
              AND dsnt."MaKH" <> hd."MaKH"
            ORDER BY kh2."HoTen"
          ) AS "members",
          hd."TienThuePhongGiuong" AS "tienThuePhongGiuong",
          hd."NgayBD" AS "ngayBD",
          hd."NgayKT" AS "ngayKT",
          hd."SoThangThue" AS "soThangThue",
          hd."TrangThai" AS "trangThai",
          nd."HoTen" AS "owner",
          pt."LoaiPhieuThu" AS "loaiPhieuThu",
          pt."TrangThai" AS "trangThaiPhieuThu",
          pt."TongTienCanDong" AS "tongTienKyDau",
          pt."ChiSoDien" AS "chiSoDien",
          pt."ChiSoNuoc" AS "chiSoNuoc",
          bbg."MaBienBan" AS "maBienBan",
          bbg."HienTrangKhiVuc" AS "hienTrangKhiVuc",
          bbg."MaNVLap" AS "maNVLap",
          bbg."NgayBanGiao" AS "ngayBanGiao",
          bbg."TinhTrangTaiSan" AS "tinhTrangTaiSan",
          bbg."SoChiaKhoaBanGiao" AS "soChiaKhoaBanGiao",
          bbg."SoTheBanGiao" AS "soTheBanGiao",
          bbg."GhiChu" AS "ghiChuBanGiao",
          bbg."TrangThai" AS "trangThaiBanGiao"
        FROM "HopDongThue" hd
        JOIN "KhachHang" kh ON kh."MaKH" = hd."MaKH"
        LEFT JOIN "NguoiDung" nd ON nd."MaND" = hd."MaNV_KeToan"
        LEFT JOIN "PhieuThu" pt
          ON pt."MaHopDong" = hd."MaHopDong"
          AND pt."STTKyThu" = 1
        LEFT JOIN "BienBanBanGiao" bbg
          ON bbg."MaHopDong" = hd."MaHopDong"
        WHERE ($1::TEXT IS NULL OR hd."MaHopDong"::TEXT = $1)
        ORDER BY hd."MaHopDong" DESC
      `,
      [maHopDong ?? null],
    );

    return result.rows;
  }

  private async findOneOrFail(maHopDong: string) {
    const contract = await this.findOne(maHopDong);

    if (!contract) {
      throw new NotFoundException(`Không tìm thấy hợp đồng ${maHopDong}.`);
    }

    return contract;
  }

  private async findBaseContractOrFail(maHopDong: string) {
    const result = await this.databaseService.query<BaseContractRow>(
      `
        SELECT
          "MaHopDong" AS "id",
          "TienThuePhongGiuong" AS "rent",
          "NgayBD" AS "startDate",
          "TrangThai" AS "status"
        FROM "HopDongThue"
        WHERE "MaHopDong" = $1
        LIMIT 1
      `,
      [maHopDong],
    );
    const contract = result.rows[0];

    if (!contract) {
      throw new NotFoundException(`Không tìm thấy hợp đồng ${maHopDong}.`);
    }

    return contract;
  }

  private toContract(row: ContractRow) {
    return {
      maHopDong: row.maHopDong,
      khachHang: row.khachHang,
      cccd: row.cccd,
      soDienThoai: row.phone,
      phongGiuong: row.phongGiuong,
      soLuongNguoi: Number(
        row.soLuongNguoi ?? Math.max((row.members?.length ?? 0) + 1, 1),
      ),
      members: row.members ?? [],
      danhSachNguoiThue: row.members ?? [],
      tienThuePhongGiuong: Number(row.tienThuePhongGiuong),
      tongTienKyDau: Number(row.tongTienKyDau ?? 0),
      ngayBD: this.toIsoDate(row.ngayBD),
      ngayKT: this.toIsoDate(row.ngayKT),
      soThangThue: Number(row.soThangThue),
      trangThai: row.trangThai,
      nguoiPhuTrach: row.owner,
      phieuThuKyDau: row.loaiPhieuThu
        ? {
            loaiPhieuThu: row.loaiPhieuThu,
            trangThai: row.trangThaiPhieuThu,
            nhapDienNuoc: Boolean(row.chiSoDien || row.chiSoNuoc),
          }
        : null,
      bienBanBanGiao: row.trangThaiBanGiao
        ? {
            maBienBan: row.maBienBan,
            hienTrangKhiVuc: row.hienTrangKhiVuc,
            maNVLap: row.maNVLap,
            ngayBanGiao: this.toIsoDate(row.ngayBanGiao),
            tinhTrangTaiSan: row.tinhTrangTaiSan,
            soChiaKhoaBanGiao: Number(row.soChiaKhoaBanGiao ?? 0),
            soTheBanGiao: Number(row.soTheBanGiao ?? 0),
            ghiChu: row.ghiChuBanGiao,
            trangThai: row.trangThaiBanGiao,
          }
        : null,
    };
  }

  private asRecord(body: unknown): Record<string, unknown> {
    if (!body || typeof body !== 'object') {
      return {};
    }

    return body as Record<string, unknown>;
  }

  private parseTenantMembers(value: unknown): Array<
    | string
    | {
        fullName?: string;
        cccd?: string;
        phone?: string;
        email?: string;
        gender?: string;
        dob?: string;
      }
  > {
    if (Array.isArray(value)) {
      return value
        .map((item) => {
          if (typeof item === 'string') {
            return item.trim();
          }

          if (item && typeof item === 'object') {
            const record = item as Record<string, unknown>;
            return {
              fullName: this.optionalString(
                record.fullName ?? record.hoTen ?? record.name,
              ),
              cccd: this.optionalString(record.cccd),
              phone: this.optionalString(record.phone ?? record.soDienThoai),
              email: this.optionalString(record.email),
              gender: this.optionalString(
                record.gender ?? record.gioiTinh ?? record.gioi_tinh,
              ),
              dob: this.optionalString(
                record.dob ?? record.ngaySinh ?? record.ngay_sinh,
              ),
            };
          }

          return '';
        })
        .filter((item) =>
          typeof item === 'string'
            ? item.length > 0
            : Boolean(
                item.fullName ||
                item.cccd ||
                item.phone ||
                item.email ||
                item.gender ||
                item.dob,
              ),
        );
    }

    if (typeof value === 'string') {
      return value
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item.length > 0);
    }

    return [];
  }

  private async resolveTenantCustomer(
    client: {
      query<T = any>(
        text: string,
        params?: unknown[],
      ): Promise<{ rows: T[]; rowCount: number }>;
    },
    tenantToken:
      | string
      | {
          fullName?: string;
          cccd?: string;
          phone?: string;
          email?: string;
          gender?: string;
          dob?: string;
        },
  ) {
    if (typeof tenantToken === 'string') {
      const normalized = tenantToken.trim();
      const identityLike = /^\d{9,12}$/.test(normalized);

      if (identityLike) {
        const foundResult = await client.query<{ maKh: string }>(
          `
            SELECT "MaKH" AS "maKh"
            FROM "KhachHang"
            WHERE "CCCD" = $1 OR "SoDienThoai" = $1
            LIMIT 1
          `,
          [normalized],
        );
        const found = foundResult.rows[0];

        if (!found) {
          throw new BadRequestException(
            `Không tìm thấy thành viên theo CCCD/SĐT: ${normalized}.`,
          );
        }

        return found.maKh;
      }

      const existingResult = await client.query<{ maKh: string }>(
        `
          SELECT "MaKH" AS "maKh"
          FROM "KhachHang"
          WHERE "HoTen" = $1
          LIMIT 1
        `,
        [normalized],
      );
      const existing = existingResult.rows[0];
      if (existing) {
        return existing.maKh;
      }

      const maKh = this.createId('KH');
      await client.query(
        `
          INSERT INTO "KhachHang" ("MaKH", "HoTen", "TrangThai")
          VALUES ($1, $2, 'Hoạt động')
        `,
        [maKh, normalized],
      );

      return maKh;
    }

    const normalized = {
      fullName: this.optionalString(tenantToken.fullName),
      cccd: this.optionalString(tenantToken.cccd),
      phone: this.optionalString(tenantToken.phone),
      email: this.optionalString(tenantToken.email),
      gender: this.optionalString(tenantToken.gender),
      dob: this.optionalString(tenantToken.dob),
    };
    const identity = normalized.cccd || normalized.phone || normalized.fullName;

    if (!identity) {
      throw new BadRequestException(
        'Thông tin thành viên đi kèm không hợp lệ.',
      );
    }

    if (normalized.cccd || normalized.phone) {
      const foundResult = await client.query<{ maKh: string }>(
        `
          SELECT "MaKH" AS "maKh"
          FROM "KhachHang"
          WHERE "CCCD" = $1 OR "SoDienThoai" = $2
          LIMIT 1
        `,
        [normalized.cccd || null, normalized.phone || null],
      );
      const found = foundResult.rows[0];
      if (found) {
        return found.maKh;
      }
    }

    const existingResult = await client.query<{ maKh: string }>(
      `
        SELECT "MaKH" AS "maKh"
        FROM "KhachHang"
        WHERE "HoTen" = $1
        LIMIT 1
      `,
      [normalized.fullName || identity],
    );
    const existing = existingResult.rows[0];
    if (existing) {
      return existing.maKh;
    }

    const maKh = this.createId('KH');
    await client.query(
      `
        INSERT INTO "KhachHang" ("MaKH", "HoTen", "Email", "SoDienThoai", "CCCD", "GioiTinh", "NgaySinh", "TrangThai")
        VALUES ($1, $2, $3, $4, $5, $6, $7, 'Hoạt động')
      `,
      [
        maKh,
        normalized.fullName || identity,
        normalized.email || null,
        normalized.phone || null,
        normalized.cccd || null,
        normalized.gender || null,
        normalized.dob || null,
      ],
    );

    return maKh;
  }

  private requireText(value: unknown, field: string) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new BadRequestException(`${field} là bắt buộc.`);
    }

    return value.trim();
  }

  private requireNumber(value: unknown, field: string) {
    const numberValue = Number(value);

    if (!Number.isFinite(numberValue) || numberValue <= 0) {
      throw new BadRequestException(`${field} không hợp lệ.`);
    }

    return numberValue;
  }

  private optionalText(value: unknown, fallback: string) {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : fallback;
  }

  private optionalString(value: unknown) {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : undefined;
  }

  private normalizeDateInput(value: unknown, field: string) {
    const raw = this.requireText(value, field);
    const normalized = this.parseDateString(raw);

    if (!normalized) {
      throw new BadRequestException(
        `${field} không hợp lệ. Dùng YYYY-MM-DD hoặc DD/MM/YYYY.`,
      );
    }

    return normalized;
  }

  private parseDateString(value: string) {
    const trimmed = value.trim();
    const isoMatch = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
    if (isoMatch) {
      return this.buildIsoDate(
        Number(isoMatch[1]),
        Number(isoMatch[2]),
        Number(isoMatch[3]),
      );
    }

    const dmyMatch = trimmed.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
    if (dmyMatch) {
      return this.buildIsoDate(
        Number(dmyMatch[3]),
        Number(dmyMatch[2]),
        Number(dmyMatch[1]),
      );
    }

    const parsed = new Date(trimmed);
    if (Number.isNaN(parsed.getTime())) {
      return null;
    }

    return this.buildIsoDate(
      parsed.getFullYear(),
      parsed.getMonth() + 1,
      parsed.getDate(),
    );
  }

  private buildIsoDate(year: number, month: number, day: number) {
    if (
      !Number.isInteger(year) ||
      !Number.isInteger(month) ||
      !Number.isInteger(day) ||
      month < 1 ||
      month > 12 ||
      day < 1 ||
      day > 31
    ) {
      return null;
    }

    const date = new Date(Date.UTC(year, month - 1, day));
    if (
      date.getUTCFullYear() !== year ||
      date.getUTCMonth() !== month - 1 ||
      date.getUTCDate() !== day
    ) {
      return null;
    }

    return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }

  private monthDiff(startDateValue: string, endDateValue: string) {
    const startDate = new Date(startDateValue);
    const endDate = new Date(endDateValue);
    const diff =
      (endDate.getFullYear() - startDate.getFullYear()) * 12 +
      endDate.getMonth() -
      startDate.getMonth();

    return Math.max(diff, 1);
  }

  private createId(prefix: string) {
    return `${prefix}${Date.now().toString(36).toUpperCase()}${randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
  }

  private toIsoDate(value: string | Date) {
    return value instanceof Date ? value.toISOString().slice(0, 10) : value;
  }
}

interface CustomerRow {
  maKh: string;
  hoTen: string;
  email: string | null;
  soDienThoai: string | null;
  cccd: string | null;
  trangThai: string;
}

interface DepositForContractRow {
  maPhieuDc: string;
}

interface BaseContractRow {
  id: string;
  rent: string;
  startDate: string | Date;
  status: ContractStatus;
}

interface ContractRow {
  maHopDong: string;
  khachHang: string;
  cccd: string;
  phone: string | null;
  phongGiuong: string;
  members: string[];
  soLuongNguoi: number | null;
  tienThuePhongGiuong: string;
  tongTienKyDau: string | null;
  ngayBD: string | Date;
  ngayKT: string | Date;
  soThangThue: number;
  trangThai: ContractStatus;
  owner: string | null;
  loaiPhieuThu: string | null;
  trangThaiPhieuThu: string | null;
  chiSoDien: string | null;
  chiSoNuoc: string | null;
  maBienBan: string | null;
  hienTrangKhiVuc: string | null;
  maNVLap: string | null;
  ngayBanGiao: string | Date | null;
  tinhTrangTaiSan: string | null;
  soChiaKhoaBanGiao: number | null;
  soTheBanGiao: number | null;
  ghiChuBanGiao: string | null;
  trangThaiBanGiao: string | null;
}
