import { withLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { ensureLearner } from "@/lib/learner";
import { loadCurriculum, loadTraceability } from "@/lib/specs";
import { sql } from "@/lib/db";
import { newId } from "@/lib/ids";
import { requireBound } from "@/lib/limits";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const [trace, curriculum, feedback] = await Promise.all([
      loadTraceability(),
      loadCurriculum(),
      sql("select * from curriculum_feedback where learner_id = $1 order by created_at desc", [id]),
    ]);
    return json({
      traceability_rows: trace.length,
      traceability: trace,
      work_packages: curriculum.work_packages,
      lab_tracks: curriculum.lab_tracks,
      feedback,
      defect_classes: {
        technical: "Lab, code, environment, or platform defect",
        instructional: "Objective, explanation, sequence, or assessment design defect",
      },
    });
  });
}

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as {
      defect_class?: string;
      target?: string;
      summary?: string;
      details?: string;
    };
    if (body.defect_class !== "technical" && body.defect_class !== "instructional") {
      return badRequest("defect_class must be technical or instructional");
    }
    if (!body.target || !body.summary) return badRequest("target and summary required");
    requireBound(body.target, 200, "target");
    requireBound(body.summary, 500, "summary");
    requireBound(body.details ?? "", 4000, "details");
    const feedbackId = newId("fb");
    await sql(
      `insert into curriculum_feedback (id, learner_id, defect_class, target, summary, details)
       values ($1,$2,$3,$4,$5,$6)`,
      [feedbackId, id, body.defect_class, body.target, body.summary, body.details ?? ""],
    );
    return json({ id: feedbackId });
  });
}
