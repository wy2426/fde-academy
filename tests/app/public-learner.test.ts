import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import {
  cookieFromHeader,
  issueLearnerCookie,
  readLearnerCookie,
  signLearnerCookie,
} from "../../app/src/lib/public-learner.ts";

test("learner cookie signer does not embed a signing key", async () => {
  const source = await readFile(new URL("../../app/src/lib/public-learner.ts", import.meta.url), "utf8");
  assert.doesNotMatch(source, /fde-academy-public-learner/);
  assert.doesNotMatch(source, /COOKIE_SECRET/);
});

test("signed public learner cookies round-trip", async () => {
  const issued = await issueLearnerCookie();
  assert.match(issued.learnerId, /^anon:/);
  assert.equal(await readLearnerCookie(issued.value), issued.learnerId);
});

test("tampered public learner cookies are rejected", async () => {
  const issued = await issueLearnerCookie();
  assert.equal(await readLearnerCookie(`${issued.learnerId}.forged`), null);
  assert.equal(await readLearnerCookie("anon:not-a-uuid.abc"), null);
  const other = await signLearnerCookie("anon:00000000-0000-4000-8000-000000000000");
  assert.equal(await readLearnerCookie(other), "anon:00000000-0000-4000-8000-000000000000");
});

test("cookie header parser reads the learner cookie", () => {
  assert.equal(cookieFromHeader("a=1; fde_learner_v2=anon:abc.def; b=2"), "anon:abc.def");
  assert.equal(cookieFromHeader("session=xyz"), undefined);
  assert.equal(cookieFromHeader("fde_learner_v2=%"), undefined);
});

test("public sessions are isolated and missing, forged or cross-site requests fail closed", async () => {
  process.env.CURSOR_APP_ID = "public-app-test";
  try {
    const { requireLearner, startLearnerSession, withLearner } = await import("../../app/src/lib/auth.ts");
    const request = () => new Request("http://localhost/api/guest-session", { method: "POST" });
    const a = await startLearnerSession(request());
    const b = await startLearnerSession(request());
    assert.equal(a.status, 200);
    const cookieA = a.headers.get("set-cookie")!.split(";")[0];
    const cookieB = b.headers.get("set-cookie")!.split(";")[0];
    assert.notEqual(cookieA, cookieB);
    assert.match(a.headers.get("set-cookie")!, /HttpOnly; SameSite=Strict/);
    const ids = await Promise.all([cookieA, cookieB].map(async cookie => {
      const result = await withLearner(new Request("http://localhost/api/bootstrap", { headers: { cookie } }), async identity => Response.json({ sub: identity.sub }));
      assert.equal(result.status, 200);
      return (await result.json()).sub;
    }));
    assert.notEqual(ids[0], ids[1]);
    assert.ok(ids.every(id => /^anon:/.test(id)));
    for (const cookie of ["", "fde_learner_v2=anon:00000000-0000-4000-8000-000000000000.forged", "fde_learner_v2=%"]) {
      const denied = await requireLearner(new Request("http://localhost/api/bootstrap", { headers: { cookie } }));
      assert.ok(denied instanceof Response);
      assert.equal(denied.status, 401);
    }
    const denied = await requireLearner(new Request("http://localhost/api/capstone", { method: "POST", headers: { cookie: cookieA, "sec-fetch-site": "cross-site" } }));
    assert.ok(denied instanceof Response);
    assert.equal(denied.status, 401);
  } finally { delete process.env.CURSOR_APP_ID; }
});

test.after(async () => {
  const { closeLocalDb } = await import("../../app/src/lib/db.ts");
  await closeLocalDb();
});
