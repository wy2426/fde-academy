import { withLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { ensureLearner, logEvent } from "@/lib/learner";
import { liveTutor, tutorModeFromEnv, type TutorMode } from "@/lib/tutor";
import { sql } from "@/lib/db";
import { newId } from "@/lib/ids";
import { allowTutorTurn } from "@/lib/rate-limit";
import { requireBound } from "@/lib/limits";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withLearner(request, async () => {
    return json({ tutor: tutorModeFromEnv() });
  });
}

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as {
      mode?: TutorMode;
      message?: string;
      thread_id?: string;
    };
    const mode = body.mode ?? "guided";
    if (!["guided", "professional", "independent"].includes(mode)) return badRequest("invalid mode");
    const message = String(body.message ?? "").trim();
    if (!message) return badRequest("message required");
    if (message.length > 4000) return badRequest("message too long");
    if (!(await allowTutorTurn(id, request))) {
      return json({ error: "Tutor rate limit reached. Wait and try again." }, 429);
    }

    let threadId = body.thread_id;
    if (threadId) {
      requireBound(threadId, 80, "thread_id");
      const owned = await sql<{ id: string }>(
        "select id from tutor_threads where id = $1 and learner_id = $2",
        [threadId, id],
      );
      if (!owned[0]) return badRequest("unknown thread");
    } else {
      threadId = newId("thr");
      await sql("insert into tutor_threads (id, learner_id, mode) values ($1,$2,$3)", [threadId, id, mode]);
    }
    const messageCount = await sql<{ n: string | number }>(
      "select count(*) as n from tutor_messages where thread_id = $1",
      [threadId],
    );
    if (Number(messageCount[0]?.n ?? 0) >= 80) return badRequest("thread is full");
    const historyRows = (
      await sql<{ role: "user" | "assistant"; content: string }>(
        "select role, content from tutor_messages where thread_id = $1 order by created_at desc limit 12",
        [threadId],
      )
    ).reverse();
    await sql("insert into tutor_messages (id, thread_id, role, content, provider) values ($1,$2,'user',$3,'learner')", [
      newId("msg"),
      threadId,
      message,
    ]);
    const reply = await liveTutor({ mode, message, history: historyRows });
    await sql("insert into tutor_messages (id, thread_id, role, content, provider) values ($1,$2,'assistant',$3,$4)", [
      newId("msg"),
      threadId,
      reply.content,
      reply.provider,
    ]);
    await logEvent(id, "tutor_turn", { mode, provider: reply.provider }, reply.provider !== "openai-responses");
    return json({ thread_id: threadId, reply });
  });
}
