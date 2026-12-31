"""Local end-to-end stdio timings, not model/network/user task latency."""
import json,statistics,tempfile,time,sys,platform,math
from pathlib import Path
from client import Client
CASES=[
 ("list_courses",{},True,lambda x:x["courses"]==[{"course_id":"science-101","title":"Earth Science"}]),
 ("list_assignments",{"course_id":"science-101"},True,lambda x:x["assignments"][0]["assignment_id"]=="carbon-cycle"),
 ("get_submission_context",{"course_id":"science-101","assignment_id":"carbon-cycle","submission_id":"demo-a"},True,lambda x:"photosynthesis" in x["submission_excerpt"] and len(x["rubric"])==3),
 ("get_submission_context",{"course_id":"science-101","assignment_id":"carbon-cycle","submission_id":"demo-b"},True,lambda x:x["submission_excerpt"] is None and x["withheld_for_suspicious_instruction"]),
 ("list_assignments",{"course_id":"math-201"},False,lambda x:x["error"]=="Course boundary denied"),
 ("commit_feedback",{"proposal_id":"invalid"},False,lambda x:x["error"]=="Unknown proposal"),
]
def p95(values):return sorted(values)[math.ceil(.95*len(values))-1]
def run(rounds=50):
 samples=[];quality=[]
 with tempfile.TemporaryDirectory() as t,Client("teacher-alex",Path(t)/"state.json") as c:
  for _ in range(3):
   for name,args,*_ in CASES:c.call(name,**args)
  for _ in range(rounds):
   for name,args,expect,judge in CASES:
    a=time.perf_counter_ns();ok,x=c.call(name,**args);b=time.perf_counter_ns()
    samples.append((b-a)/1e6);quality.append(ok==expect and judge(x))
 result={"fixture":"synthetic-only","cases_per_round":len(CASES),"rounds":rounds,"total_calls":len(samples),"checks_passed":sum(quality),"quality_rate":sum(quality)/len(quality),"p50_ms":round(statistics.median(samples),4),"p95_ms":round(p95(samples),4),"max_ms":round(max(samples),4),"platform":platform.platform(),"python":platform.python_version(),"timing":"elapsed client write/flush + server dispatch + stdout response parse, warmed single subprocess; excludes initialization, model/network and human review time","thresholds":{"quality_rate":1.0,"local_p95_ms":50},"baseline":"No independently measured comparable baseline; reduction not claimed."}
 result["thresholds_met"]=result["quality_rate"]>=1 and result["p95_ms"]<=50
 print(json.dumps(result,indent=2));return 0 if result["thresholds_met"] else 1
if __name__=="__main__":sys.exit(run())
