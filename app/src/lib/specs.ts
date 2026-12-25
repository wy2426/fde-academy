import { readFile } from "node:fs/promises";
import path from "node:path";
import { parseCsv } from "./csv";

export type Competency = {
  id: string;
  domain: string;
  title: string;
  business_context: string;
  representative_job_task: string;
  prerequisites: string[];
  knowledge_requirements: string[];
  observable_skills: string[];
  proficiency_levels: Record<string, string>;
  common_failure_modes: string[];
  assessment_methods: string[];
  required_evidence: string[];
  source_requirement_ids: string[];
  classification: string;
};

export type Framework = {
  version: string;
  levels: { id: string; name: string; definition: string }[];
  mastery_rules: Record<string, string | boolean>;
  competencies: Competency[];
};

export type CurriculumMap = {
  version: string;
  work_packages: Array<Record<string, unknown>>;
  lab_tracks: Array<{
    id: string;
    title: string;
    competencies: string[];
    prerequisites: string[];
    estimated_hours: number;
    execution_mode: string;
    scope: string;
    status: string;
  }>;
  flagship_capstone: Record<string, unknown>;
  pathway_90_day: {
    weeks: Array<{
      week: number;
      theme: string;
      focus: string;
      milestone: string;
      competencies: string[];
    }>;
    default_daily_study_time_minutes: { weekday: number; weekend_day: number; approx_weekly_hours: number };
    diagnostic_skip_and_acceleration_rules: string[];
  };
};

function specPath(name: string): string {
  return path.join(process.cwd(), "data", "specs", name);
}

async function readSpec(name: string): Promise<string> {
  return readFile(specPath(name), "utf8");
}

export async function loadFramework(): Promise<Framework> {
  return JSON.parse(await readSpec("COMPETENCY_FRAMEWORK.json")) as Framework;
}

export async function loadCurriculum(): Promise<CurriculumMap> {
  return JSON.parse(await readSpec("CURRICULUM_MAP.json")) as CurriculumMap;
}

export async function loadTraceability(): Promise<Record<string, string>[]> {
  return parseCsv(await readSpec("REQUIREMENTS_TRACEABILITY.csv"));
}

export async function loadRequirementsMarkdown(): Promise<string> {
  return readSpec("REQUIREMENTS.md");
}

export const IMPLEMENTED_LABS = new Set(["LAB-A", "LAB-C", "LAB-G"]);
export const PLANNED_LABS = new Set(["LAB-B", "LAB-D", "LAB-E", "LAB-F", "LAB-H", "LAB-I"]);
