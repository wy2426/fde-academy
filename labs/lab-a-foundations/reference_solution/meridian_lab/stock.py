"""Stock rules."""

from __future__ import annotations


def restock_needed(qty: int, reorder_point: int) -> bool:
    """Return True when quantity is at or below the reorder point."""
    return qty <= reorder_point
