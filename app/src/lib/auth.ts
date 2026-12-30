import { getIdentity } from "../../cursor/identity";
import { CapacityError } from "./learner";
import { InputError } from "./limits";
import { COOKIE_NAME, MAX_AGE_SECONDS, cookieFromHeader, issueLearnerCookie, readLearnerCookie } from "./public-learner";

export type LearnerIdentity = { sub: string; name: string; simulated: boolean; kind: "person" | "key" | "anonymous" };
const unauthorized = () => Response.json({ error: "Start an isolated learner session first." }, { status: 401, headers: { "cache-control": "private, no-store" } });

function publicCookie(value: string): string {
  const secure = process.env.NODE_ENV === "production" || process.env.CURSOR_APP_ID || process.env.VERCEL ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${MAX_AGE_SECONDS}${secure}`;
}
function crossSite(request: Request): boolean {
  return request.headers.get("sec-fetch-site") === "cross-site" || request.headers.get("sec-fetch-site") === "same-site";
}
async function resolveLearner(request: Request): Promise<LearnerIdentity | Response> {
  const identity = await getIdentity(request);
  if (identity.verified && !identity.simulated) {
    return { sub: identity.stage === "preview" ? `preview:${identity.sub}` : identity.sub, name: identity.name || "Learner", simulated: false, kind: identity.kind };
  }
  if (!identity.verified && identity.reason !== "missing_header") return unauthorized();
  // Never use the shared default learner or the host's simulated identity for persistent records.
  if (crossSite(request) && request.method !== "GET" && request.method !== "HEAD") return unauthorized();
  const sub = await readLearnerCookie(cookieFromHeader(request.headers.get("cookie")));
  if (!sub) return unauthorized();
  return { sub, name: "Guest learner", simulated: false, kind: "anonymous" };
}
export async function startLearnerSession(request: Request): Promise<Response> {
  if (crossSite(request)) return unauthorized();
  const identity = await getIdentity(request);
  if (!identity.verified && identity.reason !== "missing_header") return unauthorized();
  if (identity.verified && !identity.simulated) return Response.json({ ready: true }, { headers: { "cache-control": "private, no-store" } });
  const existing = await readLearnerCookie(cookieFromHeader(request.headers.get("cookie")));
  if (existing) return Response.json({ ready: true }, { headers: { "cache-control": "private, no-store" } });
  const issued = await issueLearnerCookie();
  return Response.json({ ready: true }, { headers: { "cache-control": "private, no-store", "set-cookie": publicCookie(issued.value) } });
}
export async function requireLearner(request: Request): Promise<LearnerIdentity | Response> { return resolveLearner(request); }
export async function withLearner(request: Request, handler: (identity: LearnerIdentity) => Promise<Response>): Promise<Response> {
  try {
    const identity = await resolveLearner(request);
    if (identity instanceof Response) return identity;
    return await handler(identity);
  } catch (error) {
    if (error instanceof InputError) return Response.json({ error: error.message }, { status: 400 });
    if (error instanceof CapacityError) return Response.json({ error: "Too many requests or stored records. Try again later." }, { status: 429 });
    throw error;
  }
}
export function learnerId(identity: LearnerIdentity): string { return identity.sub; }
