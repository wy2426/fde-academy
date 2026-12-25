# Verification Report — FDE Academy MVP v0.1.0

**Date:** 2026-12-25  
**Project:** FDE Academy, independent educational project for Vicky Yang (Wenjun Yang)  
**Disclaimer:** Not an official OpenAI onboarding program, internal curriculum, partnership, or certification.

This report records executed commands and observed results. It does not invent metrics.

## Status legend

| Status | Meaning |
| --- | --- |
| Implemented | Built in this repository |
| Tested | Verified by an executed command in this run |
| Simulated | Runs against mocks or a fictional enterprise; labeled as such |
| Blocked | Needs a credential or dependency that was not used |
| Planned | Not implemented in MVP v0.1.0 |

## Executed commands and results

### 1. Application unit tests

```bash
cd app
env -u DATABASE_URL npm test
```

Result: **8 passed, 0 failed**.

Covered: diagnostic scoring, 56-row traceability parse, fresh L0 pathway scores, skip gating, offline tutor labeling, independent-mode solution block.

### 2. Lab verification

```bash
bash scripts/verify-all.sh
```

| Lab | Starter | Reference | Reset |
| --- | --- | --- | --- |
| LAB-A | 13 tests, 9 failures (expected) | 13/13 passed | restored starter |
| LAB-C | 10 tests, 5 failures + 2 errors, 1 live test skipped (expected) | 9 passed, 1 live skipped | restored starter |
| LAB-G | 7 tests, 4 failures (expected) | 7/7 passed | restored starter |

Python contract tests: `python3 -m unittest tests.labs.test_lab_contracts` — **4 passed**.

### 3. Evaluation harness

```bash
python3 evals/harness/run_eval.py
```

Result: wrote `evals/results/layer1_latest.json`.

Observed Layer 1 values from that run:

- schema: `fde-academy.layer1-eval.v1`
- layer: 1
- baseline pass rate: 0.0
- candidate pass rate: 1.0
- OpenAI Evals API used: false
- candidate traces: 6
- execution mode: offline-deterministic (simulated systems under test)

A copy is stored at `evidence/layer1_latest.json`.

### 4. Production build

```bash
cd app
env -u DATABASE_URL npm run build
```

Result: **passed**. Next.js 15.5.9 compiled; 12 views and API routes emitted.

### 5. Running app checks

Dev server: `env -u DATABASE_URL npm run dev -- --hostname 127.0.0.1 --port 3000`

API checks executed with curl/Python against `http://127.0.0.1:3000`:

- Fresh bootstrap: 25 competencies at L0, verified evidence 0, logged minutes 0
- Diagnostic GET returned 10 items and stripped answers
- Diagnostic POST with correct answers scored **10/10** and generated a 25-module pathway
- Evidence POST created a vault record
- Curriculum Studio POST stored instructional feedback
- Simulator POST persisted discovery notes across a subsequent GET
- Tutor independent mode refused a solution request and labeled the offline tutor
- Session POST recorded 25 minutes
- All 12 page routes returned HTTP 200
- LAB-A reference report imported successfully (`success: true`, 13/13)
- Layer 1 JSON imported into Learning Analytics

Browser verification covered all 12 views. After fixes, Learning Path skip/revisit, Command Center mastery, 56-row studio table, per-lab hints, simulator save, and competency map selection were rechecked and passed.

Local preview used the simulated identity helper viewer. That viewer is not Vicky Yang.

## Requirements coverage

| Area | Status |
| --- | --- |
| Spec files copied to repo root and `sources/`; app loads `app/data/specs` | Implemented, Tested |
| 12 required views | Implemented, Tested |
| Persistence | Implemented, Tested locally with PGlite; published host uses Postgres |
| Diagnostic scoring and pathway | Implemented, Tested |
| Competency map COMP-01..COMP-25 | Implemented, Tested |
| Evidence-gated skip | Implemented, Tested |
| Lab JSON importer, no fake browser terminal | Implemented, Tested |
| Tutor Responses API + offline fallback | Implemented; live tutor **Blocked** without `OPENAI_API_KEY`; offline path Tested |
| Meridian simulator, 6 stakeholders, 10 phases, deliverables | Implemented, Simulated, Tested |
| Assessment modes and held-out flags | Implemented, Tested at API/UI level |
| Dual analytics Layer 1 / Layer 2, JSON/CSV export | Implemented, Tested |
| Evidence vault | Implemented, Tested |
| Curriculum studio, technical vs instructional defects | Implemented, Tested |
| Portfolio export, project-issued record | Implemented, Tested |
| LAB-A, LAB-C, LAB-G | Implemented, Tested |
| Eval harness | Implemented, Tested, Simulated systems |
| LAB-B, LAB-D, LAB-E, LAB-F, LAB-H, LAB-I | Planned |
| Full software Meridian capstone beyond simulator | Planned |
| Live OpenAI API calls | Blocked (no key used; not required) |

Traceability file contains 56 rows covering both public JDs plus derived/strategy/enrichment rows.

## Open risks

- Diagnostic L3 is based on scored practical items, not a full independent lab. Skip still requires prerequisites at L3, and later held-out assessments remain.
- LAB-C live smoke test was skipped because live mode was not authorized.
- Layer 1 systems under test are deterministic stubs, labeled simulated.
- Local PGlite data from this verification run is not Vicky's learner record.
- Published app persistence depends on the platform Postgres database declared in `app/cursor-app.json`.
- FDE-Q1 experience cannot be satisfied by this curriculum.

## Required credentials

| Name | Required? | Purpose |
| --- | --- | --- |
| `OPENAI_API_KEY` | Optional | Live tutor mode via Responses API |
| `OPENAI_MODEL` | Optional | Defaults to `gpt-6-luna` |
| `DATABASE_URL` | Set by publish platform | Production persistence |

The app works completely in labeled Offline / Deterministic Simulated Tutor mode without `OPENAI_API_KEY`.

## Vicky's first diagnostic session

1. Open the published private app, or locally `http://127.0.0.1:3000`.
2. Read the disclaimer. Confirm Command Center shows L0 and 0 verified evidence on a fresh learner.
3. Open **Diagnostic Assessment**. Answer all 10 items. Set daily study minutes. Submit.
4. Review the score, explanations, and generated pathway. Do not treat a high diagnostic score as a substitute for later independent labs.
5. Open **Competency Map** and **Learning Path**. Skip a module only if it is marked skippable.
6. Run LAB-A locally:

```bash
bash labs/lab-a-foundations/scripts/init.sh
bash labs/lab-a-foundations/scripts/test.sh --report
```

7. Import `labs/lab-a-foundations/workspace/lab-report.json` in Engineering Labs.
8. Use the tutor in Guided Practice first. Switch to Independent Understanding Assessment only when you intend to work without solutions.
9. In the simulator, save Discovery Notes. Remember Meridian is fictional.
10. Export the portfolio when you have real evidence. The learning record is project-issued, not an OpenAI credential.
