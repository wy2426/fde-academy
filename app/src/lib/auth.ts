import { getIdentity } from "../../cursor/identity";
import {
  COOKIE_NAME,
  MAX_AGE_SECONDS,
  cookieFromHeader,
  issueLearnerCookie,
  readLearnerCookie,
} from "./public-learner";

export type LearnerIdentity = {
  sub: string;
  name: string;
  simulated: boolean;
  kind: "person" | "key" | "anonymous";
};

type ResolvedLearner = {
  identity: LearnerIdentity;
  setCookie?: string;
};

function learnerCookie(value: string): string {
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE_NAME}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${MAX_AGE_SECONDS}${secure}`;
}

async function resolveLearner(request: Request): Promise<ResolvedLearner | Response> {
  const identity = await getIdentity(request);
  if (identity.verified) {
    return {
      identity: {
        sub: identity.sub,
        name: identity.name || (identity.kind === "person" ? "Learner" : "Service"),
        simulated: identity.simulated,
        kind: identity.kind,
      },
    };
  }
  if (identity.reason === "missing_header") {
    const existing = await readLearnerCookie(cookieFromHeader(request.headers.get("cookie")));
    if (existing) {
      return { identity: { sub: existing, name: "Learner", simulated: false, kind: "anonymous" } };
    }
    const issued = await issueLearnerCookie();
    return {
      identity: { sub: issued.learnerId, name: "Learner", simulated: false, kind: "anonymous" },
      setCookie: learnerCookie(issued.value),
    };
  }
  return Response.json({ error: "unauthorized", reason: identity.reason }, { status: 401 });
}

function attachCookie(response: Response, setCookie?: string): Response {
  if (!setCookie) return response;
  const headers = new Headers(response.headers);
  headers.append("Set-Cookie", setCookie);
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}

export async function requireLearner(request: Request): Promise<LearnerIdentity | Response> {
  const resolved = await resolveLearner(request);
  if (resolved instanceof Response) return resolved;
  return resolved.identity;
}

export async function withLearner(
  request: Request,
  handler: (identity: LearnerIdentity) => Promise<Response>,
): Promise<Response> {
  const resolved = await resolveLearner(request);
  if (resolved instanceof Response) return resolved;
  return attachCookie(await handler(resolved.identity), resolved.setCookie);
}

export function learnerId(identity: LearnerIdentity): string {
  return identity.sub;
}
