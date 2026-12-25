# Decisions

## D-001 — Independent project labeling

FDE Academy is labeled throughout as an independent educational project. Public JD text is used as a requirements source, not as a claim of affiliation.

## D-002 — Persistence engine

The brief suggested SQLite. The published host does not persist local SQLite files across restarts. The app therefore uses Postgres when `DATABASE_URL` is present and PGlite for local development. This keeps learner evidence across sessions after publish.

## D-003 — Offline-first labs

LAB-A, LAB-C, and LAB-G run without paid APIs. LAB-C live tests are opt-in and labeled.

## D-004 — Responses API only

Live tutor and LAB-C live path use `/v1/responses`. Deprecated endpoints listed in `OPENAI_DOCS_VERIFIED.md` are not used.

## D-005 — No browser code execution

The lab workspace imports JSON reports from local scripts. It does not claim to run a terminal in the browser.

## D-006 — MVP lab scope

Tracks A, C, and G are implemented. Tracks B, D, E, F, H, and I remain planned.

## D-007 — Diagnostic scoring

The diagnostic uses scored practical items. It does not accept self-reported familiarity. Diagnostic L3 can mark a module skippable only when prerequisites are also at L3.
