export const SESSION_COOKIE = "kriyatrack_session";
export const SESSION_VALUE = "cutie@chiessewby.com";
export const SESSION_IDENTITY_KEY = "kriyatrack.identity";

const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30;

export function isValidSession(value: string | undefined) {
  return Boolean(value && value.trim().length > 0);
}

export function startSession(remember: boolean, identity: string = SESSION_VALUE) {
  const normalized = identity.trim().toLowerCase() || SESSION_VALUE;
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(normalized)}`,
    "path=/",
    "samesite=lax",
  ];

  if (remember) {
    parts.push(`max-age=${REMEMBER_MAX_AGE}`);
  }

  document.cookie = parts.join("; ");

  try {
    window.localStorage.setItem(SESSION_IDENTITY_KEY, normalized);
  } catch {
    // Abaikan kegagalan penyimpanan lokal.
  }
}

export function endSession() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
  try {
    window.localStorage.removeItem(SESSION_IDENTITY_KEY);
  } catch {
    // Abaikan kegagalan penyimpanan lokal.
  }
}

export function getSessionIdentity(): string {
  if (typeof window === "undefined") return SESSION_VALUE;
  try {
    const stored = window.localStorage.getItem(SESSION_IDENTITY_KEY);
    if (stored && stored.trim()) return stored.trim().toLowerCase();
  } catch {
    // Abaikan kegagalan pembacaan penyimpanan lokal.
  }

  const cookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${SESSION_COOKIE}=`));
  if (!cookie) return SESSION_VALUE;
  const value = decodeURIComponent(cookie.split("=").slice(1).join("=")).trim().toLowerCase();
  return value || SESSION_VALUE;
}
