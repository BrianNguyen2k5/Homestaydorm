import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { randomBytes } from 'crypto';
import { DatabaseService } from '../database/database.service';
import { SupabaseService } from '../supabase/supabase.service';

@Injectable()
export class ContractsSaleService {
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

  // 1. Registrations
  async getRegistrations() {
    const result = await this.databaseService.query(
      `SELECT
        pdk."MaPhieuDK" AS "ma_phieu_dk",
        pdk."NgayLap" AS "ngay_lap",
        pdk."HinhThucDatPhong" AS "hinh_thuc_dat_phong",
        pdk."SoLuong" AS "so_luong",
        pdk."MucGia" AS "muc_gia",
        pdk."GioiTinh" AS "gioi_tinh",
        pdk."KhuVucMongMuon" AS "khu_vuc_mong_muon",
        pdk."ThoiGianThue" AS "thoi_gian_thue",
        pdk."TieuChiKhac" AS "tieu_chi_khac",
        pdk."NgayDuKienVaoO" AS "ngay_du_kien_vao_o",
        pdk."TrangThai" AS "trang_thai",
        pdk."MaKH" AS "ma_kh",
        kh."HoTen" AS "hoTen",
        kh."SoDienThoai" AS "soDienThoai",
        kh."CCCD" AS "cccd",
        kh."Email" AS "email",
        kh."NgaySinh" AS "ngay_sinh"
       FROM "PhieuDangKy" pdk
       JOIN "KhachHang" kh ON kh."MaKH" = pdk."MaKH"
       ORDER BY pdk."MaPhieuDK" DESC`,
    );
    return result.rows;
  }

  async createRegistration(body: any) {
    if (!body.hoTen || typeof body.hoTen !== 'string' || body.hoTen.trim() === '') {
      throw new BadRequestException('Họ tên khách hàng là bắt buộc.');
    }
    if (!body.soDienThoai || typeof body.soDienThoai !== 'string' || body.soDienThoai.trim() === '') {
      throw new BadRequestException('Số điện thoại là bắt buộc.');
    }
    if (!body.cccd || typeof body.cccd !== 'string' || body.cccd.trim() === '') {
      throw new BadRequestException('CCCD là bắt buộc.');
    }
    if (!body.ngayDuKienVaoO || typeof body.ngayDuKienVaoO !== 'string' || body.ngayDuKienVaoO.trim() === '') {
      throw new BadRequestException('Ngày dự kiến vào ở là bắt buộc.');
    }

    // Kiểm tra xem khách hàng có phiếu đăng ký chưa hoàn tất (Chờ xử lý, Đang đặt cọc) hoặc hợp đồng còn đang ở (Chờ thanh toán kỳ đầu, Chờ bàn giao, Đang hoạt động) không
    const existingActiveOccupancy = await this.databaseService.query(
      `SELECT kh."MaKH"
       FROM "KhachHang" kh
       LEFT JOIN "PhieuDangKy" pdk ON pdk."MaKH" = kh."MaKH" AND pdk."TrangThai" IN ('Chờ xử lý', 'Đang đặt cọc')
       LEFT JOIN "HopDongThue" hd ON hd."MaKH" = kh."MaKH" AND hd."TrangThai" NOT IN ('Đã thanh lý', 'Hủy')
       WHERE (kh."CCCD" = $1 OR kh."SoDienThoai" = $2)
         AND (pdk."MaPhieuDK" IS NOT NULL OR hd."MaHopDong" IS NOT NULL)
       LIMIT 1`,
      [body.cccd, body.soDienThoai],
    );
    if (existingActiveOccupancy.rows.length > 0) {
      throw new BadRequestException('Số điện thoại hoặc CCCD này đã tồn tại trong hợp đồng hoặc phiếu đăng ký chưa hoàn tất.');
    }

    const khach = await this.getOrCreateCustomer({
      hoTen: body.hoTen,
      email: body.email,
      soDienThoai: body.soDienThoai,
      cccd: body.cccd,
      gioiTinh: body.gioiTinh,
      ngaySinh: body.ngaySinh,
    });

    const maPhieuDK = await this.databaseService.generateNextPaddedId(
      'PDK',
      'PhieuDangKy',
      'MaPhieuDK',
    );

    let hinhThuc = 'Đặt giường';
    if (
      body.hinhThucDatPhong === 'Thuê nguyên phòng' ||
      body.hinhThucDatPhong === 'Đặt phòng'
    ) {
      hinhThuc = 'Đặt phòng';
    }

    await this.databaseService.query(
      `INSERT INTO "PhieuDangKy" (
        "MaPhieuDK", "NgayLap", "HinhThucDatPhong", "SoLuong", "MucGia",
        "GioiTinh", "KhuVucMongMuon", "ThoiGianThue", "TieuChiKhac",
        "NgayDuKienVaoO", "TrangThai", "MaKH"
      ) VALUES ($1, CURRENT_DATE, $2, $3, $4, $5, $6, $7, $8, $9, 'Chờ xử lý', $10)`,
      [
        maPhieuDK,
        hinhThuc,
        Number(body.soLuong || 1),
        Number(body.mucGia || 0),
        body.gioiTinh || 'Nam',
        body.khuVucMongMuon || '',
        Number(body.thoiGianThue || 6),
        body.tieuChiKhac || '',
        body.ngayDuKienVaoO || null,
        khach.ma_kh,
      ],
    );
    return { maPhieuDK, message: 'Lập phiếu đăng ký thành công.' };
  }

