import { copyFile, mkdir } from "node:fs/promises";
import path from "node:path";

const dest = path.join(process.cwd(), "data", "specs");
await mkdir(dest, { recursive: true });
const root = path.join(process.cwd(), "..");
const files = [
  "REQUIREMENTS.md",
  "OPENAI_DOCS_VERIFIED.md",
  "COMPETENCY_FRAMEWORK.json",
  "REQUIREMENTS_TRACEABILITY.csv",
  "CURRICULUM_MAP.json",
];
for (const file of files) {
  try {
    await copyFile(path.join(root, file), path.join(dest, file));
  } catch {
    // Published builds may already contain data/specs.
  }
}
try {
  await copyFile(path.join(root, "sources", "JD_SNAPSHOTS.md"), path.join(dest, "JD_SNAPSHOTS.md"));
} catch {
  // optional
}
console.log("copy-specs: done");
