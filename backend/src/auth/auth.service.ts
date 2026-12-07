import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createHmac, randomBytes, timingSafeEqual } from 'crypto';
import { DatabaseService } from '../database/database.service';

import { hashPassword, verifyPassword } from './passwords';

export type UserRole =
  | 'sale'
  | 'accounting'
  | 'management'
  | 'staff'
  | 'customer';

export interface RegisterRequest {
  fullName?: string;
  email?: string;
  password?: string;
  phone?: string;
  cccd?: string;
  gender?: string;
  birthDate?: string;
  role?: string;
}

export interface LoginRequest {
  email?: string;
  password?: string;
}

interface UserRow {
  id: string;
  fullName: string;
  email: string;
  passwordHash: string;
  phone: string | null;
  cccd: string | null;
  gender: string | null;
  birthDate: string | null;
  role: UserRole;
  status: string;
}

interface TokenPayload {
  sub: string;
  email: string;
  role: UserRole;
  exp: number;
}

const ROLE_DASHBOARD_PATHS: Record<UserRole, string> = {
  sale: '/contracts',
  accounting: '/contracts',
  management: '/contracts',
  staff: '/contracts',
  customer: '/contracts',
};

@Injectable()
export class AuthService {
  private readonly fallbackTokenSecret = randomBytes(32).toString('hex');

  constructor(
    private readonly databaseService: DatabaseService,
    private readonly configService: ConfigService,
  ) {}

  async register(request: RegisterRequest) {
    const fullName = this.requireText(request.fullName, 'Họ tên');
    const email = this.normalizeEmail(request.email);
    const password = this.requirePassword(request.password);
    const role = this.normalizeRole(request.role);
    if (role !== 'customer') {
      throw new ForbiddenException('Tài khoản nhân sự do quản trị viên cấp.');
    }
    const passwordHash = await hashPassword(password);
    const userId = this.createId('KHND');
    const customerId = this.createId('KH');

    try {
      const user = await this.databaseService.transaction(async (client) => {
        const result = await client.query<UserRow>(
          `
            INSERT INTO "NguoiDung" (
              "MaND",
              "HoTen",
              "Email",
              "MatKhau",
              "SoDienThoai",
              "CCCD",
              "GioiTinh",
              "NgaySinh",
              "LoaiND",
              "TrangThai"
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'Hoạt động')
            RETURNING
              "MaND" AS "id",
              "HoTen" AS "fullName",
              "Email" AS "email",
              "MatKhau" AS "passwordHash",
              "SoDienThoai" AS "phone",
              "CCCD" AS "cccd",
              "GioiTinh" AS "gender",
              "NgaySinh" AS "birthDate",
              "LoaiND" AS "role",
              "TrangThai" AS "status"
          `,
          [
            userId,
            fullName,
            email,
            passwordHash,
            this.optionalText(request.phone),
            this.optionalText(request.cccd),
            this.optionalText(request.gender),
            this.optionalText(request.birthDate),
            'Khách hàng',
          ],
        );

        await client.query(
          `
            INSERT INTO "KhachHang" (
              "MaKH",
              "HoTen",
              "Email",
              "SoDienThoai",
              "CCCD",
              "GioiTinh",
              "NgaySinh",
              "TrangThai"
            )
            VALUES ($1, $2, $3, $4, $5, $6, $7, 'Hoạt động')
          `,
          [
            customerId,
            fullName,
            email,
            this.optionalText(request.phone),
            this.optionalText(request.cccd),
            this.optionalText(request.gender),
            this.optionalText(request.birthDate),
          ],
        );

        return result.rows[0];
      });

      return this.buildAuthResponse(user);
    } catch (error) {
      if (this.isUniqueViolation(error)) {
        throw new ConflictException(
          'Email, số điện thoại hoặc CCCD đã tồn tại.',
        );
      }

      throw error;
    }
  }

