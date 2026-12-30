import test from "node:test";
import assert from "node:assert/strict";
import { parseCapstoneReport, CONTRACTS } from "../../app/src/lib/capstone-report.ts";
const good = {schema:"meridian.contract.v1",mode:"starter",form:"pre",tests:18,passed:18,failed:[],critical_pass:true,elapsed_seconds:1,simulated:true,learner_mastery:false};
test("accepts consistent synthetic learner test reports without awarding mastery", () => { const parsed=parseCapstoneReport(good); assert.equal(parsed.passed, CONTRACTS.length); assert.equal(parsed.learner_mastery,false); });
test("rejects reference solutions and fabricated mastery", () => { for(const patch of [{mode:"reference"},{learner_mastery:true},{simulated:false}]) assert.throws(()=>parseCapstoneReport({...good,...patch})); });
test("critical failures must agree with named tests", () => {const failed=["test_04_isolation"];assert.equal(parseCapstoneReport({...good,failed,passed:17,critical_pass:false}).critical_pass,false);assert.throws(()=>parseCapstoneReport({...good,failed,passed:17}));});
test("rejects wrong denominator, duplicate names, invented names, bad time and counts", () => { for(const patch of [{tests:1},{failed:["test_01_health","test_01_health"],passed:16},{failed:["not-real"],passed:17},{elapsed_seconds:-1},{passed:19},{form:"unknown"}]) assert.throws(()=>parseCapstoneReport({...good,...patch})); });
