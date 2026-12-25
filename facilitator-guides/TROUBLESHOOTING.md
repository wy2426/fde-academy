# Facilitator troubleshooting

| Issue | Action |
| --- | --- |
| App cannot load specs | Run `node app/scripts/copy-specs.mjs` from `app/` |
| Local DB errors | Stop the dev server, delete `app/.pglite`, restart |
| LAB-A import fails | Confirm schema `fde-academy.lab-report.v1` |
| Tutor gives solutions in independent mode | File an instructional/technical defect; independent mode must refuse |
| Live tutor fails | Unset the key to return to labeled offline mode |
| Planned lab requested | State that B/D/E/F/H/I are planned, not complete |
