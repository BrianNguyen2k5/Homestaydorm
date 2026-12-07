import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { AuthService } from './auth.service';
import { STAFF_ROLES, type StaffRole } from './staff-roles.decorator';

@Injectable()
export class StaffGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const roles = this.reflector.getAllAndOverride<StaffRole[]>(STAFF_ROLES, [
      context.getHandler(),
      context.getClass(),
    ]);
    const request = context.switchToHttp().getRequest<Request>();
    const { user } = await this.auth.me(request.headers.authorization);

    if (user.role === 'customer' || !roles?.includes(user.role)) {
      throw new ForbiddenException(
        'Bạn không có quyền thực hiện nghiệp vụ này.',
      );
    }

    return true;
  }
}
