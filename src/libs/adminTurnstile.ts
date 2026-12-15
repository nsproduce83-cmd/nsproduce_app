import crypto from "crypto";

export const ADMIN_TURNSTILE_COOKIE = "nsp_admin_turnstile";
const TTL_MS = 10 * 60 * 1000; // 10分間有効

function getSigningSecret(): string {
  return process.env.PAYLOAD_SECRET || process.env.TURNSTILE_SECRET_KEY || "fallback";
}

export function createTurnstilePassToken(): string {
  const expiresAt = String(Date.now() + TTL_MS);
  const sig = crypto
    .createHmac("sha256", getSigningSecret())
    .update(expiresAt)
    .digest("hex");
  return `${expiresAt}.${sig}`;
}

export function verifyTurnstilePassToken(token?: string | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;

  const [expiresAtStr, sig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || Date.now() > expiresAt) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", getSigningSecret())
    .update(expiresAtStr)
    .digest("hex");

  const sigBuf = Buffer.from(sig, "utf8");
  const expectedBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}

export function extractCookieValue(
  cookieHeader: string | null | undefined,
  name: string
): string | null {
  if (!cookieHeader) return null;
  const match = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.slice(name.length + 1));
}
