import { withLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { ensureLearner } from "@/lib/learner";
import { sql } from "@/lib/db";
import { newId } from "@/lib/ids";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as { minutes?: number; activity?: string };
    const minutes = Number(body.minutes ?? 0);
    if (!Number.isFinite(minutes) || minutes <= 0 || minutes > 480) return badRequest("minutes must be 1-480");
    const activity = String(body.activity ?? "study");
    if (activity.length > 80) return badRequest("activity is too long");
    const sessionId = newId("ses");
    await sql(
      "insert into learning_sessions (id, learner_id, ended_at, minutes, activity) values ($1,$2,NOW(),$3,$4)",
      [sessionId, id, Math.round(minutes), activity],
    );
    return json({ id: sessionId, minutes: Math.round(minutes) });
  });
}
