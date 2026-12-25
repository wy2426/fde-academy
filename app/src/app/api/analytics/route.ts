import { withLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { ensureLearner } from "@/lib/learner";
import { sql } from "@/lib/db";
import { newId } from "@/lib/ids";
import { requireBound, requireJsonBound } from "@/lib/limits";

export const dynamic = "force-dynamic";

const FAILURE_CLASSES = {
  A: "Missing prerequisite",
  B: "Misunderstood concept",
  C: "Implementation defect",
  D: "Lab or environment issue",
  E: "Instructional defect",
  F: "Assessment or integrity issue",
};

async function analyticsPayload(id: string) {
  const evalRuns = await sql("select id, layer, payload_json, imported_at from eval_runs where learner_id = $1 order by imported_at desc", [id]);
  const diagnostics = await sql("select id, score_json, submitted_at from diagnostic_attempts where learner_id = $1 and status = 'submitted'", [id]);
  const labs = await sql("select lab_id, success, imported_at from lab_reports where learner_id = $1", [id]);
  const events = await sql("select event_type, simulated, created_at, payload_json from analytics_events where learner_id = $1 order by created_at desc limit 100", [id]);
  const sessions = await sql("select minutes, activity, started_at from learning_sessions where learner_id = $1", [id]);
  return {
    layer1_ai_system_performance: {
      description: "Imported from executed eval harness runs. Simulated/offline runs are labeled.",
      runs: evalRuns.map((row) => ({ ...row, payload: JSON.parse(String((row as { payload_json: string }).payload_json)) })),
    },
    layer2_human_performance: {
      description: "Actual learner attempts, imported lab reports, and logged time. Not inferred from viewing content.",
      diagnostic_attempts: diagnostics,
      lab_reports: labs,
      learning_sessions: sessions,
      events,
    },
    failure_classes: FAILURE_CLASSES,
    separation_note: "Layer 1 AI performance cannot substitute for Layer 2 human performance. Simulated data is labeled.",
  };
}

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    return json(await analyticsPayload(id));
  });
}

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as { layer1?: Record<string, unknown>; failure?: { class: string; note: string } };
    if (body.layer1) {
      requireJsonBound(body.layer1, 80000, "layer1");
      if (body.layer1.schema !== "fde-academy.layer1-eval.v1" || body.layer1.layer !== 1) {
        return badRequest("Layer 1 import requires schema fde-academy.layer1-eval.v1");
      }
      await sql("insert into eval_runs (id, learner_id, layer, payload_json) values ($1,$2,1,$3)", [
        newId("eval"),
        id,
        JSON.stringify(body.layer1),
      ]);
    }
    if (body.failure) {
      requireBound(body.failure.note, 2000, "failure note");
      if (!FAILURE_CLASSES[body.failure.class as keyof typeof FAILURE_CLASSES]) return badRequest("failure class must be A-F");
      await sql(
        "insert into analytics_events (id, learner_id, event_type, payload_json, simulated) values ($1,$2,'failure_classified',$3,false)",
        [newId("evt"), id, JSON.stringify(body.failure)],
      );
    }
    return json(await analyticsPayload(id));
  });
}
