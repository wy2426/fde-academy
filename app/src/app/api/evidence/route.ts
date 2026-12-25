import { requireLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { addEvidence, ensureLearner } from "@/lib/learner";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

const KINDS = new Set([
  "commit",
  "pr",
  "code_artifact",
  "lab_test_report",
  "eval_dataset",
  "adr",
  "walkthrough",
  "assessment_result",
  "reflection",
  "curriculum_defect",
]);

export async function GET(request: Request) {
  const identity = await requireLearner(request);
  if (identity instanceof Response) return identity;
  const id = learnerId(identity);
  await ensureLearner(id, identity.name || "Learner");
  const rows = await sql("select * from evidence where learner_id = $1 order by created_at desc", [id]);
  return json({ evidence: rows });
}

export async function POST(request: Request) {
  const identity = await requireLearner(request);
  if (identity instanceof Response) return identity;
  const id = learnerId(identity);
  await ensureLearner(id, identity.name || "Learner");
  const body = (await request.json()) as {
    kind?: string;
    title?: string;
    provenance?: string;
    version?: string;
    payload?: unknown;
  };
  if (!body.kind || !KINDS.has(body.kind)) return badRequest("invalid kind");
  if (!body.title || !body.provenance) return badRequest("title and provenance required");
  const evidenceId = await addEvidence({
    learnerId: id,
    kind: body.kind,
    title: body.title,
    provenance: body.provenance,
    version: body.version,
    verificationStatus: "unverified",
    payload: body.payload ?? {},
  });
  return json({ id: evidenceId });
}