  async login(request: LoginRequest) {
    const email = this.normalizeEmail(request.email);
    const password = this.requireText(request.password, 'Mật khẩu');

    let user = await this.findUserByEmail(email);
    if (!user) {
      // Fallback matching between SQLite (.local) and Supabase (.com) accounts
      if (email === 'sale@homestay.local') {
        user = await this.findUserByEmail('sale@homestay.com');
      } else if (email === 'sale@homestay.com') {
        user = await this.findUserByEmail('sale@homestay.local');
      } else if (email === 'accounting@homestay.local') {
        user = await this.findUserByEmail('ketoan@homestay.com');
      } else if (email === 'ketoan@homestay.com') {
        user = await this.findUserByEmail('accounting@homestay.local');
      } else if (email === 'manager@homestay.local') {
        user = await this.findUserByEmail('quanly@homestay.com');
      } else if (email === 'quanly@homestay.com') {
        user = await this.findUserByEmail('manager@homestay.local');
      } else if (email === 'staff@homestay.local') {
        user = await this.findUserByEmail('admin@homestay.com');
      } else if (email === 'admin@homestay.com') {
        user = await this.findUserByEmail('staff@homestay.local');
      }
    }

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      throw new UnauthorizedException('Email hoặc mật khẩu không đúng.');
    }

    if (user.status !== 'Hoạt động') {
      throw new UnauthorizedException('Tài khoản không còn hoạt động.');
    }

