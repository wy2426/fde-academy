import test from "node:test";
import assert from "node:assert/strict";
import { DIAGNOSTIC_ITEMS, scoreItem } from "../../app/src/lib/diagnostic-bank.ts";
import { parseCsv } from "../../app/src/lib/csv.ts";
import { generatePathway, scoreByCompetency } from "../../app/src/lib/pathway.ts";
import { readFileSync } from "node:fs";
import path from "node:path";

const root = path.resolve(import.meta.dirname, "../..");

test("diagnostic items are practical and scored, not self-report", () => {
  assert.ok(DIAGNOSTIC_ITEMS.length >= 8);
  const topics = new Set(DIAGNOSTIC_ITEMS.map((item) => item.topic));
  assert.ok(topics.has("Code debugging"));
  assert.ok(topics.has("HTTP/API/JSON"));
  assert.ok(topics.has("SQL/system design"));
  assert.ok([...topics].some((topic) => topic.includes("AI eval")));
});

test("correct diagnostic answers score 1", () => {
  for (const item of DIAGNOSTIC_ITEMS) {
    const scored = scoreItem(item, item.answer);
    assert.equal(scored.score, 1, item.id);
  }
});

test("incorrect diagnostic answers score 0", () => {
  const item = DIAGNOSTIC_ITEMS[0];
  assert.equal(scoreItem(item, "not the answer").score, 0);
});

test("traceability csv has 56 rows", () => {
  const rows = parseCsv(readFileSync(path.join(root, "REQUIREMENTS_TRACEABILITY.csv"), "utf8"));
  assert.equal(rows.length, 56);
});

test("fresh competency scores stay L0 when unattempted", () => {
  const framework = JSON.parse(readFileSync(path.join(root, "COMPETENCY_FRAMEWORK.json"), "utf8"));
  const scores = scoreByCompetency(framework, []);
  assert.equal(scores.length, 25);
  assert.ok(scores.every((row) => row.level === "L0"));
});

test("pathway skip requires L3 and prerequisites", () => {
  const framework = JSON.parse(readFileSync(path.join(root, "COMPETENCY_FRAMEWORK.json"), "utf8"));
  const curriculum = JSON.parse(readFileSync(path.join(root, "CURRICULUM_MAP.json"), "utf8"));
  const levels: Record<string, string> = {};
  for (const comp of framework.competencies) levels[comp.id] = "L0";
  levels["COMP-17"] = "L3";
  const pathway = generatePathway(framework, curriculum, levels, 60);
  const foundations = pathway.modules.find((mod) => mod.competency_id === "COMP-17");
  const debugging = pathway.modules.find((mod) => mod.competency_id === "COMP-06");
  assert.equal(foundations?.skippable, true);
  assert.equal(debugging?.skippable, false);
});
