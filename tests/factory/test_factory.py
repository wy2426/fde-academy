import json
import pathlib
import subprocess
import tempfile
import unittest
import zipfile
import sys

from factory.run import allowed, load_task, changes, scoped, verify
from factory.package_pilot import build, LEARNER, FACILITATOR, digest

class FactoryTests(unittest.TestCase):
    def test_task_and_scope(self):
        task=load_task("lab-i")
        self.assertTrue(allowed("labs/lab-i-responsible-deployment/README.md",task["allowed_paths"]))
        self.assertFalse(allowed("labs/lab-i-responsible-deployment-other/x",task["allowed_paths"]))
        self.assertFalse(allowed("app/src/lib/auth.ts",task["allowed_paths"]))
        with self.assertRaises(ValueError):
            load_task("../lab-i")
    def test_plan_no_model_calls(self):
        p=subprocess.run([sys.executable,"factory/run.py","--task","lab-i"],capture_output=True,text=True,check=True)
        data=json.loads(p.stdout)
        self.assertEqual(data["mode"],"plan-only")
        self.assertEqual(data["agent_calls"],0)
        self.assertEqual(data["max_agent_calls"],4)
    def test_scope_in_real_git_checkout(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp)
            def git(*args):
                subprocess.run(["git",*args],cwd=root,check=True,capture_output=True)
            git("init");git("config","user.email","test@example.invalid");git("config","user.name","Test")
            (root/"protected.txt").write_text("baseline")
            git("add",".");git("commit","-m","base")
            (root/"allowed").mkdir();(root/"allowed"/"work.py").write_text("print('hello')")
            task={"allowed_paths":["allowed/"]}
            self.assertEqual(scoped(root,task),["allowed/work.py"])
            (root/"protected.txt").write_text("changed")
            with self.assertRaises(RuntimeError):
                scoped(root,task)
    def test_role_separated_reproducible_packages(self):
        with tempfile.TemporaryDirectory() as tmp:
            d=pathlib.Path(tmp); a=d/"a.zip";b=d/"b.zip";c=d/"c.zip"
            self.assertEqual(build(a,LEARNER,"learner"),build(b,LEARNER,"learner"))
            build(c,LEARNER+FACILITATOR,"facilitator")
            with zipfile.ZipFile(a) as z:
                self.assertNotIn("policy_reference.py",z.namelist())
                self.assertNotIn("pilot.html",z.namelist())
                manifest=json.loads(z.read("MANIFEST.json"))
                for name,sha in manifest["files"].items():
                    self.assertEqual(digest(z.read(name)),sha)
            with zipfile.ZipFile(c) as z:
                self.assertIn("policy_reference.py",z.namelist())
                self.assertIn("PILOT_RUNBOOK.md",z.namelist())

if __name__=="__main__":
    unittest.main()
