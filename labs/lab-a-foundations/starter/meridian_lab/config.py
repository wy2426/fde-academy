"""Runtime configuration for the Meridian parts catalog."""

from __future__ import annotations

import os

DEFAULT_DB_PATH = "data/parts.db"


def db_path() -> str:
    """Return the SQLite database path.

    Starter defect: ignores MERIDIAN_DB_PATH and always returns the default.
    """
    _ = os.environ.get("MERIDIAN_DB_PATH")
    return DEFAULT_DB_PATH
