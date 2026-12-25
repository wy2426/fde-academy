# Security

## Secrets

- `OPENAI_API_KEY` is server-side only. It is never bundled to the browser.
- Do not commit `.env` files.
- Labs default to offline mocks.

## Assessment integrity

- Reference solutions live in `labs/*/reference_solution/` and are not served by assessment APIs.
- Independent mode blocks tutor solutions.

## Data

- Meridian Industrial Systems data is synthetic and fictional.
- Learner records are keyed by the signed-in viewer when the host provides one. On a public published app, each browser gets a signed anonymous learner cookie so visitors cannot read another visitor's records by guessing an id.

## Application controls

- SQL uses parameterized queries.
- Tutor and deliverable inputs have length limits.
- Lab report import validates schema and known lab IDs.
- The app does not execute uploaded code.

## Reporting

Curriculum defects can be filed in Curriculum Studio as technical or instructional.
