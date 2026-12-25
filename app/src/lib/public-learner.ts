const COOKIE_NAME = "fde_learner";
const LEARNER_ID = /^anon:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

export { COOKIE_NAME, MAX_AGE_SECONDS };

function cookieSecret(): string {
  return process.env.FDE_LEARNER_COOKIE_SECRET?.trim() || "fde-academy-public-learner-v1";
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

async function hmac(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(cookieSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToBase64Url(new Uint8Array(signature));
}

export async function signLearnerCookie(learnerId: string): Promise<string> {
  return `${learnerId}.${await hmac(learnerId)}`;
}

export async function readLearnerCookie(value: string | undefined): Promise<string | null> {
  if (!value) return null;
  const split = value.lastIndexOf(".");
  if (split <= 0) return null;
  const learnerId = value.slice(0, split);
  const mac = value.slice(split + 1);
  if (!LEARNER_ID.test(learnerId) || !mac) return null;
  const expected = await hmac(learnerId);
  return timingSafeEqual(mac, expected) ? learnerId : null;
}

export async function issueLearnerCookie(): Promise<{ learnerId: string; value: string }> {
  const learnerId = `anon:${crypto.randomUUID()}`;
  return { learnerId, value: await signLearnerCookie(learnerId) };
}

export function cookieFromHeader(header: string | null): string | undefined {
  if (!header) return undefined;
  for (const part of header.split(";")) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    if (trimmed.slice(0, eq) !== COOKIE_NAME) continue;
    return decodeURIComponent(trimmed.slice(eq + 1));
  }
  return undefined;
}
