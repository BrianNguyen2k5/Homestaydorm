import { PGlite, type Transaction } from '@electric-sql/pglite';
import type { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import request from 'supertest';
import type { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { hashPassword } from '../src/auth/passwords';
import {
  DatabaseService,
  type TransactionClient,
} from '../src/database/database.service';
import { SupabaseService } from '../src/supabase/supabase.service';

type Role = 'sale' | 'accounting' | 'management' | 'staff';

const migrationDir = resolve(__dirname, '../../database/migration');
const migrations = readdirSync(migrationDir)
  .filter((filename) => filename.endsWith('.sql'))
  .sort()
  .map((filename) => readFileSync(resolve(migrationDir, filename), 'utf8'));

function queryClient(connection: PGlite | Transaction): TransactionClient {
  return {
    async query<T>(text: string, params: unknown[] = []) {
      const result = await connection.query<T>(text, params);
      return {
        rows: result.rows,
        rowCount: result.affectedRows ?? result.rows.length,
      };
    },
  };
}

describe('Contracts workspace', () => {
  jest.setTimeout(30_000);

  let app: INestApplication<App>;
  let database: PGlite;
  let api: ReturnType<typeof request>;
  const tokens = new Map<Role, string>();

  const authorization = (role: Role) => `Bearer ${tokens.get(role)}`;

  beforeAll(async () => {
    database = await PGlite.create();
    for (const sql of migrations) await database.exec(sql);

    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(DatabaseService)
      .useValue({
        ...queryClient(database),
        generateNextPaddedId: DatabaseService.prototype.generateNextPaddedId,
        transaction: <T>(run: (client: TransactionClient) => Promise<T>) =>
          database.transaction((tx) => run(queryClient(tx))),
      })
      .overrideProvider(SupabaseService)
      .useValue({
        getPublicUrl: (file: string) => `https://storage.example.test/${file}`,
      })
      .overrideProvider(ConfigService)
      .useValue({
        get: (key: string) =>
          key === 'AUTH_TOKEN_SECRET'
            ? 'workspace-integration-test'
            : undefined,
      })
      .compile();

    app = module.createNestApplication();
    await app.init();
    api = request(app.getHttpServer());

    const demoAccounts: Record<Role, string> = {
      sale: 'sale@homestay.local',
      accounting: 'accounting@homestay.local',
      management: 'manager@homestay.local',
      staff: 'staff@homestay.local',
    };
    for (const [role, email] of Object.entries(demoAccounts)) {
      const response = await api
        .post('/auth/login')
        .send({ email, password: '123' })
        .expect(201);
      expect(response.body.user.role).toBe(role);
      tokens.set(role as Role, response.body.accessToken);
    }
  });

  afterAll(async () => {
    await app?.close();
    await database?.close();
  });

  it('dispatches static and dynamic URLs and checks each role on the API', async () => {
    await api.get('/contracts/rooms').expect(401);
    await api
      .get('/contracts/rooms')
      .set('Authorization', 'Bearer invalid')
      .expect(401);

    const rooms = await api
      .get('/contracts/rooms')
      .set('Authorization', authorization('sale'))
      .expect(200);
    expect(rooms.body.rooms).toEqual(
      expect.arrayContaining([expect.objectContaining({ ma_phong: 'PH_001' })]),
    );
    const schedules = await api
      .get('/contracts/schedules')
      .set('Authorization', authorization('sale'))
      .expect(200);
    expect(schedules.body).toEqual(
      expect.arrayContaining([expect.objectContaining({ ma_lich: 'LXP_001' })]),
    );
    const checkout = await api
      .get('/contracts/checkout')
      .set('Authorization', authorization('management'))
      .expect(200);
    expect(checkout.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ ma_phieu_tp: 'PTP_005' }),
      ]),
    );
    const contract = await api
      .get('/contracts/HD_004')
      .set('Authorization', authorization('accounting'))
      .expect(200);
    expect(contract.body.maHopDong).toBe('HD_004');

    await api
      .get('/contracts/admin/assets')
      .set('Authorization', authorization('management'))
      .expect(200);
    await api
      .get('/contracts/admin/users')
      .set('Authorization', authorization('sale'))
      .expect(403);
    await api
      .get('/contracts/admin/users')
      .set('Authorization', authorization('staff'))
      .expect(200);
  });

  it('checks the current account status and blocks public registration of staff accounts', async () => {
    await api
      .post('/auth/register')
      .send({
        fullName: 'Tài khoản thử nghiệm',
        email: 'new-user@example.test',
        password: 'sample-password',
        role: 'staff',
      })
      .expect(403);

    const customer = await api
      .post('/auth/register')
      .send({
        fullName: 'Khách kiểm thử tự đăng ký',
        email: 'new-customer@example.test',
        password: 'customer-test-password',
        phone: '0000000971',
        cccd: '000000000971',
      })
      .expect(201);
    expect(customer.body.user.role).toBe('customer');
    await api
      .get('/contracts/rooms')
      .set('Authorization', `Bearer ${customer.body.accessToken}`)
      .expect(403);

    await database.query(
      `UPDATE "NguoiDung" SET "TrangThai" = 'Khóa' WHERE "MaND" = $1`,
      ['ND_001'],
    );
    try {
      await api
        .get('/contracts/rooms')
        .set('Authorization', authorization('sale'))
        .expect(401);
    } finally {
      await database.query(
        `UPDATE "NguoiDung" SET "TrangThai" = 'Hoạt động' WHERE "MaND" = $1`,
        ['ND_001'],
      );
    }
  });

  it('stores new staff passwords as hashes and keeps the demo login compatible', async () => {
    const email = 'hashed-staff@example.test';
    const password = 'fixture-staff-password-1';
    await api
      .post('/contracts/admin/users')
      .set('Authorization', authorization('staff'))
      .send({
        ho_ten: 'Tài khoản kiểm thử',
        email,
        mat_khau: password,
        loai_nd: 'sale',
      })
      .expect(201);
    const stored = await database.query<{ password: string }>(
      'SELECT "MatKhau" AS password FROM "NguoiDung" WHERE "Email" = $1',
      [email],
    );
    expect(stored.rows[0].password).toMatch(/^scrypt\$/);
    await api.post('/auth/login').send({ email, password: '123' }).expect(401);
    await api.post('/auth/login').send({ email, password }).expect(201);
    expect(await hashPassword(password)).not.toEqual(stored.rows[0].password);
  });

  it('holds a bed and rolls back the conflicting deposit and customer update', async () => {
    await seedHold('A');
    await seedHold('B');
    await database.exec(`
      INSERT INTO "Phong" ("MaPhong", "SoPhong", "SoGiuongToiDa", "MaCN")
      VALUES ('PH_TEST', 'Test', 1, 'CN_001');
      INSERT INTO "Giuong" ("MaPhong", "STTGiuong", "GiaThueGiuong")
      VALUES ('PH_TEST', 1, 700000);
    `);

    const hold = await api
      .post('/contracts/deposits')
      .set('Authorization', authorization('sale'))
      .send({
        maPhieuDK: 'PDK_TEST_A',
        type: 'Giuong',
        selectionIds: ['PH_TEST-1'],
      })
      .expect(201);
    const id: string = hold.body.maPhieuDC;
    const bed = await database.query<{ status: string }>(
      'SELECT "TrangThai" AS status FROM "Giuong" WHERE "MaPhong" = $1 AND "STTGiuong" = 1',
      ['PH_TEST'],
    );
    expect(bed.rows[0].status).toBe('Đang xử lý');

    await api
      .post('/contracts/deposits')
      .set('Authorization', authorization('sale'))
      .send({
        maPhieuDK: 'PDK_TEST_B',
        type: 'Giuong',
        selectionIds: ['PH_TEST-1'],
        hoTen: 'Tên không được lưu sau khi giao dịch lỗi',
      })
      .expect(400);
    const conflict = await database.query<{ name: string; deposits: number }>(`
      SELECT "HoTen" AS name,
        (SELECT count(*)::int FROM "PhieuDatCoc" WHERE "MaKH" = 'KH_TEST_B') AS deposits
      FROM "KhachHang" WHERE "MaKH" = 'KH_TEST_B'
    `);
    expect(conflict.rows[0]).toEqual({ name: 'Khách kiểm thử B', deposits: 0 });

    const amount = await api
      .post(`/contracts/deposits/${id}/amount`)
      .set('Authorization', authorization('accounting'))
      .send({ maKeToan: 'ND_002' })
      .expect(201);
    expect(amount.body.totalCoc).toBe(1400000);
    await api
      .post(`/contracts/deposits/${id}/pay`)
      .set('Authorization', authorization('sale'))
      .send({ method: 'Banking', evidence: 'fixture-bank-receipt.png' })
      .expect(201);
    await api
      .post(`/contracts/deposits/${id}/approve`)
      .set('Authorization', authorization('sale'))
      .expect(403);
    await api
      .post(`/contracts/deposits/${id}/approve`)
      .set('Authorization', authorization('management'))
      .expect(201);

    const confirmed = await database.query<{
      deposit: string;
      registration: string;
      bed: string;
    }>(
      `
      SELECT d."TrangThai" AS deposit, r."TrangThai" AS registration, b."TrangThai" AS bed
      FROM "PhieuDatCoc" d
      JOIN "PhieuDangKy" r ON r."MaPhieuDK" = d."MaPhieuDK"
      JOIN "PDCThueGiuong" h ON h."MaPhieuDC" = d."MaPhieuDC"
      JOIN "Giuong" b ON b."MaPhong" = h."MaPhong" AND b."STTGiuong" = h."STTGiuong"
      WHERE d."MaPhieuDC" = $1
    `,
      [id],
    );
    expect(confirmed.rows[0]).toEqual({
      deposit: 'Đã đặt cọc',
      registration: 'Hoàn tất',
      bed: 'Đã đặt',
    });
  });

  it('activates an eligible lease and occupies its reserved bed at handover', async () => {
    const today = new Date().toISOString().slice(0, 10);
    await database.query(
      'UPDATE "HopDongThue" SET "NgayBD" = $1::date, "NgayKT" = $1::date + 180 WHERE "MaHopDong" = $2',
      [today, 'HD_004'],
    );

    await api
      .post('/contracts/HD_004/handover')
      .set('Authorization', authorization('management'))
      .send({ managerId: 'ND_003', handoverDate: today, keys: 2, cards: 1 })
      .expect(201);
    await api
      .post('/contracts/HD_004/handover')
      .set('Authorization', authorization('management'))
      .send({ managerId: 'ND_003', handoverDate: today })
      .expect(400);

    const result = await database.query<{
      lease: string;
      bed: string;
      keys: number;
    }>(`
      SELECT h."TrangThai" AS lease, g."TrangThai" AS bed, b."SoChiaKhoaBanGiao" AS keys
      FROM "HopDongThue" h
      JOIN "BienBanBanGiao" b ON b."MaHopDong" = h."MaHopDong"
      JOIN "PDCThueGiuong" d ON d."MaPhieuDC" = h."MaPhieuDC"
      JOIN "Giuong" g ON g."MaPhong" = d."MaPhong" AND g."STTGiuong" = d."STTGiuong"
      WHERE h."MaHopDong" = 'HD_004'
    `);
    expect(result.rows[0]).toEqual({
      lease: 'Đang hoạt động',
      bed: 'Có người ở',
      keys: 2,
    });
  });

  it('closes a settled checkout and releases its reserved bed', async () => {
    await api
      .post('/contracts/checkout/PTP_005/pay')
      .set('Authorization', authorization('accounting'))
      .send({ method: 'Tiền mặt', evidence: 'Giao dịch kiểm thử' })
      .expect(201);
    await api
      .post('/contracts/checkout/PTP_005/close')
      .set('Authorization', authorization('management'))
      .send({ soChiaKhoaThuHoi: 1, soTheThuHoi: 2 })
      .expect(201);

    const result = await database.query<{
      checkout: string;
      lease: string;
      deposit: string;
      bed: string;
      cards: number;
    }>(`
      SELECT r."TrangThai" AS checkout, h."TrangThai" AS lease, d."TrangThai" AS deposit,
        g."TrangThai" AS bed, p."SoTheThuHoi" AS cards
      FROM "PhieuTraPhong" r
      JOIN "BienBanTraPhong" p ON p."MaPhieuTP" = r."MaPhieuTP"
      JOIN "HopDongThue" h ON h."MaHopDong" = r."MaHopDong"
      JOIN "PhieuDatCoc" d ON d."MaPhieuDC" = h."MaPhieuDC"
      JOIN "PDCThueGiuong" b ON b."MaPhieuDC" = d."MaPhieuDC"
      JOIN "Giuong" g ON g."MaPhong" = b."MaPhong" AND g."STTGiuong" = b."STTGiuong"
      WHERE r."MaPhieuTP" = 'PTP_005'
    `);
    expect(result.rows[0]).toEqual({
      checkout: 'Đã hoàn thành',
      lease: 'Đã thanh lý',
      deposit: 'Hoàn cọc',
      bed: 'Trống',
      cards: 2,
    });
  });

  async function seedHold(suffix: 'A' | 'B') {
    const customer = `KH_TEST_${suffix}`;
    const identifier = suffix === 'A' ? '000000000901' : '000000000902';
    await database.query(
      'INSERT INTO "KhachHang" ("MaKH", "HoTen", "SoDienThoai", "CCCD") VALUES ($1, $2, $3, $4)',
      [customer, `Khách kiểm thử ${suffix}`, identifier.slice(2), identifier],
    );
    await database.query(
      `
      INSERT INTO "PhieuDangKy" ("MaPhieuDK", "HinhThucDatPhong", "SoLuong", "ThoiGianThue", "NgayDuKienVaoO", "TrangThai", "MaKH")
      VALUES ($1, 'Đặt giường', 1, 6, CURRENT_DATE + 7, 'Đang đặt cọc', $2)
    `,
      [`PDK_TEST_${suffix}`, customer],
    );
  }
});
