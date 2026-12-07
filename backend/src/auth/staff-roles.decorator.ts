import { SetMetadata } from '@nestjs/common';
import type { UserRole } from './auth.service';

export type StaffRole = Exclude<UserRole, 'customer'>;

export const STAFF_ROLES = Symbol('staff roles');

export const StaffRoles = (...roles: StaffRole[]) =>
  SetMetadata(STAFF_ROLES, roles);
