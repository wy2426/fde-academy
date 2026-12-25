"""LAB-A automated tests. These fail on starter code and pass on the reference solution."""

from __future__ import annotations

import json
import os
import tempfile
import unittest
from pathlib import Path

from meridian_lab.catalog import load_parts, paginate
from meridian_lab.config import db_path
from meridian_lab.http_status import is_success
from meridian_lab.stock import restock_needed
from meridian_lab.store import connect, find_by_sku, upsert_part


ROOT = Path(__file__).resolve().parents[1]
DATA_CANDIDATES = [
    Path.cwd() / "data" / "parts.json",
    ROOT / "starter" / "data" / "parts.json",
    ROOT / "workspace" / "data" / "parts.json",
]


def _parts_file() -> Path:
    for candidate in DATA_CANDIDATES:
        if candidate.exists():
            return candidate
    raise FileNotFoundError("parts.json not found")


class PaginationTests(unittest.TestCase):
    def test_page_one_is_first_page(self) -> None:
        items = list(range(10))
        self.assertEqual(paginate(items, page=1, page_size=3), [0, 1, 2])

    def test_page_includes_last_item_of_page(self) -> None:
        items = ["a", "b", "c", "d"]
        self.assertEqual(paginate(items, page=2, page_size=2), ["c", "d"])

    def test_rejects_non_positive_page_size(self) -> None:
        with self.assertRaises(ValueError):
            paginate([1, 2, 3], page=1, page_size=0)


class CatalogTests(unittest.TestCase):
    def test_loads_synthetic_parts(self) -> None:
        parts = load_parts(_parts_file())
        self.assertGreaterEqual(len(parts), 6)
        self.assertEqual(parts[0]["sku"], "PMP-100")

    def test_rejects_missing_sku(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "bad.json"
            path.write_text(
                json.dumps({"parts": [{"name": "no sku", "qty": 1, "reorder_point": 1}]}),
                encoding="utf-8",
            )
            with self.assertRaises(ValueError):
                load_parts(path)


class HttpTests(unittest.TestCase):
    def test_success_class_includes_created_and_no_content(self) -> None:
        self.assertTrue(is_success(200))
        self.assertTrue(is_success(201))
        self.assertTrue(is_success(204))

    def test_client_and_server_errors_are_not_success(self) -> None:
        self.assertFalse(is_success(400))
        self.assertFalse(is_success(404))
        self.assertFalse(is_success(500))


class StoreTests(unittest.TestCase):
    def test_find_by_sku_uses_sku_not_name(self) -> None:
        with tempfile.TemporaryDirectory() as tmp:
            conn = connect(str(Path(tmp) / "parts.db"))
            upsert_part(
                conn,
                {
                    "sku": "PMP-100",
                    "name": "Centrifugal pump seal kit",
                    "qty": 4,
                    "reorder_point": 6,
                },
            )
            found = find_by_sku(conn, "PMP-100")
            self.assertIsNotNone(found)
            assert found is not None
            self.assertEqual(found["name"], "Centrifugal pump seal kit")
            missing = find_by_sku(conn, "Centrifugal pump seal kit")
            self.assertIsNone(missing)
            conn.close()


class StockTests(unittest.TestCase):
    def test_restock_when_qty_equals_reorder_point(self) -> None:
        self.assertTrue(restock_needed(2, 2))

    def test_restock_when_qty_below_reorder_point(self) -> None:
        self.assertTrue(restock_needed(1, 4))

    def test_no_restock_when_qty_above_reorder_point(self) -> None:
        self.assertFalse(restock_needed(12, 5))


class ConfigTests(unittest.TestCase):
    def test_db_path_reads_environment(self) -> None:
        previous = os.environ.get("MERIDIAN_DB_PATH")
        os.environ["MERIDIAN_DB_PATH"] = "/tmp/meridian-lab-override.db"
        try:
            self.assertEqual(db_path(), "/tmp/meridian-lab-override.db")
        finally:
            if previous is None:
                os.environ.pop("MERIDIAN_DB_PATH", None)
            else:
                os.environ["MERIDIAN_DB_PATH"] = previous

    def test_db_path_default_when_unset(self) -> None:
        previous = os.environ.pop("MERIDIAN_DB_PATH", None)
        try:
            self.assertEqual(db_path(), "data/parts.db")
        finally:
            if previous is not None:
                os.environ["MERIDIAN_DB_PATH"] = previous


if __name__ == "__main__":
    unittest.main()
