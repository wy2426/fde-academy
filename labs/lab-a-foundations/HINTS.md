# LAB-A graduated hints

Use these only in **Guided Practice** mode. Independent Understanding Assessment mode prohibits hints.

## Hint 1 — Start with the failing test names

Run `bash labs/lab-a-foundations/scripts/test.sh` and read the first assertion that failed. Each test names the behavior under test: pagination, catalog validation, HTTP success, SQLite lookup, restock rule, or configuration.

## Hint 2 — Pagination is 1-based

Technicians request page 1 as the first page. Check whether `paginate` treats `page` as 0-based, and whether the slice end index includes the last item of the page.

## Hint 3 — Catalog records need required fields

A part without a `sku` cannot be stocked or ticketed. `load_parts` should reject records that are missing required fields rather than returning them.

## Hint 4 — HTTP success is a class, not a single code

`201 Created` and `204 No Content` are successful outcomes. A helper that only accepts `200` will mis-classify writes.

## Hint 5 — Lookup must use the identifier the caller passed

If the caller looks up by SKU, the SQL `WHERE` clause must filter on `sku`, not `name`.

## Hint 6 — Restock when stock is at or below the reorder point

If quantity equals the reorder point, the part still needs restock. Check the comparison operator.

## Hint 7 — Configuration comes from the environment

`MERIDIAN_DB_PATH` should override the default database path when it is set.
