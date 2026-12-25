"""Reference LAB-G runner: delegates to the project-owned harness."""

from __future__ import annotations

import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[4]
# When executed from reference_solution/, parents[4] is repo root if path is
# labs/lab-g-ai-evals/reference_solution/eval_lab/run.py → parents:
# 0 eval_lab, 1 reference_solution, 2 lab-g-ai-evals, 3 labs, 4 repo root.


def _repo_root() -> Path:
    here = Path(__file__).resolve()
    for parent in here.parents:
        if (parent / "evals" / "harness" / "run_eval.py").exists():
            return parent
    raise FileNotFoundError("could not locate evals/harness/run_eval.py")


def run_lab_eval() -> dict[str, Any]:
    repo = _repo_root()
    sys.path.insert(0, str(repo / "evals"))
    sys.path.insert(0, str(repo / "evals" / "harness"))
    from harness.run_eval import load_jsonl, run_system  # type: ignore
    from harness.validators import validate_item  # noqa: F401

    docs_payload = json.loads((repo / "evals" / "docs" / "meridian_docs.json").read_text(encoding="utf-8"))
    docs = docs_payload["documents"]
    known_ids = {doc["id"] for doc in docs}
    items = load_jsonl(repo / "evals" / "datasets" / "meridian_golden_v1.jsonl")
    baseline_result = run_system("baseline", items, docs, known_ids)
    candidate_result = run_system("candidate", items, docs, known_ids)
    return {
        "schema": "fde-academy.layer1-eval.v1",
        "layer": 1,
        "kind": "ai_system_performance",
        "dataset_id": "meridian_golden_v1",
        "execution_mode": "offline-deterministic",
        "simulated": True,
        "openai_evals_api_used": False,
        "baseline": {k: v for k, v in baseline_result.items() if k != "traces"},
        "candidate": {k: v for k, v in candidate_result.items() if k != "traces"},
        "regression": {
            "candidate_pass_rate_gte_baseline": candidate_result["pass_rate"] >= baseline_result["pass_rate"],
            "pass_rate_delta": candidate_result["pass_rate"] - baseline_result["pass_rate"],
        },
        "traces": {
            "baseline": baseline_result["traces"],
            "candidate": candidate_result["traces"],
        },
        "item_count": len(items),
    }
