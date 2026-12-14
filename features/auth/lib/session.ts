export const SESSION_COOKIE = "kriyatrack_session";
export const SESSION_VALUE = "cutie@chiessewby.com";

const REMEMBER_MAX_AGE = 60 * 60 * 24 * 30;

export function isValidSession(value: string | undefined) {
  return value === SESSION_VALUE;
}

export function startSession(remember: boolean) {
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(SESSION_VALUE)}`,
    "path=/",
    "samesite=lax",
  ];

  if (remember) {
    parts.push(`max-age=${REMEMBER_MAX_AGE}`);
  }

  document.cookie = parts.join("; ");
}

export function endSession() {
  document.cookie = `${SESSION_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
