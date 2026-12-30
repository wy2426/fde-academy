import { sql } from "./db";
import { loadFramework } from "./specs";
import { newId } from "./ids";
import { requireBound, requireJsonBound } from "./limits";

export class CapacityError extends Error {
  constructor() {
    super("capacity");
    this.name = "CapacityError";
  }
}

async function learnerCount(text: string, params: unknown[] = []): Promise<number> {
  const rows = await sql<{ n: string | number }>(text, params);
  return Number(rows[0]?.n ?? 0);
}

export async function ensureLearner(learnerId: string, displayName: string): Promise<void> {
  const existing = await sql<{ id: string }>("select id from learners where id = $1", [learnerId]);
  if (existing.length === 0) {
    const recent = await learnerCount(
      "select count(*) as n from learners where created_at > NOW() - interval '1 hour'",
    );
    const total = await learnerCount("select count(*) as n from learners");
    if (recent >= 80 || total >= 2000) throw new CapacityError();
    await sql("insert into learners (id, display_name) values ($1, $2) on conflict (id) do nothing", [learnerId, displayName]);
  }
  const framework = await loadFramework();
  const existingCount = await learnerCount("select count(*) as n from competency_state where learner_id = $1", [learnerId]);
  if (existingCount < framework.competencies.length) {
    const values = framework.competencies.map((_, index) => "($1,$" + (index + 2) + ",\'L0\',0)").join(",");
    if (values) await sql(`insert into competency_state (learner_id, competency_id, level, evidence_count) values ${values} on conflict (learner_id, competency_id) do nothing`, [learnerId, ...framework.competencies.map(comp => comp.id)]);
  }
}

export async function getLearner(learnerId: string) {
  const rows = await sql<{ id: string; display_name: string; daily_minutes: number }>(
    "select id, display_name, daily_minutes from learners where id = $1",
    [learnerId],
  );
  return rows[0] ?? null;
}

export async function setDailyMinutes(learnerId: string, minutes: number): Promise<void> {
  await sql("update learners set daily_minutes = $1, updated_at = NOW() where id = $2", [minutes, learnerId]);
}

export async function getCompetencyState(learnerId: string) {
  return sql<{ competency_id: string; level: string; evidence_count: number }>(
    "select competency_id, level, evidence_count from competency_state where learner_id = $1 order by competency_id",
    [learnerId],
  );
}

function levelRank(level: string): number {
  return Number(String(level).replace("L", "")) || 0;
}

export async function setCompetencyLevel(
  learnerId: string,
  competencyId: string,
  level: string,
  addEvidence: number,
): Promise<void> {
  const existing = await sql<{ level: string }>(
    "select level from competency_state where learner_id = $1 and competency_id = $2",
    [learnerId, competencyId],
  );
  const nextLevel =
    existing[0] && levelRank(existing[0].level) > levelRank(level) ? existing[0].level : level;
  await sql(
    `insert into competency_state (learner_id, competency_id, level, evidence_count, updated_at)
     values ($1, $2, $3, $4, NOW())
     on conflict (learner_id, competency_id) do update set
       level = excluded.level,
       evidence_count = competency_state.evidence_count + excluded.evidence_count,
       updated_at = NOW()`,
    [learnerId, competencyId, nextLevel, addEvidence],
  );
}

export async function addEvidence(input: {
  learnerId: string;
  kind: string;
  title: string;
  provenance: string;
  version?: string;
  verificationStatus: string;
  payload: unknown;
}): Promise<string> {
  requireBound(input.title, 200, "title");
  requireBound(input.provenance, 400, "provenance");
  requireBound(input.version ?? "1", 40, "version");
  requireJsonBound(input.payload, 20000, "payload");
  const evidenceRows = await learnerCount("select count(*) as n from evidence where learner_id = $1", [input.learnerId]);
  if (evidenceRows >= 300) throw new CapacityError();
  const id = newId("ev");
  await sql(
    `insert into evidence (id, learner_id, kind, title, provenance, version, verification_status, payload_json)
     values ($1,$2,$3,$4,$5,$6,$7,$8)`,
    [
      id,
      input.learnerId,
      input.kind,
      input.title,
      input.provenance,
      input.version ?? "1",
      input.verificationStatus,
      JSON.stringify(input.payload),
    ],
  );
  return id;
}

export async function logEvent(
  learnerId: string,
  eventType: string,
  payload: unknown,
  simulated = false,
): Promise<void> {
  await sql(
    "insert into analytics_events (id, learner_id, event_type, payload_json, simulated) values ($1,$2,$3,$4,$5)",
    [newId("evt"), learnerId, eventType, JSON.stringify(payload), simulated],
  );
}

export async function loggedMinutes(learnerId: string): Promise<number> {
  const rows = await sql<{ total: string | number | null }>(
    "select coalesce(sum(minutes),0) as total from learning_sessions where learner_id = $1",
    [learnerId],
  );
  return Number(rows[0]?.total ?? 0);
}

export async function evidenceCount(learnerId: string): Promise<number> {
  const rows = await sql<{ total: string | number }>(
    "select count(*) as total from evidence where learner_id = $1 and verification_status = 'verified'",
    [learnerId],
  );
  return Number(rows[0]?.total ?? 0);
}
