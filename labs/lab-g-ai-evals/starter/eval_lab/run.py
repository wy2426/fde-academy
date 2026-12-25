"""Starter evaluation runner.

Defects:
- does not load the golden dataset
- reports a fabricated 100% pass rate
- skips validators, rubric, regression, and traces
"""

from __future__ import annotations

from typing import Any


def run_lab_eval() -> dict[str, Any]:
    return {
        "schema": "fde-academy.layer1-eval.v1",
        "layer": 1,
        "kind": "ai_system_performance",
        "dataset_id": "meridian_golden_v1",
        "candidate": {"pass_rate": 1.0, "passed": 6, "items": 6},
        "baseline": {"pass_rate": 1.0, "passed": 6, "items": 6},
        "regression": {"candidate_pass_rate_gte_baseline": True},
        "traces": {},
        "simulated": True,
    }