    return this.buildAuthResponse(user);
  }

  async me(authorization?: string) {
    const payload = this.verifyAuthorizationHeader(authorization);
    const user = await this.findUserById(payload.sub);

    if (!user || user.status !== 'Hoạt động') {
      throw new UnauthorizedException('Tài khoản không còn hoạt động.');
    }

    return {
      user: this.toPublicUser(user),
    };
  }

  private async findUserByEmail(email: string) {
    const result = await this.databaseService.query<UserRow>(
      `
        SELECT
          "MaND" AS "id",
          "HoTen" AS "fullName",
          "Email" AS "email",
          "MatKhau" AS "passwordHash",
          "SoDienThoai" AS "phone",
          "CCCD" AS "cccd",
          "GioiTinh" AS "gender",
          "NgaySinh" AS "birthDate",
          "LoaiND" AS "role",
          "TrangThai" AS "status"
        FROM "NguoiDung"
        WHERE LOWER("Email") = LOWER($1)
        LIMIT 1
      `,
      [email],
    );

    return result.rows[0] ?? null;
  }

  private async findUserById(id: string) {
    const result = await this.databaseService.query<UserRow>(
      `
        SELECT
          "MaND" AS "id",
          "HoTen" AS "fullName",
          "Email" AS "email",
          "MatKhau" AS "passwordHash",
          "SoDienThoai" AS "phone",
          "CCCD" AS "cccd",
          "GioiTinh" AS "gender",
          "NgaySinh" AS "birthDate",
          "LoaiND" AS "role",
          "TrangThai" AS "status"
        FROM "NguoiDung"
        WHERE "MaND" = $1
        LIMIT 1
      `,
      [id],
    );

    return result.rows[0] ?? null;
  }

  private mapDbRoleToAuthRole(dbRole: string): UserRole {
    if (!dbRole) return 'customer';
    const role = dbRole.trim().toLowerCase();
    if (role === 'nhân viên sale' || role === 'sale') return 'sale';
    if (role === 'kế toán' || role === 'accounting') return 'accounting';
    if (role === 'quản lý' || role === 'management') return 'management';
    if (role === 'quản trị' || role === 'staff' || role === 'admin')
      return 'staff';
    return 'customer';
  }

  private buildAuthResponse(user: UserRow) {
    const publicUser = this.toPublicUser(user);

    return {
      accessToken: this.signToken({
        sub: user.id,
        email: user.email,
        role: publicUser.role,
        exp: Math.floor(Date.now() / 1000) + 60 * 60 * 8,
      }),
      user: publicUser,
      dashboardPath: publicUser.dashboardPath,
    };
  }

  private toPublicUser(user: UserRow) {
    const mappedRole = this.mapDbRoleToAuthRole(user.role);
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      phone: user.phone,
      cccd: user.cccd,
      gender: user.gender,
      birthDate: user.birthDate,
      role: mappedRole,
      status: user.status,
      dashboardPath: ROLE_DASHBOARD_PATHS[mappedRole] ?? '/contracts',
    };
  }

  private signToken(payload: TokenPayload) {
    const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
      'base64url',
    );
    const signature = this.createSignature(encodedPayload);
    return `${encodedPayload}.${signature}`;
  }

  private verifyAuthorizationHeader(authorization?: string) {
    if (!authorization?.startsWith('Bearer ')) {
      throw new UnauthorizedException('Thiếu token đăng nhập.');
    }

    const token = authorization.slice('Bearer '.length).trim();
    const [encodedPayload, signature, ...extra] = token.split('.');

    if (!encodedPayload || !signature || extra.length) {
      throw new UnauthorizedException('Token không hợp lệ.');
    }

    const expectedSignature = this.createSignature(encodedPayload);
    const actual = Buffer.from(signature);
    const expected = Buffer.from(expectedSignature);

    if (
      actual.length !== expected.length ||
      !timingSafeEqual(actual, expected)
    ) {
      throw new UnauthorizedException('Token không hợp lệ.');
    }

    let payload: TokenPayload;
    try {
      payload = JSON.parse(
        Buffer.from(encodedPayload, 'base64url').toString('utf8'),
      );
    } catch {
      throw new UnauthorizedException('Token không hợp lệ.');
    }
    if (
      !payload ||
      typeof payload.sub !== 'string' ||
      !Number.isFinite(payload.exp)
    ) {
      throw new UnauthorizedException('Token không hợp lệ.');
    }

    if (payload.exp <= Math.floor(Date.now() / 1000)) {
      throw new UnauthorizedException('Phiên đăng nhập đã hết hạn.');
    }

    return payload;
  }

  private createSignature(encodedPayload: string) {
    return createHmac('sha256', this.getTokenSecret())
      .update(encodedPayload)
      .digest('base64url');
  }

  private getTokenSecret() {
    const secret = this.configService.get<string>('AUTH_TOKEN_SECRET')?.trim();
    return secret &&
      secret !== 'change-this-secret-for-local-dev' &&
      secret !== 'homestay-dorm-local-dev-secret'
      ? secret
      : this.fallbackTokenSecret;
  }

  private normalizeEmail(value?: string) {
    const email = this.requireText(value, 'Email').toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new BadRequestException('Email không hợp lệ.');
    }

    return email;
  }

  private normalizeRole(value?: string): UserRole {
    const role = (value ?? 'customer').trim().toLowerCase();
    const allowedRoles: UserRole[] = [
      'sale',
      'accounting',
      'management',
      'staff',
      'customer',
    ];

    if (!allowedRoles.includes(role as UserRole)) {
      throw new BadRequestException('Vai trò tài khoản không hợp lệ.');
    }

    return role as UserRole;
  }

  private requirePassword(value?: string) {
    const password = this.requireText(value, 'Mật khẩu');

    if (password.length < 6) {
      throw new BadRequestException('Mật khẩu phải có ít nhất 6 ký tự.');
    }

    return password;
  }

  private requireText(value: unknown, field: string) {
    if (typeof value !== 'string' || value.trim().length === 0) {
      throw new BadRequestException(`${field} là bắt buộc.`);
    }

    return value.trim();
  }

  private optionalText(value: unknown) {
    return typeof value === 'string' && value.trim().length > 0
      ? value.trim()
      : null;
  }

  private createId(prefix: string) {
    return `${prefix}${Date.now().toString(36).toUpperCase()}${randomBytes(2)
      .toString('hex')
      .toUpperCase()}`;
  }

  private isUniqueViolation(error: unknown) {
    if (typeof error !== 'object' || error === null) {
      return false;
    }
    const code = (error as any).code;
    const message = (error as any).message ?? '';
    return (
      code === '23505' ||
      code === 'SQLITE_CONSTRAINT_UNIQUE' ||
      message.includes('UNIQUE')
    );
  }
}
