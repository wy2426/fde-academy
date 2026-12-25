# Architecture

## Overview

FDE Academy is a Next.js application (`app/`) plus offline Python labs and a project-owned eval harness.

```
Browser UI (12 views)
    -> Next.js route handlers
        -> identity helper (published private app)
        -> Postgres when DATABASE_URL is set; PGlite locally
        -> spec files in app/data/specs (copied from repo root)
Labs / evals run locally and export JSON imported by the app.
```

## Persistence

The original brief mentioned SQLite. Published Grok Build apps lose local disk on restart, so the app stores learner state in Postgres on the published host and PGlite in local development. See `DECISIONS.md`.

## Specs as live source of truth

The app reads competency, curriculum, and traceability files from `app/data/specs/`, which are copied from the repository root. The UI does not hard-code a second competency model.

## Tutor

`OPENAI_API_KEY` is read only on the server. If unset, the tutor is the labeled Offline / Deterministic Simulated Tutor. Live calls use `POST /v1/responses`.

## Labs

Each implemented lab has starter code, a separate reference solution, tests, init/test/reset scripts, and a JSON evidence report.

## Evaluation

Layer 1: `evals/harness/run_eval.py` writes `evals/results/layer1_latest.json`.
Layer 2: learner diagnostics, assessments, lab imports, and logged time.
