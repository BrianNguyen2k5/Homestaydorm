import type { AuthPayload, AuthSession, AuthUser } from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export async function login(payload: AuthPayload) {
  return requestAuth("/auth/login", payload);
}

export async function verifySession(accessToken: string, signal: AbortSignal) {
  const response = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: "no-store",
    signal,
  });
  if (response.status === 401 || response.status === 403) return null;
  if (!response.ok) throw new Error("Không thể kiểm tra phiên đăng nhập.");

  const data = (await response.json()) as { user?: AuthUser };
  return data.user?.status === "Hoạt động" ? data.user : null;
}

async function requestAuth(path: string, payload: AuthPayload) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = (await response.json()) as AuthSession | { message?: string };

  if (!response.ok) {
    const message =
      "message" in data && data.message
        ? Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message
        : "Không thể xử lý yêu cầu đăng nhập.";
    throw new Error(message);
  }

  return data as AuthSession;
}
