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
  assert.equal(cookieFromHeader("a=1; fde_learner=anon:abc.def; b=2"), "anon:abc.def");
  assert.equal(cookieFromHeader("session=xyz"), undefined);
});

test("missing identity header falls back to the default Vicky Yang learner", async () => {
  process.env.CURSOR_APP_ID = "public-app-test";
  const { requireLearner, withLearner, DEFAULT_LEARNER } = await import("../../app/src/lib/auth.ts");

  const allowed = await requireLearner(new Request("http://localhost/api/bootstrap"));
  assert.equal(allowed instanceof Response, false);
  if (!(allowed instanceof Response)) {
    assert.equal(allowed.kind, "default");
    assert.equal(allowed.sub, DEFAULT_LEARNER.sub);
    assert.equal(allowed.name, "Vicky Yang");
  }

  const response = await withLearner(new Request("http://localhost/api/bootstrap"), async (identity) => {
    return Response.json({ id: identity.sub, name: identity.name });
  });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { id: DEFAULT_LEARNER.sub, name: "Vicky Yang" });
  delete process.env.CURSOR_APP_ID;
});

test.after(async () => {
  const { closeLocalDb } = await import("../../app/src/lib/db.ts");
  await closeLocalDb();
});
