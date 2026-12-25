const WINDOW_MS = 60 * 60 * 1000;
const PER_LEARNER_LIMIT = 30;
const GLOBAL_LIMIT = 200;

const learnerHits = new Map<string, number[]>();
const globalHits: number[] = [];

function recent(stamps: number[], now: number): number[] {
  return stamps.filter((stamp) => now - stamp < WINDOW_MS);
}

export function allowTutorTurn(learnerId: string): boolean {
  const now = Date.now();
  const nextGlobal = recent(globalHits, now);
  globalHits.length = 0;
  globalHits.push(...nextGlobal);
  if (globalHits.length >= GLOBAL_LIMIT) return false;

  const nextLearner = recent(learnerHits.get(learnerId) ?? [], now);
  if (nextLearner.length >= PER_LEARNER_LIMIT) {
    learnerHits.set(learnerId, nextLearner);
    return false;
  }
  nextLearner.push(now);
  learnerHits.set(learnerId, nextLearner);
  globalHits.push(now);
  return true;
}
