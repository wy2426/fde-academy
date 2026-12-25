import { withLearner, learnerId } from "@/lib/auth";
import { json } from "@/lib/http";
import { ensureLearner, getCompetencyState, evidenceCount, loggedMinutes } from "@/lib/learner";
import { loadFramework } from "@/lib/specs";
import { sql } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const framework = await loadFramework();
    const mastery = await getCompetencyState(id);
    const evidence = await sql<{ kind: string; title: string; provenance: string; verification_status: string; created_at: string }>(
      "select kind, title, provenance, verification_status, created_at from evidence where learner_id = $1 order by created_at asc",
      [id],
    );
    const deliverables = await sql<{ deliverable_key: string; content: string }>(
      "select deliverable_key, content from capstone_deliverables where learner_id = $1",
      [id],
    );
    const minutes = await loggedMinutes(id);
    const verified = await evidenceCount(id);
    const learnerWork = evidence.filter((row) => !/ai-generated|tutor/i.test(row.provenance));
    const aiWork = evidence.filter((row) => /ai-generated|tutor/i.test(row.provenance));
    const reviewerVerified = evidence.filter((row) => row.verification_status === "verified");
    const readiness = {
      demonstrated: mastery.filter((row) => ["L3", "L4", "L5"].includes(row.level)).map((row) => row.competency_id),
      remaining_gaps: mastery.filter((row) => !["L3", "L4", "L5"].includes(row.level)).map((row) => `${row.competency_id}:${row.level}`),
      experience_caveat:
        "FDE-Q1 asks for 5+ years of engineering or technical deployment experience including customer-facing work. Completing FDE Academy does not replace that experience. Simulation evidence is not real client experience.",
      credential_label: "Project-issued learning record. NOT an OpenAI credential, certification, or official program result.",
    };
    const markdown = [
      "# FDE Academy evidence-backed case study",
      "",
      readiness.credential_label,
      "",
      "## Learner work",
      ...learnerWork.map((row) => `- ${row.created_at}: ${row.kind} — ${row.title} (${row.verification_status})`),
      "",
      "## AI-generated or tutor-associated work",
      ...(aiWork.length ? aiWork.map((row) => `- ${row.title}`) : ["- None recorded"]),
      "",
      "## Reviewer-verified work",
      ...reviewerVerified.map((row) => `- ${row.title} (${row.provenance})`),
      "",
      "## Capstone deliverables (simulated Meridian engagement)",
      ...deliverables.map((row) => `### ${row.deliverable_key}\n\n${row.content || "_empty_"}`),
      "",
      "## Readiness",
      `- Verified evidence count: ${verified}`,
      `- Logged learning minutes: ${minutes}`,
      `- Demonstrated L3+: ${readiness.demonstrated.join(", ") || "none"}`,
      `- Remaining gaps: ${readiness.remaining_gaps.join(", ")}`,
      "",
      readiness.experience_caveat,
    ].join("\n");
    return json({
      markdown,
      json: {
        mastery,
        evidence,
        deliverables,
        readiness,
        metrics_policy: "Zero fabricated metrics. Counts come from persisted learner records only.",
      },
      framework_version: framework.version,
    });
  });
}
