import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { requireText } from './lease-input';

@Injectable()
export class LeaseQueriesService {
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
    const identity = requireText(
      identityValue,
      'CCCD, số điện thoại hoặc mã phiếu đăng ký',
    );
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

    const regIds = registrations.rows.map((r) => r.maPhieuDk);
    let viewedItems: string[] = [];
    if (regIds.length > 0) {
      const viewedResult = await this.databaseService.query<{
        maPhong: string;
        ketQua: string;
      }>(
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
        const chotMatch =
          ketQua.match(/Chốt:\s*([^\n\r|]*)/i) ||
          ketQua.match(/Giường:\s*([^\n\r|]*)/i);
        if (chotMatch) {
          const beds = chotMatch[1]
            .split(',')
            .map((b: any) => String(b).trim().replace('G', ''));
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

  async findOneOrFail(maHopDong: string) {
    const contract = await this.findOne(maHopDong);

    if (!contract) {
      throw new NotFoundException(`Không tìm thấy hợp đồng ${maHopDong}.`);
    }

    return contract;
  }

  async findBaseContractOrFail(maHopDong: string) {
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

  private toIsoDate(value: string | Date) {
    return value instanceof Date ? value.toISOString().slice(0, 10) : value;
  }
}

type ContractStatus =
  | 'Chờ thanh toán kỳ đầu'
  | 'Chờ bàn giao'
  | 'Đang hoạt động'
  | 'Đã thanh lý';

interface CustomerRow {
  maKh: string;
  hoTen: string;
  email: string | null;
  soDienThoai: string | null;
  cccd: string | null;
  trangThai: string;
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
