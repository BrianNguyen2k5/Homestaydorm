import type { AuthRole, AuthSession } from "./types";
import type { Role } from "../contracts/types";

const STORAGE_KEY = "homestay_dorm_auth";

export function getStoredSession(): AuthSession | null {
  if (typeof window === "undefined") return null;

  const raw = window.localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as AuthSession;
  } catch {
    window.localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function saveSession(session: AuthSession) {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  window.localStorage.removeItem(STORAGE_KEY);
}

export function roleToContractRole(role: AuthRole): Role {
  if (role === "accounting") return "Kế toán";
  if (role === "management") return "Quản lý";
  if (role === "staff") return "Quản trị hệ thống";
  return "Sale";
}

export function roleTitle(role: AuthRole) {
  if (role === "sale") return "Nhân viên Sale";
  if (role === "accounting") return "Nhân viên Kế toán";
  if (role === "management") return "Quản lý";
  if (role === "staff") return "Quản trị hệ thống";
  return "Khách hàng";
}
