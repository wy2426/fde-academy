import { requireIdentity, type VerifiedIdentity } from "../../cursor/identity";

export async function requireLearner(request: Request): Promise<VerifiedIdentity | Response> {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;
  return identity;
}

export function learnerId(identity: VerifiedIdentity): string {
  return identity.sub;
}
