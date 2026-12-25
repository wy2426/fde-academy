# FDE Academy web application

Independent educational platform. Not an official OpenAI program.

```bash
npm install
env -u DATABASE_URL npm run dev
```

Open http://127.0.0.1:3000.

The app loads curriculum specs from `data/specs/`. Local persistence uses PGlite. Published persistence uses Postgres when `DATABASE_URL` is set.

Optional live tutor mode reads `OPENAI_API_KEY` on the server only. Without that key, the tutor is labeled Offline / Deterministic Simulated Tutor.
