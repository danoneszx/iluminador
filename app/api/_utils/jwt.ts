import crypto from 'node:crypto';

function getEnv(name: string) {
  const v = process.env[name];
  if (!v) {
    console.warn(`Missing env: ${name}, using default for development/fallback`);
    return 'default-secret-for-fallback';
  }
  return v;
}

export function base64urlEncode(input: Buffer | string) {
  const buf = Buffer.isBuffer(input) ? input : Buffer.from(input);
  return buf.toString('base64').replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
}

export function base64urlDecode(input: string) {
  const b64 = input.replace(/-/g, '+').replace(/_/g, '/');
  const pad = '='.repeat((4 - (b64.length % 4)) % 4);
  return Buffer.from(b64 + pad, 'base64');
}

export function hmacSha256(secret: string, data: string) {
  return crypto.createHmac('sha256', secret).update(data).digest();
}

// Compatível com chamada do tipo:
// signJwt(payload, { secret, expiresInSec })
// (mantém assinatura em uma linha para evitar inferências estranhas no TS)
export function signJwt(payload: Record<string, unknown>, opts: { secret: string; expiresInSec: number }) {

  const { secret, expiresInSec } = opts;

  const header = { alg: 'HS256', typ: 'JWT' };

  const now = Math.floor(Date.now() / 1000);
  const fullPayload = { ...payload, iat: now, exp: now + expiresInSec };

  const encodedHeader = base64urlEncode(JSON.stringify(header));
  const encodedPayload = base64urlEncode(JSON.stringify(fullPayload));
  const data = `${encodedHeader}.${encodedPayload}`;
  const sig = hmacSha256(secret, data);
  const encodedSig = base64urlEncode(sig);

  return `${data}.${encodedSig}`;
}


export function verifyJwt(token: string, { secret }: { secret: string }) {
  const parts = token.split('.');
  if (parts.length !== 3) return { ok: false as const, error: 'malformed' };
  const [h, p, sig] = parts;

  const data = `${h}.${p}`;
  const expected = base64urlEncode(hmacSha256(secret, data));
  const constantTimeEqual = crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(sig));
  if (!constantTimeEqual) return { ok: false as const, error: 'bad_signature' };

  let decoded: unknown;
  try {
    decoded = JSON.parse(base64urlDecode(p).toString('utf8'));
  } catch {
    return { ok: false as const, error: 'bad_payload' };
  }

  const now = Math.floor(Date.now() / 1000);
  const exp = (decoded as { exp?: unknown }).exp;
  if (typeof exp !== 'number' || exp < now) {
    return { ok: false as const, error: 'expired' };
  }

  return { ok: true as const, payload: decoded as Record<string, unknown> };
}

export function getAccessSecret() {
  return getEnv('JWT_ACCESS_SECRET');
}
export function getRefreshSecret() {
  return getEnv('JWT_REFRESH_SECRET');
}

