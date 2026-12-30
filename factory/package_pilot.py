#!/usr/bin/env python3
"""Build deterministic, role-separated pilot ZIPs from reviewed synthetic source."""
import argparse
import hashlib
import json
from pathlib import Path
import zipfile

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "capstone" / "enterprise-deployment"
LEARNER = ("service.py", "policy_starter.py", "test_capstone.py", "console.html")
FACILITATOR = ("pilot.html", "PILOT_RUNBOOK.md", "VERIFICATION.md", "README.md", "policy_reference.py")
GUIDE = """# Meridian learner workspace
Independent educational project; fictional data, not an official OpenAI program.
Python 3.10+; extract the archive first. Run locally only:

    python3 service.py --mode starter --form practice --db practice.sqlite
    python3 test_capstone.py --mode starter --form practice --report learner-practice.json

Open http://127.0.0.1:8765 in the browser. Edit policy_starter.py and rerun tests.
Pre/post forms are assigned by the facilitator. Do not use solutions in independent mode.
Submit the observed test report, code diff, technical decision record and a live explanation.
Reference answers are intentionally absent from this archive but are public in the project repository.
This is an offline synthetic simulation; never use employer data, secrets, or expose the demo server to the internet.
"""
def digest(data):
    return hashlib.sha256(data).hexdigest()

def build(path, names, role, source=SOURCE):
    entries = {name:(source/name).read_bytes() for name in names}
    if role == "learner":
        entries["START_HERE.md"] = GUIDE.encode()
    manifest = {"schema":"fde.pilot-package.v1","role":role,"synthetic":True,
                "files":{name:digest(data) for name,data in sorted(entries.items())},
                "assessment_warning":"Public source is not a private held-out exam."}
    entries["MANIFEST.json"] = (json.dumps(manifest,sort_keys=True,indent=2)+"\n").encode()
    with zipfile.ZipFile(path,"w",compression=zipfile.ZIP_DEFLATED) as z:
        for name,data in sorted(entries.items()):
            entry = zipfile.ZipInfo(name, date_time=(2020,1,1,0,0,0))
            entry.compress_type = zipfile.ZIP_DEFLATED
            entry.external_attr = 0o644 << 16
            z.writestr(entry,data)
    return digest(path.read_bytes())

def main():
    p=argparse.ArgumentParser()
    p.add_argument("--output",type=Path,required=True)
    args=p.parse_args()
    args.output.mkdir(parents=True,exist_ok=True)
    checksums={}
    for role,names in (("learner",LEARNER),("facilitator",LEARNER+FACILITATOR)):
        path=args.output/f"meridian-{role}.zip"
        checksums[path.name]=build(path,names,role)
    (args.output/"SHA256SUMS.txt").write_text("".join(f"{h}  {n}\n" for n,h in sorted(checksums.items())))
    print(json.dumps(checksums,indent=2))

if __name__ == "__main__":
    main()
