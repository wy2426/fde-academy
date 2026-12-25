"""Repository-level checks that labs fail on starter and pass on reference."""

from __future__ import annotations

import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def run(cmd: list[str], env: dict | None = None) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, cwd=ROOT, text=True, capture_output=True, env=env)


class LabContractTests(unittest.TestCase):
    def test_lab_a_starter_fails_and_reference_passes(self) -> None:
        reset = run(["bash", "labs/lab-a-foundations/scripts/reset.sh"])
        self.assertEqual(reset.returncode, 0, reset.stderr)
        starter = run(["bash", "labs/lab-a-foundations/scripts/test.sh"])
        self.assertNotEqual(starter.returncode, 0)
        self.assertIn("FAIL", starter.stdout + starter.stderr)
        env = dict(**{k: v for k, v in __import__("os").environ.items()})
        env["LAB_TARGET"] = str(ROOT / "labs/lab-a-foundations/reference_solution")
        reference = run(["bash", "labs/lab-a-foundations/scripts/test.sh"], env=env)
        self.assertEqual(reference.returncode, 0, reference.stdout + reference.stderr)

    def test_lab_c_starter_fails_and_reference_passes(self) -> None:
        reset = run(["bash", "labs/lab-c-api-integration/scripts/reset.sh"])
        self.assertEqual(reset.returncode, 0, reset.stderr)
        starter = run(["bash", "labs/lab-c-api-integration/scripts/test.sh"])
        self.assertNotEqual(starter.returncode, 0)
        env = dict(**{k: v for k, v in __import__("os").environ.items()})
        env["LAB_TARGET"] = str(ROOT / "labs/lab-c-api-integration/reference_solution")
        reference = run(["bash", "labs/lab-c-api-integration/scripts/test.sh"], env=env)
        self.assertEqual(reference.returncode, 0, reference.stdout + reference.stderr)

    def test_lab_g_starter_fails_and_reference_passes(self) -> None:
        reset = run(["bash", "labs/lab-g-ai-evals/scripts/reset.sh"])
        self.assertEqual(reset.returncode, 0, reset.stderr)
        starter = run(["bash", "labs/lab-g-ai-evals/scripts/test.sh"])
        self.assertNotEqual(starter.returncode, 0)
        env = dict(**{k: v for k, v in __import__("os").environ.items()})
        env["LAB_TARGET"] = str(ROOT / "labs/lab-g-ai-evals/reference_solution")
        reference = run(["bash", "labs/lab-g-ai-evals/scripts/test.sh"], env=env)
        self.assertEqual(reference.returncode, 0, reference.stdout + reference.stderr)

    def test_eval_harness_writes_layer1(self) -> None:
        result = run(["python3", "evals/harness/run_eval.py"])
        self.assertEqual(result.returncode, 0, result.stdout + result.stderr)
        payload = (ROOT / "evals/results/layer1_latest.json").read_text(encoding="utf-8")
        self.assertIn("fde-academy.layer1-eval.v1", payload)
        self.assertIn('"layer": 1', payload)


if __name__ == "__main__":
    unittest.main()
