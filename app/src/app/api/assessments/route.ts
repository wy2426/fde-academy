import { withLearner, learnerId } from "@/lib/auth";
import { ASSESSMENTS, FORMATIVE_ITEMS, type AssessmentMode } from "@/lib/assessments";
import { json, badRequest } from "@/lib/http";
import { addEvidence, ensureLearner, logEvent } from "@/lib/learner";
import { sql } from "@/lib/db";
import { newId } from "@/lib/ids";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const attempts = await sql(
      "select id, assessment_id, mode, assistance_json, score_json, submitted_at from assessment_attempts where learner_id = $1 order by submitted_at desc",
      [id],
    );
    return json({
      assessments: ASSESSMENTS,
      formative_items: FORMATIVE_ITEMS,
      attempts,
      modes: [
        { id: "guided", name: "Guided Practice", assistance: "Hints and tutor help allowed" },
        { id: "professional", name: "Professional AI-Assisted Execution", assistance: "AI allowed; must disclose and verify" },
        { id: "independent", name: "Independent Understanding Assessment", assistance: "No solutions, no tutor answers" },
      ],
      note: "Reference solutions are stored separately from active assessments and are not returned by this API.",
    });
  });
}

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as {
      assessment_id?: string;
      mode?: AssessmentMode;
      assistance?: Record<string, unknown>;
      answers?: Record<string, string>;
    };
    const assessment = ASSESSMENTS.find((row) => row.id === body.assessment_id);
    if (!assessment) return badRequest("unknown assessment_id");
    const mode = body.mode ?? "independent";
    if (!assessment.modes.includes(mode)) return badRequest("mode not allowed for this assessment");
    if (body.assistance && JSON.stringify(body.assistance).length > 2000) return badRequest("assistance is too large");
    if (mode === "independent" && body.assistance && (body.assistance as { used_ai?: boolean }).used_ai) {
      return badRequest("Independent Understanding Assessment cannot record AI assistance as allowed.");
    }
    const answers = body.answers ?? {};
    if (Object.keys(answers).length > 20) return badRequest("too many answers");
    for (const value of Object.values(answers)) {
      if (String(value).length > 8000) return badRequest("answer is too long");
    }
    const text = Object.values(answers).join(" ").toLowerCase();
    const rubricHits = [
      text.includes("approv") || text.includes("safety") || text.includes("revers"),
      text.includes("demo") || text.includes("sponsor") || text.includes("security"),
      text.length > 40,
    ];
    const score = {
      rubric_hits: rubricHits.filter(Boolean).length,
      rubric_max: rubricHits.length,
      mode,
      assistance: body.assistance ?? { used_ai: false, hints: false },
    };
    const attemptId = newId("as");
    await sql(
      `insert into assessment_attempts (id, learner_id, assessment_id, mode, assistance_json, answers_json, score_json)
       values ($1,$2,$3,$4,$5,$6,$7)`,
      [attemptId, id, assessment.id, mode, JSON.stringify(score.assistance), JSON.stringify(answers), JSON.stringify(score)],
    );
    await addEvidence({
      learnerId: id,
      kind: "assessment_result",
      title: `${assessment.id} (${mode})`,
      provenance: "FDE Academy assessment center",
      verificationStatus: "recorded",
      payload: { attemptId, score },
    });
    await logEvent(id, "assessment_submitted", { assessment_id: assessment.id, mode });
    return json({ attempt_id: attemptId, score });
  });
}
