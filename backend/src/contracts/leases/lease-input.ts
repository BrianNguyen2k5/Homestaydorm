import { BadRequestException } from '@nestjs/common';
import { randomBytes } from 'crypto';

export function asRecord(body: unknown): Record<string, unknown> {
  if (!body || typeof body !== 'object') {
    return {};
  }

  return body as Record<string, unknown>;
}

export function requireText(value: unknown, field: string) {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new BadRequestException(`${field} là bắt buộc.`);
  }

  return value.trim();
}

export function optionalText(value: unknown, fallback: string) {
  return typeof value === 'string' && value.trim().length > 0
    ? value.trim()
    : fallback;
}

export function createId(prefix: string) {
  return `${prefix}${Date.now().toString(36).toUpperCase()}${randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;
}
