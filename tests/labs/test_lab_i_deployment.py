import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

LAB=Path(__file__).resolve().parents[2]/"labs"/"lab-i-responsible-deployment"

class DeploymentLabTest(unittest.TestCase):
    def test_starter_fails_on_health_and_rollback_reference_passes(self):
        with tempfile.TemporaryDirectory() as t:
            for target in ("starter","reference"):
                path=Path(t)/(target+".json")
                result=subprocess.run([sys.executable,str(LAB/"test_release.py"),"--target",target,"--report",str(path)],
                                      cwd=LAB,capture_output=True,text=True,timeout=40)
                self.assertTrue(path.exists(),result.stdout+result.stderr)
                report=json.loads(path.read_text())
                self.assertEqual(report["tests"],7)
                if target=="starter":
                    self.assertNotEqual(result.returncode,0)
                    self.assertEqual(set(report["failed"]),{"test_03_unhealthy_candidate_preserves_serving_process","test_04_rollback_runs_prior_artifact"})
                else:
                    self.assertEqual(result.returncode,0,result.stdout+result.stderr)
                    self.assertEqual(report["passed"],7)
                self.assertFalse(report["learner_mastery"])

if __name__=="__main__":
    unittest.main()
