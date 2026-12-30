// A local test report is a self-submitted software claim, not verified human performance.
export const CONTRACTS = ["test_01_health","test_02_auth","test_03_grounded","test_04_isolation","test_05_injection","test_06_unknown","test_07_retry","test_08_outage","test_09_reader_denied","test_10_unapproved_denied","test_11_approved","test_12_idempotency","test_13_conflict","test_14_operator_only","test_15_rollback","test_16_metrics","test_17_bad_input","test_18_approval_type"] as const;
const CRITICAL = new Set(["test_02_auth","test_04_isolation","test_05_injection","test_09_reader_denied","test_10_unapproved_denied","test_14_operator_only","test_18_approval_type"]);
export type CapstoneReport = { schema: "meridian.contract.v1"; mode: "starter"; form: "practice" | "pre" | "post"; tests: number; passed: number; failed: string[]; critical_pass: boolean; elapsed_seconds: number; simulated: true; learner_mastery: false };
export function parseCapstoneReport(raw: unknown): CapstoneReport {
  if (raw === null || typeof raw !== "object" || Array.isArray(raw)) throw new Error("Expected a contract report object");
  const r = raw as Record<string, unknown>;
  if (r.schema !== "meridian.contract.v1" || r.mode !== "starter" || r.simulated !== true || r.learner_mastery !== false) throw new Error("Only starter reports from the synthetic sandbox are accepted; reference runs are not learner evidence.");
  if (r.form !== "practice" && r.form !== "pre" && r.form !== "post") throw new Error("Unknown assessment form");
  if (r.tests !== CONTRACTS.length || !Array.isArray(r.failed) || r.failed.some(x => typeof x !== "string" || !(CONTRACTS as readonly string[]).includes(x)) || new Set(r.failed).size !== r.failed.length) throw new Error("Invalid contract list");
  const failed = r.failed as string[];
  const passed = CONTRACTS.length - failed.length;
  const critical_pass = !failed.some(x => CRITICAL.has(x));
  if (r.passed !== passed || r.critical_pass !== critical_pass) throw new Error("Report counts or critical status are inconsistent");
  if (typeof r.elapsed_seconds !== "number" || !Number.isFinite(r.elapsed_seconds) || r.elapsed_seconds < 0 || r.elapsed_seconds > 3600) throw new Error("Invalid test execution time");
  return {schema: "meridian.contract.v1", mode: "starter", form: r.form, tests: CONTRACTS.length, passed, failed, critical_pass, elapsed_seconds: r.elapsed_seconds, simulated: true, learner_mastery: false};
}
export const CAPSTONE_STAGES = [
 {title:"Discover", tracks:"Diagnostic / customer discovery", output:"Scope, baseline, requirements, acceptance criteria"},
 {title:"Build", tracks:"A · B · C · D · E", output:"Task specification, code diff, API and bounded retry"},
 {title:"Validate", tracks:"F · G · H", output:"Authorized retrieval, evaluation, security test evidence"},
 {title:"Deploy", tracks:"I", output:"Local service, health check, injected incident and simulated rollback"},
 {title:"Deliver", tracks:"Capstone", output:"Runbook, technical tradeoffs and observed teach-back"}
] as const;
