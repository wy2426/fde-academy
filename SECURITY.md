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
- Learner records are keyed by the signed-in viewer when the host provides one. When the identity header is absent, the app uses the default learner profile for Vicky Yang.

## Application controls

- SQL uses parameterized queries.
- Tutor, evidence, lab-report, assessment, and deliverable inputs have length limits.
- Tutor turns are limited per learner, per client address, and globally so dropping cookies cannot reset paid model spend.
- Public requests without an identity header use the default Vicky Yang learner profile instead of returning unauthorized.
- Lab report import validates schema and known lab IDs.
- The app does not execute uploaded code.

## Reporting

Curriculum defects can be filed in Curriculum Studio as technical or instructional.
