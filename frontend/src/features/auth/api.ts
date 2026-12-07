import type { AuthPayload, AuthSession } from "./types";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export async function login(payload: AuthPayload) {
  return requestAuth("/auth/login", payload);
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
