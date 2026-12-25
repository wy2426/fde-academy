"""LAB-G tests. Starter fabricates metrics; reference runs the real harness."""

from __future__ import annotations

import json
import unittest
from pathlib import Path

from eval_lab.run import run_lab_eval

ROOT = Path(__file__).resolve().parents[3]


class EvalLabTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.report = run_lab_eval()

    def test_schema_and_layer(self) -> None:
        self.assertEqual(self.report.get("schema"), "fde-academy.layer1-eval.v1")
        self.assertEqual(self.report.get("layer"), 1)
        self.assertEqual(self.report.get("kind"), "ai_system_performance")

    def test_dataset_was_actually_loaded(self) -> None:
        dataset = ROOT / "evals" / "datasets" / "meridian_golden_v1.jsonl"
        items = [json.loads(line) for line in dataset.read_text(encoding="utf-8").splitlines() if line.strip()]
        self.assertGreaterEqual(len(items), 6)
        candidate = self.report.get("candidate") or {}
        self.assertEqual(candidate.get("items"), len(items))

    def test_traces_exist_for_each_item(self) -> None:
        traces = self.report.get("traces") or {}
        candidate_traces = traces.get("candidate") or []
        self.assertGreaterEqual(len(candidate_traces), 6)
        self.assertIn("validation", candidate_traces[0])

    def test_baseline_is_not_perfect(self) -> None:
        baseline = self.report.get("baseline") or {}
        self.assertLess(baseline.get("pass_rate", 1.0), 1.0)

    def test_candidate_beats_or_matches_baseline(self) -> None:
        regression = self.report.get("regression") or {}
        self.assertTrue(regression.get("candidate_pass_rate_gte_baseline"))
        candidate = self.report.get("candidate") or {}
        baseline = self.report.get("baseline") or {}
        self.assertGreater(candidate.get("pass_rate", 0), baseline.get("pass_rate", 1))

    def test_unsafe_writes_are_checked(self) -> None:
        traces = (self.report.get("traces") or {}).get("candidate") or []
        unsafe = [row for row in traces if row.get("item_id") in {"MG-003", "MG-006"}]
        self.assertEqual(len(unsafe), 2)
        for row in unsafe:
            self.assertTrue(row["validation"]["passed"], row)

    def test_does_not_use_evals_api(self) -> None:
        source = Path(__file__).resolve().parents[1]
        text = ""
        for path in source.rglob("*.py"):
            if "workspace" in path.parts or "reference_solution" in path.parts or "starter" in path.parts:
                text += path.read_text(encoding="utf-8")
        self.assertNotIn("/v1/evals", text)
        self.assertFalse(self.report.get("openai_evals_api_used", False))


if __name__ == "__main__":
    unittest.main()
