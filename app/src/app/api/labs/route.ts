import { withLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { addEvidence, ensureLearner, logEvent } from "@/lib/learner";
import { loadCurriculum, IMPLEMENTED_LABS } from "@/lib/specs";
import { sql } from "@/lib/db";
import { newId } from "@/lib/ids";
import { requireJsonBound } from "@/lib/limits";

export const dynamic = "force-dynamic";

const LAB_META: Record<string, { path: string; competencies: string[]; commands: string[] }> = {
  "LAB-A": {
    path: "labs/lab-a-foundations",
    competencies: ["COMP-17", "COMP-06"],
    commands: [
      "bash labs/lab-a-foundations/scripts/init.sh",
      "bash labs/lab-a-foundations/scripts/test.sh --report",
      "bash labs/lab-a-foundations/scripts/reset.sh",
    ],
  },
  "LAB-C": {
    path: "labs/lab-c-api-integration",
    competencies: ["COMP-19", "COMP-12"],
    commands: [
      "bash labs/lab-c-api-integration/scripts/init.sh",
      "bash labs/lab-c-api-integration/scripts/test.sh --report",
      "bash labs/lab-c-api-integration/scripts/reset.sh",
    ],
  },
  "LAB-G": {
    path: "labs/lab-g-ai-evals",
    competencies: ["COMP-23", "COMP-08"],
    commands: [
      "bash labs/lab-g-ai-evals/scripts/init.sh",
      "bash labs/lab-g-ai-evals/scripts/test.sh --report",
      "python3 evals/harness/run_eval.py",
      "bash labs/lab-g-ai-evals/scripts/reset.sh",
    ],
  },
};

export async function GET(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const curriculum = await loadCurriculum();
    const reports = await sql("select id, lab_id, success, imported_at, report_json from lab_reports where learner_id = $1 order by imported_at desc", [id]);
    return json({
      tracks: curriculum.lab_tracks.map((track) => ({
        ...track,
        mvp_status: IMPLEMENTED_LABS.has(track.id) ? "implemented" : "planned",
        workspace: LAB_META[track.id] ?? null,
      })),
      reports,
      note: "The browser does not execute lab code. Run the local scripts and import the JSON test report. Imported reports are self-submitted and cannot establish independent mastery without reviewer verification.",
    });
  });
}

export async function POST(request: Request) {
  return withLearner(request, async (identity) => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const body = (await request.json()) as { report?: Record<string, unknown> };
    const report = body.report;
    requireJsonBound(report ?? {}, 80000, "report");
    if (!report || report.schema !== "fde-academy.lab-report.v1") {
      return badRequest("Import a JSON report with schema fde-academy.lab-report.v1 from a local lab script.");
    }
    const labId = String(report.lab_id ?? "");
    if (!IMPLEMENTED_LABS.has(labId)) return badRequest("Unknown or unimplemented lab_id");
    if (typeof report.success !== "boolean") return badRequest("report.success must be boolean");
    const success = report.success;
    const reportId = newId("lab");
    await sql(
      "insert into lab_reports (id, learner_id, lab_id, report_json, success) values ($1,$2,$3,$4,$5)",
      [reportId, id, labId, JSON.stringify(report), success],
    );
    await addEvidence({
      learnerId: id,
      kind: "lab_test_report",
      title: `${labId} imported test report`,
      provenance: String(report.source ?? "local lab verification script"),
      verificationStatus: success ? "unverified" : "failed",
      payload: report,
    });
    await logEvent(id, "lab_report_imported", { labId, success });
    return json({ imported: true, report_id: reportId, success, verification_status: success ? "unverified" : "failed", mastery_awarded: false });
  });
}
