import { withLearner, learnerId } from "@/lib/auth";
import { ensureLearner } from "@/lib/learner";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const url = new URL(request.url);
    const format = url.searchParams.get("format") ?? "json";
    const events = await sql<{ event_type: string; simulated: boolean; created_at: string; payload_json: string }>(
      "select event_type, simulated, created_at, payload_json from analytics_events where learner_id = $1 order by created_at asc",
      [id],
    );
    if (format === "csv") {
      const header = "event_type,simulated,created_at,payload_json";
      const lines = events.map((row) =>
        [row.event_type, String(row.simulated), row.created_at, JSON.stringify(row.payload_json)].join(","),
      );
      return new Response([header, ...lines].join("\n"), {
        headers: {
          "content-type": "text/csv; charset=utf-8",
          "cache-control": "private, no-store",
          "content-disposition": "attachment; filename=fde-academy-analytics.csv",
        },
      });
    }
    return Response.json(
      { learner_id: id, exported_at: new Date().toISOString(), events },
      { headers: { "cache-control": "private, no-store" } },
    );
  });
}
