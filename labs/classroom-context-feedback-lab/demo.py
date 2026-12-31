"""Interactive synthetic-only human approval walkthrough."""
import tempfile,subprocess,sys
from pathlib import Path
from client import Client,SERVER
C={"course_id":"science-101","assignment_id":"carbon-cycle","submission_id":"demo-a"}
def main():
 with tempfile.TemporaryDirectory(prefix="classroom-lab-") as tmp:
  state=Path(tmp)/"state.json"
  with Client("reader-jamie",state) as r:
   print("Reader stage (expected deny):",r.call("stage_feedback",**C,draft="Explain an additional process."))
  with Client("teacher-alex",state) as c:
   print("Visible course:",c.call("list_courses"))
   print("Grounded read:",c.call("get_submission_context",**C))
   print("Cross-course attempt (expected deny):",c.call("list_assignments",course_id="math-201"))
   print("Injection fixture:",c.call("get_submission_context",**dict(C,submission_id="demo-b")))
   ok,d=c.call("stage_feedback",**C,draft="You named two reservoirs. Explain how respiration returns carbon dioxide to the atmosphere.")
   pid=d["proposal_id"]
   print("Staged:",d)
   print("Before approval (expected deny):",c.call("commit_feedback",proposal_id=pid),flush=True)
   review=subprocess.run([sys.executable,"-B",str(SERVER),"--actor","teacher-alex","--state",str(state),"--review",pid])
   if review.returncode: print("Review declined; no release.");return
   print("After approval:",c.call("commit_feedback",proposal_id=pid))
   print("Replay (expected deny):",c.call("commit_feedback",proposal_id=pid))
   print("No network or Google Classroom write; disposable local state only.")
if __name__=="__main__":main()