  async updateRegistrationStatus(maPhieuDK: string, body: any) {
    const existing = await this.databaseService.query(
      `SELECT "TrangThai" AS "trang_thai" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1`,
      [maPhieuDK],
    );
    if (existing.rows.length === 0) {
      throw new NotFoundException('Không tìm thấy phiếu đăng ký.');
    }
    if (existing.rows[0].trang_thai !== 'Chờ xử lý') {
      throw new BadRequestException('Chỉ được thao tác với phiếu đăng ký có trạng thái Chờ xử lý.');
    }

    const status = body.status;
    await this.databaseService.query(
      `UPDATE "PhieuDangKy" SET "TrangThai" = $1 WHERE "MaPhieuDK" = $2`,
      [status, maPhieuDK],
    );
    return { message: 'Cập nhật trạng thái phiếu đăng ký thành công.' };
  }

  async updateRegistration(maPhieuDK: string, body: any) {
    if (!body.soDienThoai || typeof body.soDienThoai !== 'string' || body.soDienThoai.trim() === '') {
      throw new BadRequestException('Số điện thoại là bắt buộc.');
    }
    const cleanPhone = body.soDienThoai.replace(/\D/g, '');
    if (cleanPhone.length !== 10) {
      throw new BadRequestException('Số điện thoại phải có đúng 10 chữ số.');
    }

    if (!body.ngayDuKienVaoO || typeof body.ngayDuKienVaoO !== 'string' || body.ngayDuKienVaoO.trim() === '') {
      throw new BadRequestException('Ngày dự kiến vào ở là bắt buộc.');
    }

    const existing = await this.databaseService.query(
      `SELECT "NgayLap" AS "ngay_lap", "MaKH" AS "ma_kh", "TrangThai" AS "trang_thai" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1`,
      [maPhieuDK],
    );
    if (existing.rows.length === 0) {
      throw new NotFoundException('Không tìm thấy phiếu đăng ký.');
    }

    const phieu = existing.rows[0];
    if (phieu.trang_thai !== 'Chờ xử lý') {
      throw new BadRequestException('Chỉ được cập nhật phiếu đăng ký có trạng thái Chờ xử lý.');
    }

    const ngayLap = new Date(phieu.ngay_lap);
    ngayLap.setHours(0, 0, 0, 0);

    const ngayDuKien = new Date(body.ngayDuKienVaoO);
    ngayDuKien.setHours(0, 0, 0, 0);

    if (ngayDuKien.getTime() < ngayLap.getTime()) {
      throw new BadRequestException('Ngày dự kiến vào không được nhỏ hơn ngày lập phiếu.');
    }

    const maKH = phieu.ma_kh;
    const otherCustomer = await this.databaseService.query(
      `SELECT "MaKH" FROM "KhachHang" WHERE "SoDienThoai" = $1 AND "MaKH" <> $2`,
      [cleanPhone, maKH],
    );
    if (otherCustomer.rows.length > 0) {
      throw new BadRequestException('Số điện thoại này đã được sử dụng bởi khách hàng khác.');
    }

    await this.databaseService.query(
      `UPDATE "KhachHang"
       SET "SoDienThoai" = $1,
           "Email" = $2,
           "NgaySinh" = $3
       WHERE "MaKH" = $4`,
      [
        cleanPhone,
        body.email || null,
        body.ngaySinh ? new Date(body.ngaySinh) : null,
        maKH,
      ],
    );

    let hinhThuc = 'Đặt giường';
    if (
      body.hinhThucDatPhong === 'Thuê nguyên phòng' ||
      body.hinhThucDatPhong === 'Đặt phòng'
    ) {
      hinhThuc = 'Đặt phòng';
    }

    let trangThai = phieu.trang_thai;
    if (body.trangThai === 'Hủy') {
      trangThai = 'Hủy';
    }

    await this.databaseService.query(
      `UPDATE "PhieuDangKy"
       SET "HinhThucDatPhong" = $1,
           "KhuVucMongMuon" = $2,
           "MucGia" = $3,
           "ThoiGianThue" = $4,
           "TieuChiKhac" = $5,
           "NgayDuKienVaoO" = $6,
           "TrangThai" = $7,
           "SoLuong" = $8
       WHERE "MaPhieuDK" = $9`,
      [
        hinhThuc,
        body.khuVucMongMuon || '',
        Number(body.mucGia || 0),
        Number(body.thoiGianThue || 6),
        body.tieuChiKhac || '',
        body.ngayDuKienVaoO,
        trangThai,
        Number(body.soLuong || 1),
        maPhieuDK,
      ],
    );

    return { message: 'Cập nhật phiếu đăng ký thành công.' };
  }

