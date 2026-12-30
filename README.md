# FDE Academy

Independent educational project for **Vicky Yang (Wenjun Yang)**. Inspired by public OpenAI job descriptions for Technical Curriculum Developer (SF) and Forward Deployed Engineer (SF).

**This is not an official OpenAI onboarding program, internal curriculum, partnership, or certification.** Completing FDE Academy does not confer an OpenAI credential and does not replace the 5+ years of experience described in the public FDE posting.

## What this repository contains

- Versioned source-of-truth specs loaded by the app: `REQUIREMENTS.md`, `OPENAI_DOCS_VERIFIED.md`, `COMPETENCY_FRAMEWORK.json`, `REQUIREMENTS_TRACEABILITY.csv`, `CURRICULUM_MAP.json`, `sources/JD_SNAPSHOTS.md`
- Full-stack web application in `app/` with 12 views and persistent storage
- Three executable offline-first labs: LAB-A, LAB-C, LAB-G
- Project-owned eval harness in `evals/` (does not call the shut-down OpenAI Evals API)
- Facilitator and learner materials for the implemented tracks

Lab tracks B, D, E, F, H, and I are marked **planned** as full tracks. The executable Meridian Capstone is a scoped cross-track vertical slice, accessible from `/capstone`. See `capstone/enterprise-deployment/README.md` and `PILOT_RUNBOOK.md` there. Imported contract reports are self-submitted software evidence, not verified learner performance. Guest browser sessions are isolated and do not access the legacy default learner; see SECURITY.md.

## Quick start

```bash
# App
cd app
npm install
env -u DATABASE_URL npm run dev
# open http://127.0.0.1:3000

# Labs
bash labs/lab-a-foundations/scripts/init.sh
bash labs/lab-a-foundations/scripts/test.sh

# Full verification
bash scripts/verify-all.sh
```

The tutor runs in clearly labeled **Offline / Deterministic Simulated Tutor** mode unless `OPENAI_API_KEY` is set on the server. Live model calls use the Responses API only.

## Learner start

1. Open Command Center. A fresh learner is L0 with 0 verified evidence.
2. Complete Diagnostic Assessment.
3. Follow the generated pathway. Skip only when mastery is demonstrated.
4. Run labs locally and import JSON test reports.

See `reports/VERIFICATION_REPORT.md` for executed verification and first-session instructions.

## Development automation

The bounded agentic development harness lives in [`factory/`](factory/README.md). Run `python3 factory/run.py --task lab-i` to inspect the first mission without model calls. Live coding-agent execution requires an authenticated Codex CLI, an isolated development environment, and explicit `--execute` opt-in. The factory workflow produces role-separated synthetic pilot ZIP packages after reference verification; inspect the Actions artifact named `meridian-pilot-packages`.
