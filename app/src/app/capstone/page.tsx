"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";
import { CAPSTONE_STAGES, parseCapstoneReport, type CapstoneReport } from "@/lib/capstone-report";
type RecordRow = { id: string; title: string; verification_status: string; created_at: string };
const source = "https://github.com/wy2426/fde-academy/tree/main/capstone/enterprise-deployment";
export default function CapstonePage() {
  const [records,setRecords]=useState<RecordRow[]>([]);
  const [raw,setRaw]=useState("");
  const [assistance,setAssistance]=useState("");
  const [commit,setCommit]=useState("");
  const [message,setMessage]=useState("");
  const [error,setError]=useState("");
  const [busy,setBusy]=useState(false);
  const [loaded,setLoaded]=useState(false);
  async function load() {
    try { const data=await api<{records:RecordRow[]}>("/api/capstone");setRecords(data.records);setLoaded(true);setError(""); }
    catch(err) {setLoaded(false);setError(String(err));}
  }
  useEffect(()=>{void load();},[]);
  let parsed: CapstoneReport | undefined;
  if(raw.trim()) {try{parsed=parseCapstoneReport(JSON.parse(raw));}catch{/* show validation state below */}}
  async function submit() {
    if(!parsed || !assistance || busy)return;
    setBusy(true);setMessage("");setError("");
    try {
      await api("/api/capstone",{method:"POST",body:JSON.stringify({report:parsed,assistance,commit:commit.trim()})});
      setMessage("Saved as unverified software evidence. No mastery awarded.");setRaw("");setCommit("");setAssistance("");await load();
    } catch(err){setError(String(err));} finally{setBusy(false);}
  }
  return <div className="grid">
    <div className="card"><p className="muted">CAPSTONE / MERIDIAN INDUSTRIAL SYSTEMS</p><h2>Enterprise Deployment Challenge</h2>
      <p>Build a reliable technical support assistant in a fictional customer environment. Work through an actual local HTTP service, revise code, test failure handling, and document handoff.</p>
      <p className="warn">Offline simulation; not a real customer deployment, OpenAI certification, or proof of independent mastery. No employer data.</p>
      <p><a href={source} target="_blank" rel="noreferrer">Open executable source and learner guide</a>{" · "}<Link href="/simulator">Customer discovery simulator</Link>{" · "}<Link href="/path">Learning pathway</Link></p>
    </div>
    <div className="grid cols-2">{CAPSTONE_STAGES.map((stage,index)=><div className="card" key={stage.title}><p className="muted">0{index+1} / {stage.tracks}</p><h3>{stage.title}</h3><p>{stage.output}</p></div>)}</div>
    <div className="card"><h3>Run the local practice environment</h3><p>Clone the main branch. Python 3.10+ only. In the capstone directory:</p>
      <pre style={{whiteSpace:"pre-wrap"}}>python3 service.py --mode starter --form practice --db practice.sqlite</pre>
      <p>Open <code>http://127.0.0.1:8765</code> in your browser. In a second terminal, edit the learner policy and run:</p>
      <pre style={{whiteSpace:"pre-wrap"}}>python3 test_capstone.py --mode starter --form practice --report learner-practice.json</pre>
      <p className="muted">Use fresh starter copies for supervised pre/post forms. A/B equivalence and transfer require a real pilot; reference code is public, not a hidden answer key.</p>
    </div>
    <div className="card"><h3>Import your contract report</h3><p>All imported reports are unverified. The elapsed time is test execution time, not time to complete the learning task. Reviewer assessment is separate.</p>
      <label htmlFor="cap-file">Local JSON report</label><input id="cap-file" type="file" accept=".json,application/json" onChange={async e=>{const file=e.target.files?.[0];if(file){if(file.size>12000){setError("Report too large");return;}setRaw(await file.text());setError("");}}}/>
      <label htmlFor="cap-json">Or paste JSON</label><textarea id="cap-json" rows={5} value={raw} onChange={e=>setRaw(e.target.value)} style={{width:"100%"}}/>
      {parsed?<p className="ok">{parsed.form}: {parsed.passed}/{parsed.tests} contracts; critical checks {parsed.critical_pass?"pass":"not all passed"}.</p>:raw.trim()?<p className="bad">Invalid or reference report. Use a consistent meridian.contract.v1 starter report.</p>:null}
      <div className="field"><label htmlFor="cap-mode">Assistance (required)</label><select id="cap-mode" value={assistance} onChange={e=>setAssistance(e.target.value)}><option value="">Select mode</option><option value="unaided">Unaided</option><option value="AI-assisted">AI-assisted</option><option value="facilitator-assisted">Facilitator-assisted</option></select></div>
      <div className="field"><label htmlFor="cap-commit">Git revision (optional)</label><input id="cap-commit" value={commit} maxLength={64} onChange={e=>setCommit(e.target.value)}/></div>
      <button className="btn" disabled={!parsed||!assistance||busy} onClick={()=>void submit()}>{busy?"Saving…":"Save evidence"}</button>
      {message&&<p className="ok" role="status">{message}</p>}{error&&<p className="bad" role="alert">{error}</p>}
    </div>
    <div className="card"><h3>Your evidence records</h3><p className="muted">Private to this signed guest or verified host identity. Export reviewed human-performance evidence separately.</p>
      {!loaded?<p>Evidence unavailable. Check your browser session. <button className="btn secondary" onClick={()=>void load()}>Retry</button></p>:records.length===0?<p>No reports imported yet.</p>:<ul>{records.map(r=><li key={r.id}>{r.title} — {r.verification_status} · {r.created_at}</li>)}</ul>}
      <p><Link href="/evidence">Evidence Vault</Link>{" · "}<Link href="/analytics">Learning Analytics</Link></p>
    </div>
    <div className="card"><h3>Facilitator pilot</h3><p>Use the local pilot dashboard and independent reviewer rubric. Recruit 3–5 consenting engineers; collect pseudonymous, reviewed paired pre/post results and feedback. No participants or outcomes claimed yet.</p><a href="https://github.com/wy2426/fde-academy/blob/main/capstone/enterprise-deployment/pilot.html" target="_blank" rel="noreferrer">Pilot dashboard source</a></div>
  </div>;
}
