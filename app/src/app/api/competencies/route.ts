import { requireLearner, learnerId } from "@/lib/auth";
import { json } from "@/lib/http";
import { ensureLearner, getCompetencyState } from "@/lib/learner";
import { loadCurriculum, loadFramework } from "@/lib/specs";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireLearner(request);
  if (identity instanceof Response) return identity;
  const id = learnerId(identity);
  await ensureLearner(id, identity.name || "Learner");
  const framework = await loadFramework();
  const curriculum = await loadCurriculum();
  const state = await getCompetencyState(id);
  const evidence = await sql(
    "select id, kind, title, verification_status, created_at from evidence where learner_id = $1 order by created_at desc",
    [id],
  );
  const byId = Object.fromEntries(state.map((row) => [row.competency_id, row]));
  return json({
    levels: framework.levels,
    competencies: framework.competencies.map((comp) => ({
      ...comp,
      mastery: byId[comp.id] ?? { level: "L0", evidence_count: 0 },
      labs: curriculum.lab_tracks.filter((track) => track.competencies.includes(comp.id)).map((track) => track.id),
      remaining_gap: (byId[comp.id]?.level ?? "L0") < "L3",
    })),
    evidence,
  });
}
