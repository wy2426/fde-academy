"""HTTP status classification."""

from __future__ import annotations


def is_success(status_code: int) -> bool:
    """Return True when the status code represents success.

    Starter defect: only HTTP 200 is treated as success.
    """
    return status_code == 200
