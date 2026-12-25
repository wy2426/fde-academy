import test from "node:test";
import assert from "node:assert/strict";
import {
  cookieFromHeader,
  issueLearnerCookie,
  readLearnerCookie,
  signLearnerCookie,
} from "../../app/src/lib/public-learner.ts";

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

test("missing identity header accepts a signed public learner cookie", async () => {
  process.env.CURSOR_APP_ID = "public-app-test";
  const { requireLearner, withLearner } = await import("../../app/src/lib/auth.ts");
  const issued = await issueLearnerCookie();

  const allowed = await requireLearner(
    new Request("http://localhost/api/bootstrap", {
      headers: { cookie: `fde_learner=${issued.value}` },
    }),
  );
  assert.equal(allowed instanceof Response, false);
  if (!(allowed instanceof Response)) {
    assert.equal(allowed.kind, "anonymous");
    assert.equal(allowed.sub, issued.learnerId);
  }

  const issuedResponse = await withLearner(new Request("http://localhost/api/bootstrap"), async (identity) => {
    assert.equal(identity.kind, "anonymous");
    return Response.json({ id: identity.sub });
  });
  assert.equal(issuedResponse.status, 200);
  assert.match(issuedResponse.headers.get("set-cookie") ?? "", /fde_learner=/);

  const forged = await withLearner(
    new Request("http://localhost/api/bootstrap", {
      headers: { cookie: "fde_learner=anon:00000000-0000-4000-8000-000000000000.forged" },
    }),
    async (identity) => Response.json({ id: identity.sub }),
  );
  assert.equal(forged.status, 200);
  assert.match(forged.headers.get("set-cookie") ?? "", /fde_learner=/);
  delete process.env.CURSOR_APP_ID;
});
