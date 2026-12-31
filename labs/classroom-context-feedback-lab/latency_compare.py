"""Compare an intentionally sequential reference workflow with bundled context."""
import json,random,tempfile,time,statistics,math,sys,platform
from pathlib import Path
from client import Client
ARGS={"course_id":"science-101","assignment_id":"carbon-cycle","submission_id":"demo-a"}
def p95(v):return sorted(v)[math.ceil(.95*len(v))-1]
def baseline(c):
 ok,items=c.call("list_assignments",course_id=ARGS["course_id"]);assert ok
 a=next(x for x in items["assignments"] if x["assignment_id"]==ARGS["assignment_id"])
 ok,ctx=c.call("get_submission_context",**ARGS);assert ok
 assert a["title"]==ctx["title"] and a["rubric"]==ctx["rubric"]
 return {k:ctx[k] for k in ("title","rubric","submission_excerpt")}
def bundled(c):
 ok,ctx=c.call("get_submission_context",**ARGS);assert ok
 return {k:ctx[k] for k in ("title","rubric","submission_excerpt")}
def main():
 rng=random.Random(2027);times={"sequential":[],"bundled":[]};matches=0;N=600
 with tempfile.TemporaryDirectory() as t,Client("teacher-alex",Path(t)/"state.json") as c:
  flows={"sequential":baseline,"bundled":bundled}
  for _ in range(20):
   assert baseline(c)==bundled(c)
  for _ in range(N):
   order=list(flows);rng.shuffle(order);pair={}
   for k in order:
    t0=time.perf_counter_ns();pair[k]=flows[k](c);times[k].append((time.perf_counter_ns()-t0)/1e6)
   matches+=pair["sequential"]==pair["bundled"]
 stats={k:{"p50_ms":statistics.median(v),"p95_ms":p95(v)} for k,v in times.items()}
 result={"pairs":N,"output_matches":matches,"order":"seeded randomized paired runs after 20 warmup pairs",
 "task":"Return title, rubric, submission excerpt for known, authorized assignment ID; source output exact equality checked.",
 "sequential":"list_assignments then get_submission_context (2 stdio round trips)",
 "bundled":"get_submission_context (1 stdio round trip, already returns required fields)",
 "latency":stats,
 "p50_reduction_pct":100*(1-stats["bundled"]["p50_ms"]/stats["sequential"]["p50_ms"]),
 "p95_reduction_pct":100*(1-stats["bundled"]["p95_ms"]/stats["sequential"]["p95_ms"]),
 "platform":platform.platform(),"python":platform.python_version(),
 "limits":"Synthetic local warmed subprocess only; no LLM, network, real teacher workflow or learner outcome measurement. Baseline intentionally redundant for known IDs, not observed prior product or manual workflow."}
 print(json.dumps(result,indent=2));return 0 if matches==N else 1
if __name__=="__main__":sys.exit(main())
