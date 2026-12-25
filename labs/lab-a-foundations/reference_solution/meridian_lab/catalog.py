"""Catalog loading and pagination."""

from __future__ import annotations

import json
from pathlib import Path
from typing import Any

REQUIRED_FIELDS = ("sku", "name", "qty", "reorder_point")


def load_parts(path: str | Path) -> list[dict[str, Any]]:
    """Load parts from a JSON file and validate required fields."""
    payload = json.loads(Path(path).read_text(encoding="utf-8"))
    parts = payload.get("parts", [])
    if not isinstance(parts, list):
        raise ValueError("parts must be a list")
    validated: list[dict[str, Any]] = []
    for index, part in enumerate(parts):
        if not isinstance(part, dict):
            raise ValueError(f"part at index {index} must be an object")
        missing = [field for field in REQUIRED_FIELDS if field not in part or part[field] in (None, "")]
        if missing:
            raise ValueError(f"part at index {index} missing required fields: {', '.join(missing)}")
        validated.append(part)
    return validated


def paginate(items: list[Any], page: int, page_size: int) -> list[Any]:
    """Return one page of items. Pages are 1-based."""
    if page_size <= 0:
        raise ValueError("page_size must be positive")
    if page <= 0:
        raise ValueError("page must be positive")
    start = (page - 1) * page_size
    end = start + page_size
    return items[start:end]
