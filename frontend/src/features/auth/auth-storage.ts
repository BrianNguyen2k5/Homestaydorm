import type { AuthRole, AuthSession } from "./types";
import type { Role } from "../contracts/types";

const STORAGE_KEY = "homestay_dorm_auth";
export const SESSION_EXPIRED_EVENT = "homestay:session-expired";

export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const session = raw
      ? (JSON.parse(raw) as Partial<AuthSession> | null)
      : null;
    return typeof session?.accessToken === "string" && session.accessToken
      ? (session as AuthSession)
      : null;
  } catch {
    return null;
  }
}

export function saveSession(session: AuthSession) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Storage can be unavailable in a restricted browser context.
  }
}

export function roleToContractRole(role: AuthRole): Role | null {
  if (role === "sale") return "Sale";
  if (role === "accounting") return "Kế toán";
  if (role === "management") return "Quản lý";
  if (role === "staff") return "Quản trị hệ thống";
  return null;
}

export function roleTitle(role: AuthRole) {
  if (role === "sale") return "Nhân viên Sale";
  if (role === "accounting") return "Nhân viên Kế toán";
  if (role === "management") return "Quản lý";
  if (role === "staff") return "Quản trị hệ thống";
  return "Khách hàng";
}
