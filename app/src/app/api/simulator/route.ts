import { requireLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { ensureLearner } from "@/lib/learner";
import { DELIVERABLES, MOCK_TICKETS, PHASES, STAKEHOLDERS, SYNTHETIC_DOCS } from "@/lib/capstone";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireLearner(request);
  if (identity instanceof Response) return identity;
  const id = learnerId(identity);
  await ensureLearner(id, identity.name || "Learner");
  const saved = await sql<{ deliverable_key: string; content: string; phase: number; updated_at: string }>(
    "select deliverable_key, content, phase, updated_at from capstone_deliverables where learner_id = $1",
    [id],
  );
  return json({
    simulated: true,
    label: "SIMULATED — Meridian Industrial Systems is a fictional enterprise. Zero real employer data.",
    stakeholders: STAKEHOLDERS,
    phases: PHASES,
    deliverables: DELIVERABLES,
    saved,
    docs: SYNTHETIC_DOCS,
    tickets: MOCK_TICKETS,
  });
}

export async function POST(request: Request) {
  const identity = await requireLearner(request);
  if (identity instanceof Response) return identity;
  const id = learnerId(identity);
  await ensureLearner(id, identity.name || "Learner");
  const body = (await request.json()) as { deliverable_key?: string; content?: string };
  const spec = DELIVERABLES.find((row) => row.key === body.deliverable_key);
  if (!spec) return badRequest("unknown deliverable_key");
  const content = String(body.content ?? "");
  if (content.length > 20000) return badRequest("content too long");
  await sql(
    `insert into capstone_deliverables (learner_id, phase, deliverable_key, content, updated_at)
     values ($1,$2,$3,$4,NOW())
     on conflict (learner_id, deliverable_key) do update set content = excluded.content, updated_at = NOW()`,
    [id, spec.phase, spec.key, content],
  );
  return json({ saved: true, key: spec.key });
}
