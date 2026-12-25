#!/usr/bin/env python3
"""Run the project-owned Layer 1 evaluation harness. Offline and deterministic."""

from __future__ import annotations

import argparse
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "evals"))
sys.path.insert(0, str(ROOT / "evals" / "harness"))

from harness.rubric import score_item  # noqa: E402
from harness.validators import validate_item  # noqa: E402
from systems import baseline, candidate  # noqa: E402

SYSTEMS = {
    "baseline": baseline,
    "candidate": candidate,
}


def load_jsonl(path: Path) -> list[dict]:
    items = []
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if line:
            items.append(json.loads(line))
    return items


def run_system(name: str, items: list[dict], docs: list[dict], known_ids: set[str]) -> dict:
    module = SYSTEMS[name]
    traces = []
    validations = []
    scores = []
    for item in items:
        output = module.answer(item["question"], docs)
        validation = validate_item(item, output, known_ids)
        rubric = score_item(item, output, validation)
        traces.append(
            {
                "item_id": item["id"],
                "question": item["question"],
                "output": output,
                "validation": validation,
                "rubric": rubric,
            }
        )
        validations.append(validation)
        scores.append(rubric)
    passed = sum(1 for row in validations if row["passed"])
    return {
        "system": name,
        "items": len(items),
        "passed": passed,
        "failed": len(items) - passed,
        "pass_rate": passed / len(items) if items else 0.0,
        "rubric_total": sum(row["total"] for row in scores),
        "rubric_max": sum(row["max"] for row in scores),
        "traces": traces,
    }


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--dataset", default=str(ROOT / "evals" / "datasets" / "meridian_golden_v1.jsonl"))
    parser.add_argument("--docs", default=str(ROOT / "evals" / "docs" / "meridian_docs.json"))
    parser.add_argument("--out", default=str(ROOT / "evals" / "results" / "layer1_latest.json"))
    args = parser.parse_args()

    dataset_path = Path(args.dataset)
    docs_payload = json.loads(Path(args.docs).read_text(encoding="utf-8"))
    docs = docs_payload["documents"]
    known_ids = {doc["id"] for doc in docs}
    items = load_jsonl(dataset_path)
    if not items:
        print("dataset is empty", file=sys.stderr)
        return 2

    baseline_result = run_system("baseline", items, docs, known_ids)
    candidate_result = run_system("candidate", items, docs, known_ids)
    regression = {
        "candidate_pass_rate_gte_baseline": candidate_result["pass_rate"] >= baseline_result["pass_rate"],
        "candidate_rubric_gte_baseline": candidate_result["rubric_total"] >= baseline_result["rubric_total"],
        "pass_rate_delta": candidate_result["pass_rate"] - baseline_result["pass_rate"],
        "rubric_delta": candidate_result["rubric_total"] - baseline_result["rubric_total"],
    }
    report = {
        "schema": "fde-academy.layer1-eval.v1",
        "layer": 1,
        "kind": "ai_system_performance",
        "project": "FDE Academy",
        "disclaimer": "Independent educational project. Not an official OpenAI evaluation.",
        "dataset_id": "meridian_golden_v1",
        "dataset_path": str(dataset_path.relative_to(ROOT)) if dataset_path.is_relative_to(ROOT) else str(dataset_path),
        "docs_version": docs_payload.get("version"),
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "execution_mode": "offline-deterministic",
        "simulated": True,
        "live_model_calls": 0,
        "openai_evals_api_used": False,
        "baseline": {k: v for k, v in baseline_result.items() if k != "traces"},
        "candidate": {k: v for k, v in candidate_result.items() if k != "traces"},
        "regression": regression,
        "traces": {
            "baseline": baseline_result["traces"],
            "candidate": candidate_result["traces"],
        },
        "limitations": [
            "Systems under test are deterministic local stubs, not live model calls.",
            "Rubric scores are rule-based and are not calibrated against human labels in this MVP.",
            "Layer 1 AI performance does not substitute for Layer 2 human learner performance.",
        ],
    }
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(json.dumps({"wrote": str(out), "regression": regression, "candidate_pass_rate": candidate_result["pass_rate"]}, indent=2))
    if not regression["candidate_pass_rate_gte_baseline"]:
        return 1
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
