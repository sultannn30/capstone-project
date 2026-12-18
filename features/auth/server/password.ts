import { scryptSync, timingSafeEqual } from "node:crypto";

export function verifyPassword(input: string, stored: string) {
  const parts = stored.split("$");
  if (parts.length !== 7 || parts[0] !== "scrypt") return false;

  const [, nRaw, rRaw, pRaw, saltB64, hashB64] = parts;
  const N = Number(nRaw);
  const r = Number(rRaw);
  const p = Number(pRaw);
  if (!Number.isFinite(N) || !Number.isFinite(r) || !Number.isFinite(p)) return false;

  const salt = Buffer.from(saltB64, "base64");
  const expected = Buffer.from(hashB64, "base64");
  if (salt.length === 0 || expected.length === 0) return false;

  const calc = scryptSync(input, salt, expected.length, { N, r, p });
  return calc.length === expected.length && timingSafeEqual(calc, expected);
}
