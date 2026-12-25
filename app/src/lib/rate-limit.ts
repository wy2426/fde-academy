import { sql } from "./db";
import { newId } from "./ids";
import { clientAddress } from "./limits";

const PER_LEARNER_LIMIT = 30;
const PER_ADDRESS_LIMIT = 20;
const GLOBAL_LIMIT = 60;

async function count(text: string, params: unknown[] = []): Promise<number> {
  const rows = await sql<{ n: string | number }>(text, params);
  return Number(rows[0]?.n ?? 0);
}

export async function allowTutorTurn(learnerId: string, request: Request): Promise<boolean> {
  await sql(
    "create table if not exists request_counters (id text primary key, bucket text not null, subject text not null, created_at timestamptz not null default now())",
  );
  const address = clientAddress(request);
  const [learnerCount, globalCount, addressCount] = await Promise.all([
    count(
      `select count(*) as n from tutor_messages m
       join tutor_threads t on t.id = m.thread_id
       where m.role = 'user' and t.learner_id = $1 and m.created_at > NOW() - interval '1 hour'`,
      [learnerId],
    ),
    count(`select count(*) as n from tutor_messages where role = 'user' and created_at > NOW() - interval '1 hour'`),
    count(
      `select count(*) as n from request_counters
       where bucket = 'tutor' and subject = $1 and created_at > NOW() - interval '1 hour'`,
      [address],
    ),
  ]);
  if (learnerCount >= PER_LEARNER_LIMIT || globalCount >= GLOBAL_LIMIT || addressCount >= PER_ADDRESS_LIMIT) {
    return false;
  }
  await sql("insert into request_counters (id, bucket, subject) values ($1, 'tutor', $2)", [newId("rc"), address]);
  return true;
}
