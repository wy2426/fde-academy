"""SQLite persistence for the parts catalog."""

from __future__ import annotations

import sqlite3
from typing import Any


SCHEMA = """
CREATE TABLE IF NOT EXISTS parts (
    sku TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    qty INTEGER NOT NULL,
    reorder_point INTEGER NOT NULL
);
"""


def connect(db_path: str) -> sqlite3.Connection:
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    conn.executescript(SCHEMA)
    return conn


def upsert_part(conn: sqlite3.Connection, part: dict[str, Any]) -> None:
    conn.execute(
        """
        INSERT INTO parts (sku, name, qty, reorder_point)
        VALUES (:sku, :name, :qty, :reorder_point)
        ON CONFLICT(sku) DO UPDATE SET
            name = excluded.name,
            qty = excluded.qty,
            reorder_point = excluded.reorder_point
        """,
        part,
    )
    conn.commit()


def find_by_sku(conn: sqlite3.Connection, sku: str) -> dict[str, Any] | None:
    """Look up a part by SKU.

    Starter defect: filters on name instead of sku.
    """
    row = conn.execute(
        "SELECT sku, name, qty, reorder_point FROM parts WHERE name = ?",
        (sku,),
    ).fetchone()
    if row is None:
        return None
    return dict(row)