  private async getOrCreateCustomer(data: any) {
    const existing = await this.databaseService.query(
      `SELECT
        "MaKH" AS "ma_kh",
        "HoTen" AS "ho_ten",
        "Email" AS "email",
        "SoDienThoai" AS "so_dien_thoai",
        "CCCD" AS "cccd",
        "GioiTinh" AS "gioi_tinh",
        "NgaySinh" AS "ngay_sinh",
        "TrangThai" AS "trang_thai"
       FROM "KhachHang"
       WHERE "CCCD" = $1 OR "SoDienThoai" = $2
       LIMIT 1`,
      [data.cccd, data.soDienThoai],
    );
    if (existing.rows[0]) {
      return existing.rows[0];
    }
    const maKH = await this.databaseService.generateNextPaddedId(
      'KH',
      'KhachHang',
      'MaKH',
    );
    await this.databaseService.query(
      `INSERT INTO "KhachHang" ("MaKH", "HoTen", "Email", "SoDienThoai", "CCCD", "GioiTinh", "NgaySinh", "TrangThai")
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'Hoạt động')`,
      [
        maKH,
        data.hoTen,
        data.email || null,
        data.soDienThoai,
        data.cccd,
        data.gioiTinh || null,
        data.ngaySinh || null,
      ],
    );
    return {
      ma_kh: maKH,
      ho_ten: data.hoTen,
      so_dien_thoai: data.soDienThoai,
      cccd: data.cccd,
    };
  }

