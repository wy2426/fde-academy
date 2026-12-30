import argparse
import importlib
import json
from pathlib import Path
import tempfile
import unittest
from core import build_artifact

MANAGER = None

class ReleaseContracts(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        d = Path(self.tmp.name)
        self.v1 = build_artifact(d, "v1")
        self.v2 = build_artifact(d, "v2")
        self.bad = build_artifact(d, "bad", healthy=False)
        self.m = MANAGER()
        self.addCleanup(self.m.close)

    def test_01_real_process_and_version(self):
        self.assertTrue(self.m.deploy(self.v1))
        self.assertIsNone(self.m.active.handle.poll())
        self.assertEqual(self.m.active.request("/work")[1]["version"], "v1")

    def test_02_healthy_candidate_promotes_distinct_artifact(self):
        self.assertTrue(self.m.deploy(self.v1))
        old = self.m.active
        self.assertTrue(self.m.deploy(self.v2))
        self.assertNotEqual(old.artifact.sha256, self.m.active.artifact.sha256)
        self.assertIsNotNone(old.handle.poll())
        self.assertEqual(self.m.active.request()[1], {"version":"v2","healthy":True})

    def test_03_unhealthy_candidate_preserves_serving_process(self):
        self.assertTrue(self.m.deploy(self.v1))
        old = self.m.active
        self.assertFalse(self.m.deploy(self.bad))
        self.assertIs(self.m.active, old)
        self.assertEqual(old.request()[0], 200)
        self.assertEqual(self.m.events[-1]["event"], "candidate_rejected")

    def test_04_rollback_runs_prior_artifact(self):
        self.assertTrue(self.m.deploy(self.v1))
        self.assertTrue(self.m.deploy(self.v2))
        before = self.m.active
        self.assertTrue(self.m.rollback())
        self.assertIsNotNone(before.handle.poll())
        self.assertEqual(self.m.active.artifact.sha256, self.v1.sha256)
        self.assertEqual(self.m.active.request("/work")[1]["version"], "v1")
        self.assertEqual(self.m.events[-1]["event"], "rollback")

    def test_05_tamper_does_not_replace_active_release(self):
        self.assertTrue(self.m.deploy(self.v1))
        old = self.m.active
        self.v2.path.write_text("tampered")
        with self.assertRaises(ValueError):
            self.m.deploy(self.v2)
        self.assertIs(self.m.active, old)
        self.assertEqual(old.request()[0], 200)

    def test_06_no_rollback_without_prior_release(self):
        self.assertTrue(self.m.deploy(self.v1))
        self.assertFalse(self.m.rollback())
        self.assertEqual(self.m.active.request()[1]["version"], "v1")

    def test_07_close_terminates_process(self):
        self.assertTrue(self.m.deploy(self.v1))
        active = self.m.active
        self.m.close()
        self.assertIsNotNone(active.handle.poll())
        self.assertIsNone(self.m.active)

if __name__ == "__main__":
    p = argparse.ArgumentParser()
    p.add_argument("--target", choices=["starter","reference"], default="starter")
    p.add_argument("--report", type=Path)
    a = p.parse_args()
    MANAGER = importlib.import_module(a.target).LearnerReleaseManager
    result = unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(ReleaseContracts))
    report = {"schema":"fde-academy.lab-report.v1","lab_id":"LAB-I","source":"local versioned-release exercise",
              "success":result.wasSuccessful(),"target":a.target,"tests":result.testsRun,
              "passed":result.testsRun-len(result.failures)-len(result.errors),
              "failed":[t._testMethodName for t,_ in result.failures+result.errors],
              "scope":"local release vertical slice","simulated_customer":True,"learner_mastery":False}
    print(json.dumps(report, indent=2))
    if a.report:
        a.report.write_text(json.dumps(report,indent=2)+"\n")
    raise SystemExit(0 if result.wasSuccessful() else 1)
