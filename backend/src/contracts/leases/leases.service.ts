import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { LeaseQueriesService } from './lease-queries.service';
import { asRecord, requireText, optionalText, createId } from './lease-input';
interface CustomerRow {
  maKh: string;
}

@Injectable()
export class LeasesService {
  constructor(
    private readonly databaseService: DatabaseService,
    private readonly leaseQueries: LeaseQueriesService,
  ) {}

  async createContract(body: unknown) {
    const request = asRecord(body);
    const identity = requireText(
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
    const accountantId = optionalText(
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
          optionalText(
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

    return this.leaseQueries.findOneOrFail(contractId);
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

      const maKh = createId('KH');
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

    const maKh = createId('KH');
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

  private requireNumber(value: unknown, field: string) {
    const numberValue = Number(value);

    if (!Number.isFinite(numberValue) || numberValue <= 0) {
      throw new BadRequestException(`${field} không hợp lệ.`);
    }

    return numberValue;
  }

  private optionalString(value: unknown) {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : undefined;
  }

  private normalizeDateInput(value: unknown, field: string) {
    const raw = requireText(value, field);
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
}

interface DepositForContractRow {
  maPhieuDc: string;
}