  // 2. Schedules
  async getSchedules() {
    const result = await this.databaseService.query(
      `SELECT
        lxp."MaLich" AS "ma_lich",
        lxp."NgayHen" AS "ngay_hen",
        lxp."TrangThai" AS "trang_thai",
        lxp."MaPhieuDK" AS "ma_phieu_dk",
        pdk."MaKH" AS "ma_kh",
        lxp."MaNV_Sale" AS "ma_nv_sale",
        kh."HoTen" AS "hoTen",
        kh."SoDienThoai" AS "soDienThoai",
        kh."CCCD" AS "cccd"
       FROM "LichXemPhong" lxp
       JOIN "PhieuDangKy" pdk ON pdk."MaPhieuDK" = lxp."MaPhieuDK"
       JOIN "KhachHang" kh ON kh."MaKH" = pdk."MaKH"
       ORDER BY lxp."MaLich" DESC`,
    );

    const list = [];
    for (const row of result.rows) {
      const roomsResult = await this.databaseService.query(
        `SELECT px."MaPhong" AS "ma_phong", px."KetQua" AS "ket_qua", p."SoPhong" AS "so_phong"
         FROM "DanhSachPhongHenXem" px
         JOIN "Phong" p ON p."MaPhong" = px."MaPhong"
         WHERE px."MaLich" = $1`,
        [row.ma_lich],
      );

      const displayRooms = roomsResult.rows.map((r) => {
        const bedMatch = (r.ket_qua || '').match(/Giường:\s*([^\n\r|]*)/i);
        if (bedMatch) {
          return `${r.so_phong} (Giường: ${bedMatch[1].trim()})`;
        }
        return r.so_phong;
      });

      const displayChotRooms = roomsResult.rows
        .map((r) => {
          const kq = r.ket_qua || '';
          const isChot = kq.includes('Chốt') ||
                         kq.includes('đồng ý thuê') ||
                         kq.includes('ưng ý') ||
                         kq.includes('muốn cọc') ||
                         kq.includes('Thành công');
          if (!isChot) return null;

          const chotMatch = kq.match(/Chốt:\s*([^\n\r|]*)/i) || kq.match(/Giường:\s*([^\n\r|]*)/i);
          if (chotMatch) {
            return `${r.so_phong} (Giường: ${chotMatch[1].trim()})`;
          }
          return r.so_phong;
        })
        .filter(Boolean);

      const rawRooms = roomsResult.rows.map((r) => {
        const match = (r.ket_qua || '').match(/Giường:\s*([^\n\r|]*)/i);
        const beds = match
          ? match[1].split(',').map((x) => x.trim().replace(/^G/i, ''))
          : [];
        return {
          ma_phong: r.ma_phong,
          so_phong: r.so_phong,
          ket_qua: r.ket_qua,
          beds: beds,
        };
      });

      list.push({
        ...row,
        rooms: displayRooms,
        chotRooms: displayChotRooms,
        rawRooms: rawRooms,
      });
    }
    return list;
  }

  async createSchedule(body: any) {
    try {
      const regResult = await this.databaseService.query(
        `SELECT "MaKH" AS "ma_kh" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1 LIMIT 1`,
        [body.maPhieuDk],
      );
      const reg = regResult.rows[0];
      if (!reg) {
        throw new NotFoundException('Không tìm thấy phiếu đăng ký.');
      }

      const maLich = await this.databaseService.generateNextPaddedId(
        'LXP',
        'LichXemPhong',
        'MaLich',
      );
      const insertResult2 = await this.databaseService.query(
        `INSERT INTO "LichXemPhong" ("MaLich", "NgayHen", "TrangThai", "MaPhieuDK", "MaNV_Sale")
         VALUES ($1, $2, 'Chờ xem', $3, $4)
         RETURNING "MaLich" AS id`,
        [maLich, body.ngayHen, body.maPhieuDk, body.maNVSale || 'ND_001'],
      );
      const id = insertResult2.rows[0].id;

      if (body.roomIds && Array.isArray(body.roomIds)) {
        for (const roomId of body.roomIds) {
          const selectedItems = body.selectedItems || [];
          const bedsForThisRoom = selectedItems
            .filter((k: string) => k.startsWith(`${roomId}-`))
            .map((k: string) => `G${k.split('-')[1]}`);

          let ketQua = 'Chưa xem';
          if (bedsForThisRoom.length > 0) {
            ketQua = `Chưa xem | Giường: ${bedsForThisRoom.join(', ')}`;
          }

          await this.databaseService.query(
            `INSERT INTO "DanhSachPhongHenXem" ("MaPhong", "MaLich", "KetQua") VALUES ($1, $2, $3)`,
            [roomId, maLich, ketQua],
          );
        }
      }
      return { maLich, message: 'Lập lịch xem phòng thành công.' };
    } catch (error: any) {
      require('fs').writeFileSync(
        require('path').resolve(__dirname, '../../error.log'),
        `Error in createSchedule:\n${error?.stack || error}\nBody:\n${JSON.stringify(body, null, 2)}\n`,
        'utf8',
      );
      throw error;
    }
  }

