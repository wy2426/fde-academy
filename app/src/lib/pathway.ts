import type { Competency, CurriculumMap, Framework } from "./specs";

export type CompetencyScore = {
  competency_id: string;
  correct: number;
  total: number;
  ratio: number;
  level: string;
};

export function levelFromRatio(ratio: number, attempted: boolean): string {
  if (!attempted) return "L0";
  if (ratio >= 1) return "L3";
  if (ratio >= 0.75) return "L2";
  if (ratio > 0) return "L1";
  return "L1";
}

export function scoreByCompetency(
  framework: Framework,
  itemScores: { competency_ids: string[]; score: number; max: number }[],
): CompetencyScore[] {
  return framework.competencies.map((comp) => {
    const relevant = itemScores.filter((row) => row.competency_ids.includes(comp.id));
    const correct = relevant.reduce((sum, row) => sum + row.score, 0);
    const total = relevant.reduce((sum, row) => sum + row.max, 0);
    const attempted = total > 0;
    const ratio = attempted ? correct / total : 0;
    return {
      competency_id: comp.id,
      correct,
      total,
      ratio,
      level: attempted ? levelFromRatio(ratio, true) : "L0",
    };
  });
}

function levelRank(level: string): number {
  return Number(level.replace("L", "")) || 0;
}

export function generatePathway(
  framework: Framework,
  curriculum: CurriculumMap,
  levels: Record<string, string>,
  dailyMinutes: number,
) {
  const ordered = topological(framework.competencies);
  const modules = ordered.map((comp, index) => {
    const level = levels[comp.id] ?? "L0";
    const prereqGaps = comp.prerequisites.filter((pre) => levelRank(levels[pre] ?? "L0") < 3);
    const skippable = levelRank(level) >= 3 && prereqGaps.length === 0;
    return {
      module_id: `MOD-${comp.id}`,
      competency_id: comp.id,
      title: comp.title,
      sequence: index + 1,
      current_level: level,
      skippable,
      skip_reason: skippable
        ? "Diagnostic or independent evidence shows >= L3 and prerequisites are met."
        : prereqGaps.length
          ? `Prerequisite gaps: ${prereqGaps.join(", ")}`
          : "Mastery not yet demonstrated.",
      recommended: !skippable,
    };
  });
  const remaining = modules.filter((m) => m.recommended).length;
  const weeklyHours = (dailyMinutes * 7) / 60;
  const estimatedHours = remaining * 3;
  const estimatedWeeks = weeklyHours > 0 ? Math.ceil(estimatedHours / weeklyHours) : null;
  return {
    generated_from: "diagnostic_or_current_mastery",
    daily_minutes: dailyMinutes,
    remaining_modules: remaining,
    estimated_hours_planning_assumption: estimatedHours,
    estimated_weeks_planning_assumption: estimatedWeeks,
    note: "Estimates are planning assumptions, not measurements. Progression is mastery-based.",
    weeks_guidance: curriculum.pathway_90_day.weeks,
    modules,
  };
}

function topological(competencies: Competency[]): Competency[] {
  const byId = new Map(competencies.map((c) => [c.id, c]));
  const seen = new Set<string>();
  const out: Competency[] = [];
  function visit(id: string) {
    if (seen.has(id)) return;
    seen.add(id);
    const node = byId.get(id);
    if (!node) return;
    node.prerequisites.forEach(visit);
    out.push(node);
  }
  competencies.forEach((c) => visit(c.id));
  return out;
}
