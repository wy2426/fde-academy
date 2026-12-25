import { withLearner, learnerId } from "@/lib/auth";
import { json } from "@/lib/http";
import {
  ensureLearner,
  evidenceCount,
  getCompetencyState,
  getLearner,
  loggedMinutes,
} from "@/lib/learner";
import { loadCurriculum, loadFramework, IMPLEMENTED_LABS, PLANNED_LABS } from "@/lib/specs";
import { sql } from "@/lib/db";
import { tutorModeFromEnv } from "@/lib/tutor";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.kind === "person" ? identity.name || "Learner" : identity.name || "Service");
    const [framework, curriculum, learner, competencies, minutes, evidence] = await Promise.all([
      loadFramework(),
      loadCurriculum(),
      getLearner(id),
      getCompetencyState(id),
      loggedMinutes(id),
      evidenceCount(id),
    ]);
    const latestDiagnostic = await sql<{ id: string; status: string; submitted_at: string | null }>(
      "select id, status, submitted_at from diagnostic_attempts where learner_id = $1 order by started_at desc limit 1",
      [id],
    );
    const blockers = competencies.filter((row) => row.level === "L0").slice(0, 5);
    const nextAssessment = latestDiagnostic[0]?.status === "submitted" ? "ASSESS-LABA" : "ASSESS-DIAG-01";
    const recommended =
      latestDiagnostic[0]?.status === "submitted"
        ? "Continue the personalized pathway from remaining L0/L1 competencies."
        : "Complete the baseline diagnostic. A fresh learner starts at L0 with 0 verified evidence.";
    return json({
      disclaimer:
        "FDE Academy is an independent educational project inspired by public OpenAI job descriptions. It is not an official OpenAI onboarding program, internal curriculum, partnership, or certification.",
      viewer: {
        name: identity.kind === "person" ? identity.name : identity.name,
        simulated_local_viewer: identity.simulated,
      },
      learner,
      mastery: competencies,
      levels: framework.levels,
      logged_minutes: minutes,
      verified_evidence_count: evidence,
      diagnostic: latestDiagnostic[0] ?? null,
      recommended_mission: recommended,
      current_objective: recommended,
      blockers: blockers.map((row) => row.competency_id),
      next_assessment: nextAssessment,
      curriculum_progress: {
        competencies_total: framework.competencies.length,
        competencies_at_l3_or_higher: competencies.filter((row) => ["L3", "L4", "L5"].includes(row.level)).length,
        implemented_labs: [...IMPLEMENTED_LABS],
        planned_labs: [...PLANNED_LABS],
      },
      lab_tracks: curriculum.lab_tracks.map((track) => ({
        ...track,
        mvp_status: IMPLEMENTED_LABS.has(track.id) ? "implemented" : "planned",
      })),
      tutor: tutorModeFromEnv(),
    });
  });
}
