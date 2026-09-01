const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

function formatApiError(err: unknown, fallback: string): string {
  if (!err) return fallback;
  if (typeof err === "string") return err;
  if (Array.isArray(err)) return err.map((item) => formatApiError(item, "")).filter(Boolean).join(" ");
  if (typeof err === "object") {
    return Object.entries(err as Record<string, unknown>)
      .map(([key, value]) => {
        const msg = formatApiError(value, "");
        if (!msg) return "";
        if (key === "detail" || key === "error" || key === "non_field_errors") return msg;
        return `${key}: ${msg}`;
      })
      .filter(Boolean)
      .join(" · ");
  }
  return fallback;
}

const TOKEN_KEY = "trooba_admin_token";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  localStorage.removeItem(TOKEN_KEY);
}

export async function api<T = unknown>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);
  if (!(init.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  const token = getToken();
  if (token) headers.set("Authorization", `Bearer ${token}`);
  const res = await fetch(`${API}${path}`, { ...init, headers });
  if (res.status === 401) {
    clearToken();
    if (typeof window !== "undefined" && !path.includes("/login")) {
      window.location.href = "/login";
    }
  }
  const text = await res.text();
  let data: unknown = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { detail: text.slice(0, 280) };
    }
  }
  if (!res.ok) {
    const rec = data && typeof data === "object" ? (data as Record<string, unknown>) : {};
    const err = rec.error || rec.detail || rec;
    throw new Error(formatApiError(err, res.statusText));
  }
  return data as T;
}

export async function login(email: string, password: string) {
  const data = await api<{ access: string; email: string }>("/api/admin/login/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
  setToken(data.access);
  return data;
}
