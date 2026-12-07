const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001";

export async function requestContracts(path: string, init?: RequestInit) {
  const response = await fetch(`${API_BASE_URL}/contracts${path}`, init);
  if (!response.ok) throw new Error(await extractError(response));
  return response.json();
}

export function requestJson(
  path: string,
  method: "POST" | "PUT" | "PATCH",
  data: unknown,
) {
  return requestContracts(path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}

async function extractError(response: Response) {
  try {
    const payload = await response.json();
    const message = payload.message;
    if (Array.isArray(message)) return message.join(", ");
    if (message) return message;
  } catch {
    return response.statusText;
  }
  return response.statusText;
}
