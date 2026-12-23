import crypto from "crypto";

export const ADMIN_TURNSTILE_COOKIE = "nsp_admin_turnstile";
const TTL_MS = 5 * 60 * 1000; // 5分間有効

function getSigningSecret(): string | null {
  return process.env.PAYLOAD_SECRET || process.env.TURNSTILE_SECRET_KEY || null;
}

export function createTurnstilePassToken(): string {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("Signing secret is not configured");
  }
  const expiresAt = String(Date.now() + TTL_MS);
  const nonce = crypto.randomBytes(8).toString("hex");
  const payload = `${expiresAt}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

export function verifyTurnstilePassToken(token?: string | null): boolean {
  if (!token) return false;
  const secret = getSigningSecret();
  if (!secret) return false;

  const parts = token.split(".");
  if (parts.length !== 3) return false;

  const [expiresAtStr, nonce, sig] = parts;
  const expiresAt = Number(expiresAtStr);
  if (!Number.isFinite(expiresAt) || !nonce || Date.now() > expiresAt) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(`${expiresAtStr}.${nonce}`)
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
