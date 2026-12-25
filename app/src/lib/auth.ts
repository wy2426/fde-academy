import { getIdentity } from "../../cursor/identity";
import { CapacityError } from "./learner";
import { InputError } from "./limits";

export const DEFAULT_LEARNER = {
  sub: "learner:vicky-yang",
  name: "Vicky Yang",
} as const;

export type LearnerIdentity = {
  sub: string;
  name: string;
  simulated: boolean;
  kind: "person" | "key" | "default";
};

async function resolveLearner(request: Request): Promise<LearnerIdentity | Response> {
  const identity = await getIdentity(request);
  if (identity.verified) {
    return {
      sub: identity.sub,
      name: identity.name || (identity.kind === "person" ? "Learner" : "Service"),
      simulated: identity.simulated,
      kind: identity.kind,
    };
  }
  if (identity.reason === "missing_header") {
    return {
      sub: DEFAULT_LEARNER.sub,
      name: DEFAULT_LEARNER.name,
      simulated: false,
      kind: "default",
    };
  }
  return Response.json({ error: "unauthorized", reason: identity.reason }, { status: 401 });
}

export async function requireLearner(request: Request): Promise<LearnerIdentity | Response> {
  return resolveLearner(request);
}

export async function withLearner(
  request: Request,
  handler: (identity: LearnerIdentity) => Promise<Response>,
): Promise<Response> {
  const identity = await resolveLearner(request);
  if (identity instanceof Response) return identity;
  try {
    return await handler(identity);
  } catch (error) {
    if (error instanceof InputError) {
      return Response.json({ error: error.message }, { status: 400 });
    }
    if (error instanceof CapacityError) {
      return Response.json({ error: "Too many requests or stored records. Try again later." }, { status: 429 });
    }
    throw error;
  }
}

export function learnerId(identity: LearnerIdentity): string {
  return identity.sub;
}
