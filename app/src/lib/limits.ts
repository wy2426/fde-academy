export class InputError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InputError";
  }
}

export function tooLong(value: unknown, max: number): boolean {
  return String(value ?? "").length > max;
}

export function requireBound(value: unknown, max: number, label: string): void {
  if (tooLong(value, max)) throw new InputError(`${label} is too long`);
}

export function requireJsonBound(value: unknown, max: number, label: string): void {
  if (jsonTooLarge(value, max)) throw new InputError(`${label} is too large`);
}

export function jsonTooLarge(value: unknown, max: number): boolean {
  try {
    return JSON.stringify(value ?? null).length > max;
  } catch {
    return true;
  }
}

export function clientAddress(request: Request): string {
  const real = request.headers.get("x-real-ip")?.trim();
  if (real) return real.slice(0, 128);
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const hops = forwarded.split(",").map((part) => part.trim()).filter(Boolean);
    const last = hops[hops.length - 1];
    if (last) return last.slice(0, 128);
  }
  return "unknown";
}
