#!/usr/bin/env python3
"""Write a JSON evidence report from a unittest result. Never invents pass counts."""

from __future__ import annotations

import json
import sys
from datetime import datetime, timezone
from pathlib import Path


def main() -> int:
    if len(sys.argv) != 3:
        print("usage: report.py <unittest-json-path> <output-path>", file=sys.stderr)
        return 2
    src = Path(sys.argv[1])
    dest = Path(sys.argv[2])
    payload = json.loads(src.read_text(encoding="utf-8"))
    report = {
        "schema": "fde-academy.lab-report.v1",
        "lab_id": "LAB-A",
        "track": "lab-a-foundations",
        "generated_at": datetime.now(timezone.utc).isoformat(),
        "execution_mode": "offline",
        "simulated": False,
        "source": "local unittest run",
        "tests_run": payload["tests_run"],
        "failures": payload["failures"],
        "errors": payload["errors"],
        "skipped": payload["skipped"],
        "passed": payload["passed"],
        "success": payload["failures"] == 0 and payload["errors"] == 0 and payload["tests_run"] > 0,
        "cases": payload["cases"],
    }
    dest.parent.mkdir(parents=True, exist_ok=True)
    dest.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"wrote {dest}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
