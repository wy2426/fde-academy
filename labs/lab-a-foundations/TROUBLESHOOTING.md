# LAB-A troubleshooting

| Symptom | Likely cause | What to do |
| --- | --- | --- |
| `workspace/` does not exist | `init.sh` was not run | Run `bash labs/lab-a-foundations/scripts/init.sh` |
| `python3: command not found` | Python is not on PATH | Install Python 3.10+ and retry |
| Tests fail with `ModuleNotFoundError: meridian_lab` | Test runner cwd is wrong | Use `scripts/test.sh`; it sets `PYTHONPATH` to the workspace |
| All tests fail after a partial edit | Syntax error | Run `python3 -m py_compile workspace/meridian_lab/*.py` |
| Tests pass locally but report import fails | Report JSON missing required fields | Use `scripts/test.sh --report` rather than hand-writing JSON |
| Reset did not restore bugs | Edited `starter/` instead of `workspace/` | Restore `starter/` from git, then run `scripts/reset.sh` |
| SQLite errors about missing table | Database was not initialized | Tests create a temporary database; do not point tests at a personal DB |

This lab is offline. Network failures are unrelated to LAB-A.
