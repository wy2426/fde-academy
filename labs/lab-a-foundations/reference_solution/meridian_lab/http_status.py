"""HTTP status classification."""

from __future__ import annotations


def is_success(status_code: int) -> bool:
    """Return True when the status code is in the 2xx success class."""
    return 200 <= status_code <= 299
