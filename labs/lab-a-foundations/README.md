# LAB-A — Software Engineering Foundations

**Track:** LAB-A  
**Competencies:** COMP-17, COMP-06  
**Execution mode:** offline  
**Estimated effort:** 6 hours  
**Status:** implemented (see `reports/VERIFICATION_REPORT.md` for executed test results)

FDE Academy is an independent educational project. This lab is not an official OpenAI lab.

## Scenario

Meridian Industrial Systems (fictional) maintains a small parts catalog used by support technicians. The starter service loads synthetic parts, paginates results, looks up stock in SQLite, reads configuration from the environment, and classifies HTTP status codes. Several defects were injected. Your job is to reproduce the failures, find root causes, fix them, and prove the fix with tests.

## Prerequisites

None. This is the foundations lab. Complete the diagnostic first so the pathway can skip topics you already demonstrate at L3 or higher.

## Learning objectives

- Set up a Python project from documented instructions
- Run automated tests and interpret failures
- Debug injected defects using evidence, not guesses
- Query SQLite and explain request/response status handling
- Produce a JSON evidence report from a real test run

## Setup (one command)

From the repository root:

```bash
bash labs/lab-a-foundations/scripts/init.sh
```

This copies `starter/` into `workspace/` without overwriting an existing workspace.

## Test

```bash
bash labs/lab-a-foundations/scripts/test.sh
```

Starter code is expected to **fail**. After you fix the defects, tests should pass.

To generate an evidence report for import into FDE Academy:

```bash
bash labs/lab-a-foundations/scripts/test.sh --report
```

The report is written to `labs/lab-a-foundations/workspace/lab-report.json`.

## Reset

```bash
bash labs/lab-a-foundations/scripts/reset.sh
```

Reset restores `workspace/` from `starter/`. It does not modify `reference_solution/`.

## Independent challenge

Fix the workspace until `scripts/test.sh` passes with zero failures. Then write a short debugging explanation covering each defect: symptom, root cause, fix, and why the test now proves the fix.

Do not open `reference_solution/` until you have submitted an independent attempt. The reference exists so facilitators can verify the lab; it is withheld during independent assessment.

## Transfer exercise

See `TRANSFER.md`. Apply the same debugging workflow to a fictional logistics shipment-exception helper.

## Security and cost

- Offline only. No API keys. No network required.
- Do not commit `.env` files or secrets (this lab uses none).
- Synthetic data only. No real employer or customer records.

## Graduated hints

See `HINTS.md`. Use hints only in Guided Practice mode. Independent Understanding Assessment mode prohibits hints and reference solutions.

## Troubleshooting

See `TROUBLESHOOTING.md`.
