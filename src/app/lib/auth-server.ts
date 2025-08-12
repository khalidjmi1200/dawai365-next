// src/app/lib/auth-server.ts
import { cookies } from "next/headers";
import {
  AUTH_COOKIE_NAME,
  MEDUSA_AUTH_URL,
  MEDUSA_STORE_URL,
  MEDUSA_PUBLISHABLE_KEY,
} from "./env";

// Normalize token from different Medusa responses
function extractToken(data: any): string | null {
  if (!data) return null;
  return data.access_token || data.token || (typeof data === "string" ? data : null);
}

/** Next 15: cookies() is async */
export async function getTokenFromCookies(): Promise<string | null> {
  const jar = await cookies();
  return jar.get(AUTH_COOKIE_NAME)?.value || null;
}

export async function setTokenCookie(token: string) {
  const secure = process.env.NODE_ENV === "production";
  const jar = await cookies();
  jar.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure,
    maxAge: 60 * 60 * 24 * 30, // 30 days
  });
}

export async function clearTokenCookie() {
  const jar = await cookies();
  jar.delete(AUTH_COOKIE_NAME);
}

export async function loginEmailPass(email: string, password: string): Promise<string> {
  const res = await fetch(`${MEDUSA_AUTH_URL}/customer/emailpass`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password }),
    cache: "no-store",
  });
  if (!res.ok) {
    const err = await res.text().catch(() => "");
    throw new Error(err || `Login failed (${res.status})`);
  }
  const json = await res.json().catch(() => ({}));
  const token = extractToken(json);
  if (!token) throw new Error("Login failed: no token returned");
  return token;
}

export async function fetchMe(token: string) {
  const res = await fetch(`${MEDUSA_STORE_URL}/customers/me`, {
    method: "GET",
    headers: {
      authorization: `Bearer ${token}`,
      "x-publishable-api-key": MEDUSA_PUBLISHABLE_KEY,
      "content-type": "application/json",
    },
    cache: "no-store",
  });
  if (res.status === 401) return null;
  if (!res.ok) throw new Error(`Fetch /me failed (${res.status})`);
  const data = await res.json();
  return data?.customer ?? null;
}

// For server components (optional)
export async function getServerUser() {
  const token = await getTokenFromCookies();
  if (!token) return null;
  return await fetchMe(token);
}
