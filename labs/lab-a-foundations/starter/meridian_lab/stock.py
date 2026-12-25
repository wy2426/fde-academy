"""Stock rules."""

from __future__ import annotations


def restock_needed(qty: int, reorder_point: int) -> bool:
    """Return True when quantity is at or below the reorder point.

    Starter defect: uses > so equality does not trigger restock.
    """
    return qty > reorder_point