  async updateScheduleStatus(maLich: string, body: any) {
    const status = body.status;
    const lxpResult = await this.databaseService.query(
      `SELECT "MaPhieuDK" AS "ma_phieu_dk", "MaLich" AS "ma_lich" FROM "LichXemPhong" WHERE "MaLich" = $1 LIMIT 1`,
      [maLich],
    );
    const lxp = lxpResult.rows[0];
    if (!lxp) {
      throw new NotFoundException('Không tìm thấy lịch xem phòng.');
    }

    await this.databaseService.transaction(async (client) => {
      await client.query(
        `UPDATE "LichXemPhong" SET "TrangThai" = $1 WHERE "MaLich" = $2`,
        [status, maLich],
      );

      const regResult = await client.query(
        `SELECT "MaPhieuDK" AS "ma_phieu_dk" FROM "PhieuDangKy" WHERE "MaPhieuDK" = $1 AND "TrangThai" = 'Chờ xử lý' LIMIT 1`,
        [lxp.ma_phieu_dk],
      );
      const reg = regResult.rows[0];

      if (status === 'Thành công') {
        if (reg) {
          await client.query(
            `UPDATE "PhieuDangKy" SET "TrangThai" = 'Đang đặt cọc' WHERE "MaPhieuDK" = $1`,
            [reg.ma_phieu_dk],
          );
        }

        const selectionIds = body.selectionIds || [];
        const type = body.type;
        const resultText = body.resultText || 'Thành công';

        // 1. Lấy tất cả danh sách phòng đang hẹn xem của lịch này
        const scheduledRoomsResult = await client.query(
          `SELECT "MaPhong", "KetQua" FROM "DanhSachPhongHenXem" WHERE "MaLich" = $1`,
          [maLich]
        );

        // 2. Phân loại selectionIds theo Room ID
        const selectedRoomToBeds: { [key: string]: string[] } = {};
        for (const id of selectionIds) {
          if (id.includes('-')) {
            const [room, bed] = id.split('-');
            if (!selectedRoomToBeds[room]) {
              selectedRoomToBeds[room] = [];
            }
            selectedRoomToBeds[room].push(`G${bed}`);
          } else {
            if (!selectedRoomToBeds[id]) {
              selectedRoomToBeds[id] = [];
            }
          }
        }

        // 3. Cập nhật kết quả cho từng phòng hẹn xem cũ, không xóa đi
        for (const row of scheduledRoomsResult.rows) {
          const roomId = row.MaPhong;
          
          if (roomId in selectedRoomToBeds) {
            const beds = selectedRoomToBeds[roomId];
            const oldBedMatch = (row.KetQua || '').match(/Giường:\s*([^\n\r|]*)/i);
            const oldBedsPart = oldBedMatch ? ` | Giường: ${oldBedMatch[1].trim()}` : '';
            
            let newKetQua = 'Thành công';
            if (beds.length > 0) {
              newKetQua = `Thành công | Giường: ${beds.join(', ')}`;
            }

            await client.query(
              `UPDATE "DanhSachPhongHenXem" SET "KetQua" = $1 WHERE "MaLich" = $2 AND "MaPhong" = $3`,
              [newKetQua, maLich, roomId]
            );

            if (type === 'Đặt phòng' || type === 'Thuê nguyên phòng') {
              const statusCheck = await client.query(
                `SELECT "TrangThai" AS "trang_thai", "SoPhong" AS "so_phong" FROM "Phong" WHERE "MaPhong" = $1 FOR UPDATE`,
                [roomId],
              );
              const r = statusCheck.rows[0];
              if (!r || r.trang_thai !== 'Trống') {
                throw new BadRequestException(
                  `Phòng ${r?.so_phong || roomId} không ở trạng thái Trống để chốt xem phòng thành công (Trạng thái hiện tại: ${r?.trang_thai || 'Không tìm thấy'}).`,
                );
              }
              await client.query(
                `UPDATE "Phong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = $1`,
                [roomId],
              );
            } else {
              for (const bed of beds) {
                const bedNum = parseInt(bed.replace('G', ''), 10);
                const statusCheck = await client.query(
                  `SELECT g."TrangThai" AS "trang_thai", p."SoPhong" AS "so_phong"
                   FROM "Giuong" g 
                   JOIN "Phong" p ON p."MaPhong" = g."MaPhong"
                   WHERE g."MaPhong" = $1 AND g."STTGiuong" = $2 FOR UPDATE`,
                  [roomId, bedNum],
                );
                const b = statusCheck.rows[0];
                if (!b || b.trang_thai !== 'Trống') {
                  throw new BadRequestException(
                    `Giường G${bedNum} trong phòng ${b?.so_phong || roomId} không ở trạng thái Trống để chốt xem phòng thành công (Trạng thái hiện tại: ${b?.trang_thai || 'Không tìm thấy'}).`,
                  );
                }
                await client.query(
                  `UPDATE "Giuong" SET "TrangThai" = 'Đang xử lý' WHERE "MaPhong" = $1 AND "STTGiuong" = $2`,
                  [roomId, bedNum],
                );
              }
            }
          } else {
            const oldBedMatch = (row.KetQua || '').match(/Giường:\s*([^\n\r|]*)/i);
            const oldBedsPart = oldBedMatch ? ` | Giường: ${oldBedMatch[1].trim()}` : '';
            const newKetQua = `Đã xem${oldBedsPart} | Khách không thuê`;
            
            await client.query(
              `UPDATE "DanhSachPhongHenXem" SET "KetQua" = $1 WHERE "MaLich" = $2 AND "MaPhong" = $3`,
              [newKetQua, maLich, roomId]
            );
          }
        }
      } else {
        const resultText = body.resultText || (status === 'Hủy' ? 'Không đến xem' : 'Đã xem nhưng chưa quyết định');
        const scheduledRoomsResult = await client.query(
          `SELECT "MaPhong", "KetQua" FROM "DanhSachPhongHenXem" WHERE "MaLich" = $1`,
          [maLich]
        );

        for (const row of scheduledRoomsResult.rows) {
          const roomId = row.MaPhong;
          const oldBedMatch = (row.KetQua || '').match(/Giường:\s*([^\n\r|]*)/i);
          const oldBedsPart = oldBedMatch ? ` | Giường: ${oldBedMatch[1].trim()}` : '';
          const newKetQua = `${status === 'Hủy' ? 'Hủy' : 'Đã xem'}${oldBedsPart} | ${resultText}`;
          
          await client.query(
            `UPDATE "DanhSachPhongHenXem" SET "KetQua" = $1 WHERE "MaLich" = $2 AND "MaPhong" = $3`,
            [newKetQua, maLich, roomId]
          );
        }

        if (status === 'Hủy') {
          if (reg) {
            await client.query(
              `UPDATE "PhieuDangKy" SET "TrangThai" = 'Hủy' WHERE "MaPhieuDK" = $1`,
              [reg.ma_phieu_dk],
            );
          }
        }
      }
    });

    return { message: 'Cập nhật lịch xem phòng thành công.' };
  }

  // 3. Deposits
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
        anh_bill = this.supabaseService.getPublicUrl(anh_bill, 'minh_chung_thanh_toan');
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
        console.log('[payDeposit] Saving Banking evidence to AnhBill:', evidence);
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
    console.log('[updateDepositBill] maPhieuDC:', maPhieuDC, 'anhBill:', anhBill);
    await this.databaseService.query(
      `UPDATE "PhieuDatCoc" SET "AnhBill" = $1 WHERE "MaPhieuDC" = $2`,
      [anhBill, maPhieuDC],
    );
    return { message: 'Cập nhật ảnh minh chứng thành công.' };
  }

  private async setSelectionStatus(
    client: any,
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

  private async releaseSelection(client: any, maPhieuDC: string) {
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
      throw new BadRequestException('Phiếu đặt cọc đã bị hủy trước đó do quá hạn.');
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
