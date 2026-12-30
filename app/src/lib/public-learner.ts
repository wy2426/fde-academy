import { sql } from "./db";

const COOKIE_NAME = "fde_learner_v2";
const LEARNER_ID = /^anon:[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const SETTINGS_KEY = "learner_cookie_key_v2";

export { COOKIE_NAME, MAX_AGE_SECONDS };

const keyCache = globalThis as unknown as { fdeLearnerCookieKeyV2?: string };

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

function randomKey(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return bytesToBase64Url(bytes);
}

async function loadOrCreateDbKey(): Promise<string> {
  await sql("create table if not exists app_settings (key text primary key, value text not null)");
  const existing = await sql<{ value: string }>("select value from app_settings where key = $1", [SETTINGS_KEY]);
  if (existing[0]?.value && existing[0].value.length >= 32) return existing[0].value;
  const created = randomKey();
  await sql("insert into app_settings (key, value) values ($1, $2) on conflict (key) do nothing", [
    SETTINGS_KEY,
    created,
  ]);
  const stored = await sql<{ value: string }>("select value from app_settings where key = $1", [SETTINGS_KEY]);
  if (!stored[0]?.value || stored[0].value.length < 32) throw new Error("Learner signing key unavailable");
  return stored[0].value;
}

async function cookieSecret(): Promise<string> {
  if (keyCache.fdeLearnerCookieKeyV2) return keyCache.fdeLearnerCookieKeyV2;
  const key = await loadOrCreateDbKey();
  keyCache.fdeLearnerCookieKeyV2 = key;
  return key;
}

async function hmac(value: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(await cookieSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return bytesToBase64Url(new Uint8Array(signature));
}

export async function signLearnerCookie(learnerId: string): Promise<string> {
  const expires = Math.floor(Date.now() / 1000) + MAX_AGE_SECONDS;
  const payload = `${learnerId}.${expires}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function readLearnerCookie(value: string | undefined): Promise<string | null> {
  if (!value) return null;
  const split = value.lastIndexOf(".");
  if (split <= 0) return null;
  const payload = value.slice(0, split);
  const [learnerId, expiry, extra] = payload.split(".");
  const mac = value.slice(split + 1);
  if (!LEARNER_ID.test(learnerId) || extra !== undefined || !/^\d{10}$/.test(expiry ?? "") || Number(expiry) <= Math.floor(Date.now()/1000) || !/^[A-Za-z0-9_-]{43}$/.test(mac)) return null;
  const expected = await hmac(payload);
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
    try { return decodeURIComponent(trimmed.slice(eq + 1)); } catch { return undefined; }
  }
  return undefined;
}
