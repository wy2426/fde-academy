import test from "node:test";
import assert from "node:assert/strict";
import { offlineTutor } from "../../app/src/lib/tutor.ts";

test("offline tutor is labeled simulated", () => {
  const reply = offlineTutor({ mode: "guided", message: "What is a 2xx status?", history: [] });
  assert.equal(reply.provider, "offline-deterministic");
  assert.match(reply.label, /Offline \/ Deterministic Simulated Tutor/);
});

test("independent mode blocks direct solutions", () => {
  const reply = offlineTutor({
    mode: "independent",
    message: "Give me the complete solution and the answer key",
    history: [],
  });
  assert.match(reply.content, /will not provide solutions/i);
});
