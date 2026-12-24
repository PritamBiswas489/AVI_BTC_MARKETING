import { API_URL } from "../enviroment";

export const AUTH_COOKIE = "voyage_auth";
const ACCESS_TOKEN_KEY = "voyage_access_token";

// Validates credentials against the marketing-admin API and returns { accessToken, tokenType, expiresIn }.
export async function loginMarketingAdmin(username, password) {
  const res = await fetch(`${API_URL}/api/marketing-admin/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password }),
  });
  const body = await res.json().catch(() => null);
  if (!res.ok || !body?.accessToken) {
    throw new Error(body?.message || "Invalid username or password");
  }
  return body;
}

export function saveSession({ accessToken, expiresIn }) {
  if (typeof window === "undefined") return;
  const expiresAt = Date.now() + expiresIn * 1000;
  window.localStorage.setItem(ACCESS_TOKEN_KEY, JSON.stringify({ accessToken, expiresAt }));
  setAuthCookie(expiresIn);
}

// Returns the stored access token, or null when missing or expired.
export function getAccessToken() {
  if (typeof window === "undefined") return null;
  try {
    const session = JSON.parse(window.localStorage.getItem(ACCESS_TOKEN_KEY));
    if (!session?.accessToken || Date.now() >= session.expiresAt) return null;
    return session.accessToken;
  } catch {
    return null;
  }
}

export function clearSession() {
  if (typeof window !== "undefined") window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  clearAuthCookie();
}

// Adds the Bearer token to request headers. Use for every call to the API.
export function authHeaders(headers = {}) {
  const token = getAccessToken();
  return token ? { ...headers, Authorization: `Bearer ${token}` } : headers;
}

export function setAuthCookie(maxAgeSeconds) {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE}=1; path=/; max-age=${maxAgeSeconds}; samesite=lax`;
}

export function clearAuthCookie() {
  if (typeof document === "undefined") return;
  document.cookie = `${AUTH_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
