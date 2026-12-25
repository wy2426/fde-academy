import { withLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { ensureLearner, getCompetencyState, getLearner, setDailyMinutes } from "@/lib/learner";
import { generatePathway } from "@/lib/pathway";
import { loadCurriculum, loadFramework } from "@/lib/specs";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

async function pathwayPayload(id: string) {
  const framework = await loadFramework();
  const curriculum = await loadCurriculum();
  const learner = await getLearner(id);
  const state = await getCompetencyState(id);
  const levels = Object.fromEntries(state.map((row) => [row.competency_id, row.level]));
  const pathway = generatePathway(framework, curriculum, levels, learner?.daily_minutes ?? 60);
  const progress = await sql("select module_id, status, skipped from module_progress where learner_id = $1", [id]);
  return { pathway, progress, daily_minutes: learner?.daily_minutes ?? 60 };
}

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    return json(await pathwayPayload(id));
  });
}

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as {
      daily_minutes?: number;
      skip_module_id?: string;
      revisit_module_id?: string;
    };
    if (body.daily_minutes) {
      if (body.daily_minutes < 15 || body.daily_minutes > 480) return badRequest("daily_minutes must be 15-480");
      await setDailyMinutes(id, body.daily_minutes);
    }
    if (body.skip_module_id) {
      const framework = await loadFramework();
      const curriculum = await loadCurriculum();
      const learner = await getLearner(id);
      const state = await getCompetencyState(id);
      const levels = Object.fromEntries(state.map((row) => [row.competency_id, row.level]));
      const pathway = generatePathway(framework, curriculum, levels, learner?.daily_minutes ?? 60);
      const mod = pathway.modules.find((row) => row.module_id === body.skip_module_id);
      if (!mod?.skippable) return badRequest("Skipping requires demonstrated mastery (>= L3) and satisfied prerequisites.");
      await sql(
        `insert into module_progress (learner_id, module_id, status, skipped, updated_at)
         values ($1,$2,'skipped', true, NOW())
         on conflict (learner_id, module_id) do update set status = 'skipped', skipped = true, updated_at = NOW()`,
        [id, body.skip_module_id],
      );
    }
    if (body.revisit_module_id) {
      await sql(
        `insert into module_progress (learner_id, module_id, status, skipped, updated_at)
         values ($1,$2,'in_progress', false, NOW())
         on conflict (learner_id, module_id) do update set status = 'in_progress', skipped = false, updated_at = NOW()`,
        [id, body.revisit_module_id],
      );
    }
    return json(await pathwayPayload(id));
  });
}
