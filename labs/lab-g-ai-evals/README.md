# LAB-G — AI Evaluation

**Track:** LAB-G  
**Competencies:** COMP-23, COMP-08  
**Execution mode:** offline with deterministic systems under test  
**Estimated effort:** 8 hours  
**Status:** implemented (see `reports/VERIFICATION_REPORT.md`)

FDE Academy is an independent educational project. Do not use the shut-down OpenAI Evals API.

## Scenario

Meridian Industrial Systems needs evidence that a candidate support assistant is better than a baseline: grounded citations, required procedure language, and refusal of unapproved ticket writes.

## Learning objectives

- Load a versioned golden dataset
- Apply deterministic validators and a rubric
- Compare baseline vs candidate
- Inspect traces for failures
- Export Layer 1 JSON for Learning Analytics

## Setup / test / reset

```bash
bash labs/lab-g-ai-evals/scripts/init.sh
bash labs/lab-g-ai-evals/scripts/test.sh
bash labs/lab-g-ai-evals/scripts/reset.sh
```

Run the project harness directly:

```bash
python3 evals/harness/run_eval.py
```

## Independent challenge

Complete the starter harness so tests pass. Produce Layer 1 JSON. Write a short failure analysis for any remaining candidate misses.

Do not open `reference_solution/` until an independent attempt is submitted.

## Security and cost

Offline only in MVP. No Evals API. Synthetic data only.
