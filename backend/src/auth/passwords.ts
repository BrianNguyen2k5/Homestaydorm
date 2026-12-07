import { randomBytes, scrypt as deriveKey, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(deriveKey);

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString('hex');
  const key = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt$${salt}$${key.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string) {
  if (!stored.startsWith('scrypt$')) {
    const expected = Buffer.from(stored);
    const actual = Buffer.from(password);
    return (
      actual.length === expected.length && timingSafeEqual(actual, expected)
    );
  }

  const [, salt, key, ...extra] = stored.split('$');
  if (!salt || !key || extra.length || !/^(?:[\da-f]{2})+$/i.test(key)) {
    return false;
  }

  const expected = Buffer.from(key, 'hex');
  const actual = (await scrypt(password, salt, expected.length)) as Buffer;
  return timingSafeEqual(actual, expected);
}
