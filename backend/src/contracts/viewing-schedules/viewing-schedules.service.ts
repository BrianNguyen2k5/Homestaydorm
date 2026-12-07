import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';

@Injectable()
export class ViewingSchedulesService {
  constructor(private readonly databaseService: DatabaseService) {}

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
          const isChot =
            kq.includes('Chốt') ||
            kq.includes('đồng ý thuê') ||
            kq.includes('ưng ý') ||
            kq.includes('muốn cọc') ||
            kq.includes('Thành công');
          if (!isChot) return null;

          const chotMatch =
            kq.match(/Chốt:\s*([^\n\r|]*)/i) ||
            kq.match(/Giường:\s*([^\n\r|]*)/i);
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
          [maLich],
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
            const oldBedMatch = (row.KetQua || '').match(
              /Giường:\s*([^\n\r|]*)/i,
            );
            const oldBedsPart = oldBedMatch
              ? ` | Giường: ${oldBedMatch[1].trim()}`
              : '';

            let newKetQua = 'Thành công';
            if (beds.length > 0) {
              newKetQua = `Thành công | Giường: ${beds.join(', ')}`;
            }

            await client.query(
              `UPDATE "DanhSachPhongHenXem" SET "KetQua" = $1 WHERE "MaLich" = $2 AND "MaPhong" = $3`,
              [newKetQua, maLich, roomId],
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
            const oldBedMatch = (row.KetQua || '').match(
              /Giường:\s*([^\n\r|]*)/i,
            );
            const oldBedsPart = oldBedMatch
              ? ` | Giường: ${oldBedMatch[1].trim()}`
              : '';
            const newKetQua = `Đã xem${oldBedsPart} | Khách không thuê`;

            await client.query(
              `UPDATE "DanhSachPhongHenXem" SET "KetQua" = $1 WHERE "MaLich" = $2 AND "MaPhong" = $3`,
              [newKetQua, maLich, roomId],
            );
          }
        }
      } else {
        const resultText =
          body.resultText ||
          (status === 'Hủy' ? 'Không đến xem' : 'Đã xem nhưng chưa quyết định');
        const scheduledRoomsResult = await client.query(
          `SELECT "MaPhong", "KetQua" FROM "DanhSachPhongHenXem" WHERE "MaLich" = $1`,
          [maLich],
        );

        for (const row of scheduledRoomsResult.rows) {
          const roomId = row.MaPhong;
          const oldBedMatch = (row.KetQua || '').match(
            /Giường:\s*([^\n\r|]*)/i,
          );
          const oldBedsPart = oldBedMatch
            ? ` | Giường: ${oldBedMatch[1].trim()}`
            : '';
          const newKetQua = `${status === 'Hủy' ? 'Hủy' : 'Đã xem'}${oldBedsPart} | ${resultText}`;

          await client.query(
            `UPDATE "DanhSachPhongHenXem" SET "KetQua" = $1 WHERE "MaLich" = $2 AND "MaPhong" = $3`,
            [newKetQua, maLich, roomId],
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
}
