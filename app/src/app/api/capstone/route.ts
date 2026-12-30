import { withLearner, learnerId } from "@/lib/auth";
import { json, badRequest } from "@/lib/http";
import { addEvidence, ensureLearner, logEvent } from "@/lib/learner";
import { sql } from "@/lib/db";
import { parseCapstoneReport } from "@/lib/capstone-report";
import { requireJsonBound } from "@/lib/limits";
export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export async function GET(request: Request) {
  return withLearner(request, async identity => {
    const id = learnerId(identity);
    await ensureLearner(id, identity.name || "Learner");
    const records = await sql("select id, title, verification_status, created_at, payload_json from evidence where learner_id = $1 and kind = 'capstone_report' order by created_at desc limit 100", [id]);
    return json({records, verified_human_performance: false});
  });
}
export async function POST(request: Request) {
  return withLearner(request, async identity => {
    const id = learnerId(identity);
    let input: { report?: unknown; assistance?: unknown; commit?: unknown };
    try {
      const raw = await request.text();
      if (raw.length > 12000) return badRequest("Report too large");
      input = JSON.parse(raw);
      if (!input || typeof input !== "object" || Array.isArray(input)) return badRequest("Invalid submission");
    } catch { return badRequest("Invalid JSON"); }
    requireJsonBound(input.report, 8000, "report");
    let report;
    try { report = parseCapstoneReport(input.report); } catch (error) { return badRequest(error instanceof Error ? error.message : "Invalid report"); }
    if (input.assistance !== "unaided" && input.assistance !== "AI-assisted" && input.assistance !== "facilitator-assisted") return badRequest("Record assistance mode");
    const commit = input.commit ?? "";
    if (typeof commit !== "string" || (commit !== "" && !/^[0-9a-f]{7,64}$/i.test(commit))) return badRequest("Optional commit must be a hexadecimal Git revision");
    await ensureLearner(id, identity.name || "Learner");
    const evidenceId = await addEvidence({ learnerId:id, kind:"capstone_report", title:`Meridian ${report.form} — ${report.passed}/${report.tests} contract tests (self-submitted)`, provenance:"Learner-imported local synthetic contract report", version:"0.1", verificationStatus:"unverified", payload:{report, assistance:input.assistance, commit, reviewer_verified:false, learner_mastery:false} });
    await logEvent(id, "capstone_report_imported", {evidenceId, form:report.form, passed:report.passed, tests:report.tests, critical_pass:report.critical_pass, assistance:input.assistance, reviewer_verified:false}, true);
    return json({ id:evidenceId, verification_status:"unverified", mastery_awarded:false });
  });
}
