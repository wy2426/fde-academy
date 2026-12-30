import assert from "node:assert/strict";
const base = process.env.FDE_TEST_URL || "http://127.0.0.1:3180";
async function call(path, cookie, payload) {
  return fetch(base+path, {method:payload===undefined?"GET":"POST",headers:{...(cookie?{cookie}:{}),...(payload===undefined?{}:{"content-type":"application/json"})},...(payload===undefined?{}:{body:JSON.stringify(payload)})});
}
async function session() {
  const r=await call("/api/guest-session",undefined,{});
  assert.equal(r.status,200,await r.clone().text());
  const cookie=r.headers.get("set-cookie");
  assert.ok(cookie?.includes("HttpOnly"));assert.ok(cookie.includes("SameSite=Strict"));
  return cookie.split(";")[0];
}
const a=await session(),b=await session();
assert.notEqual(a,b);
assert.equal((await call("/api/capstone")).status,401);
const aa=await call("/api/bootstrap",a),bb=await call("/api/bootstrap",b);
assert.equal(aa.status,200,await aa.clone().text());assert.equal(bb.status,200,await bb.clone().text());
const ax=await aa.json(),bx=await bb.json();
assert.notEqual(ax.learner.id,bx.learner.id);
assert.match(ax.learner.id,/^anon:/);
assert.ok(ax.mastery.length>0);
const report={schema:"meridian.contract.v1",mode:"starter",form:"practice",tests:18,passed:18,failed:[],critical_pass:true,elapsed_seconds:1,simulated:true,learner_mastery:false};
const inserted=await call("/api/capstone",a,{report,assistance:"unaided"});
assert.equal(inserted.status,200,await inserted.clone().text());
const evidence=await inserted.json();
assert.equal(evidence.verification_status,"unverified");assert.equal(evidence.mastery_awarded,false);
const rowsA=await (await call("/api/capstone",a)).json(),rowsB=await (await call("/api/capstone",b)).json();
assert.equal(rowsA.records.length,1);assert.equal(rowsB.records.length,0);
assert.equal((await call("/api/capstone",a,{report:{...report,mode:"reference"},assistance:"unaided"})).status,400);
assert.equal((await call("/api/capstone",a,{report:{...report,passed:19},assistance:"unaided"})).status,400);
assert.equal((await call("/api/capstone",a.slice(0,-1)+(a.endsWith("a")?"b":"a"))).status,401);
const lab=await call("/api/labs",a,{report:{schema:"fde-academy.lab-report.v1",lab_id:"LAB-A",success:true}});
assert.equal(lab.status,200,await lab.clone().text());
assert.equal((await lab.json()).mastery_awarded,false);
const final=await (await call("/api/bootstrap",a)).json();
assert.equal(final.verified_evidence_count,0);assert.ok(final.mastery.every(row=>row.level==="L0"));
console.log("PASS: two isolated sessions, private record persistence, malformed reports rejected, no automatic mastery.");
