"""Catalog loading and pagination."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

REQUIRED_FIELDS = ("sku", "name", "qty", "reorder_point")


def load_parts(path: str | Path) -> list[dict[str, Any]]:
    """Load parts from a JSON file.

    Starter defect: returns records without validating required fields.
    """
    payload = json.loads(Path(path).read_text(encoding="utf-8"))
    parts = payload.get("parts", [])
    if not isinstance(parts, list):
        raise ValueError("parts must be a list")
    return parts


def paginate(items: list[Any], page: int, page_size: int) -> list[Any]:
    """Return one page of items. Pages are 1-based.

    Starter defects:
    - treats page as 0-based
    - slice end drops the last item of the page
    """
    if page_size <= 0:
        raise ValueError("page_size must be positive")
    start = page * page_size
    end = start + page_size - 1
    return items[start:end]
