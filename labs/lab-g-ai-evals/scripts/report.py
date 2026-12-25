#!/usr/bin/env python3
from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path


def main() -> int:
    src = Path(sys.argv[1])
    dest = Path(sys.argv[2])
    payload = json.loads(src.read_text(encoding="utf-8"))
    report = {
        "schema": "fde-academy.lab-report.v1",
        "lab_id": "LAB-G",
        "track": "lab-g-ai-evals",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "execution_mode": "offline-deterministic",
        "simulated": True,
        "source": "local unittest run of project eval harness",
        "tests_run": payload["tests_run"],
        "failures": payload["failures"],
        "errors": payload["errors"],
        "skipped": payload["skipped"],
        "passed": payload["passed"],
        "success": payload["failures"] == 0 and payload["errors"] == 0 and payload["passed"] > 0,
        "cases": payload["cases"],
    }
    dest.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {dest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
