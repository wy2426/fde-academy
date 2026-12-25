#!/usr/bin/env python3
"""Run LAB-A tests against a target tree and optionally emit a JSON report."""

from __future__ import annotations

import argparse
import json
import sys
import unittest
from pathlib import Path


class RecordingResult(unittest.TextTestResult):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, **kwargs)
        self.cases: list[dict] = []

    def addSuccess(self, test):
        super().addSuccess(test)
        self.cases.append({"name": test.id(), "status": "passed"})

    def addFailure(self, test, err):
        super().addFailure(test, err)
        self.cases.append({"name": test.id(), "status": "failed", "detail": self._exc_info_to_string(err, test)})

    def addError(self, test, err):
        super().addError(test, err)
        self.cases.append({"name": test.id(), "status": "error", "detail": self._exc_info_to_string(err, test)})

    def addSkip(self, test, reason):
        super().addSkip(test, reason)
        self.cases.append({"name": test.id(), "status": "skipped", "detail": reason})


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--target", required=True, help="Directory containing meridian_lab/")
    parser.add_argument("--tests", required=True, help="Directory containing test_*.py")
    parser.add_argument("--json-out", help="Write machine-readable results")
    args = parser.parse_args()

    target = Path(args.target).resolve()
    tests = Path(args.tests).resolve()
    sys.path.insert(0, str(target))

    loader = unittest.TestLoader()
    suite = loader.discover(str(tests), pattern="test_*.py")
    runner = unittest.TextTestRunner(verbosity=2, resultclass=RecordingResult)
    result: RecordingResult = runner.run(suite)  # type: ignore[assignment]

    payload = {
        "tests_run": result.testsRun,
        "failures": len(result.failures),
        "errors": len(result.errors),
        "skipped": len(result.skipped),
        "passed": result.testsRun - len(result.failures) - len(result.errors) - len(result.skipped),
        "cases": result.cases,
    }
    if args.json_out:
        Path(args.json_out).write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    return 0 if result.wasSuccessful() else 1


if __name__ == "__main__":
    raise SystemExit(main())
