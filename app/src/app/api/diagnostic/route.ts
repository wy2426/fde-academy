import { withLearner, learnerId } from "@/lib/auth";
import { DIAGNOSTIC_ITEMS, scoreItem } from "@/lib/diagnostic-bank";
import { json, badRequest } from "@/lib/http";
import { newId } from "@/lib/ids";
import {
  addEvidence,
  ensureLearner,
  getLearner,
  logEvent,
  setCompetencyLevel,
} from "@/lib/learner";
import { generatePathway, scoreByCompetency } from "@/lib/pathway";
import { loadCurriculum, loadFramework } from "@/lib/specs";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const attempts = await sql(
      "select id, started_at, submitted_at, status, score_json, pathway_json from diagnostic_attempts where learner_id = $1 order by started_at desc",
      [id],
    );
    return json({
      items: DIAGNOSTIC_ITEMS.map((item) => ({
        id: item.id,
        competency_ids: item.competency_ids,
        topic: item.topic,
        prompt: item.prompt,
        kind: item.kind,
        choices: item.choices,
      })),
      attempts,
      note: "Items are scored practical exercises. Self-reported familiarity is not accepted. Reference answers are withheld until submission.",
    });
  });
}

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as { answers?: Record<string, string>; daily_minutes?: number };
    if (!body.answers || typeof body.answers !== "object") return badRequest("answers required");

    const attemptId = newId("diag");
    await sql("insert into diagnostic_attempts (id, learner_id, status) values ($1,$2,'in_progress')", [attemptId, id]);

    const itemScores = [];
    for (const item of DIAGNOSTIC_ITEMS) {
      const response = String(body.answers[item.id] ?? "");
      if (response.length > 2000) return badRequest("answer is too long");
      const scored = scoreItem(item, response);
      itemScores.push({
        item_id: item.id,
        competency_ids: item.competency_ids,
        score: scored.score,
        max: scored.max,
        response,
      });
      await sql(
        `insert into diagnostic_answers (id, attempt_id, item_id, response_json, score, max_score, competency_ids)
         values ($1,$2,$3,$4,$5,$6,$7)`,
        [newId("da"), attemptId, item.id, JSON.stringify({ response }), scored.score, scored.max, item.competency_ids.join(",")],
      );
    }

    const framework = await loadFramework();
    const curriculum = await loadCurriculum();
    const competencyScores = scoreByCompetency(framework, itemScores);
    const levels: Record<string, string> = {};
    for (const row of competencyScores) {
      levels[row.competency_id] = row.level;
      if (row.total > 0) {
        await setCompetencyLevel(id, row.competency_id, row.level, 1);
      }
    }
    const learner = await getLearner(id);
    const daily = body.daily_minutes ?? learner?.daily_minutes ?? 60;
    if (body.daily_minutes) {
      await sql("update learners set daily_minutes = $1, updated_at = NOW() where id = $2", [daily, id]);
    }
    const pathway = generatePathway(framework, curriculum, levels, daily);
    const total = itemScores.reduce((sum, row) => sum + row.score, 0);
    const max = itemScores.reduce((sum, row) => sum + row.max, 0);
    const score = { total, max, ratio: max ? total / max : 0, competencies: competencyScores };
    await sql(
      "update diagnostic_attempts set status = 'submitted', submitted_at = NOW(), score_json = $1, pathway_json = $2 where id = $3",
      [JSON.stringify(score), JSON.stringify(pathway), attemptId],
    );
    await addEvidence({
      learnerId: id,
      kind: "assessment_result",
      title: `Diagnostic attempt ${attemptId}`,
      provenance: "FDE Academy diagnostic scorer",
      verificationStatus: "verified",
      payload: { attemptId, score },
    });
    await logEvent(id, "diagnostic_submitted", { attemptId, total, max });
    return json({
      attempt_id: attemptId,
      score,
      pathway,
      explanations: DIAGNOSTIC_ITEMS.map((item) => ({
        id: item.id,
        correct: scoreItem(item, String(body.answers?.[item.id] ?? "")).score === 1,
        explanation: item.explanation,
      })),
    });
  });
}
