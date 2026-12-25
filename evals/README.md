# Project-owned AI evaluation harness

This harness evaluates fictional Meridian Industrial Systems assistant behavior using a versioned golden dataset, deterministic validators, a rubric scorer, baseline vs candidate regression comparison, and trace inspection.

It does **not** call the OpenAI Evals API (shut down 2026-11-30).

## Run

```bash
python3 evals/harness/run_eval.py
```

Output: `evals/results/layer1_latest.json` (Layer 1). Import that file into FDE Academy Learning Analytics and the Evidence Vault.

Default execution is offline and deterministic. Live model graders are out of scope for MVP v0.1.0.
