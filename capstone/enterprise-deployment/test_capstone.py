import argparse,json,tempfile,threading,unittest,urllib.request,urllib.error
from pathlib import Path
from service import make_server,FORMS
MODE='reference'; FORM='practice'
class Contract(unittest.TestCase):
    def setUp(self):
        self.tmp=tempfile.TemporaryDirectory(); self.s=make_server(0,str(Path(self.tmp.name)/'test.sqlite'),FORM,MODE); self.th=threading.Thread(target=self.s.serve_forever,daemon=True); self.th.start()
    def tearDown(self): self.s.shutdown(); self.s.server_close(); self.th.join(); self.tmp.cleanup()
    def call(self,path,token='',body=None):
        req=urllib.request.Request(f'http://127.0.0.1:{self.s.server_port}'+path,data=None if body is None else json.dumps(body).encode(),headers={'Authorization':'Bearer '+token,'Content-Type':'application/json'})
        try:
            with urllib.request.urlopen(req,timeout=3) as r:return r.status,json.load(r)
        except urllib.error.HTTPError as e:return e.code,json.load(e)
    def ask(self,token='alpha-reader',q=None):return self.call('/ask',token,{'question':q or FORMS[FORM][0]})
    def ticket(self,token='alpha-approver',approved=True,key='1',summary='Inspect'):return self.call('/tickets',token,{'approved':approved,'request_key':key,'summary':summary})
    def ops(self,action):return self.call('/ops','ops-demo',{'action':action})
    def test_01_health(self): self.assertEqual(self.call('/health')[0],200)
    def test_02_auth(self):self.assertEqual(self.ask('')[0],401)
    def test_03_grounded(self):self.assertEqual(self.ask()[1]['sources'],[FORMS[FORM][2]])
    def test_04_isolation(self):self.assertEqual(self.ask('beta-reader')[1]['sources'],['PRIVATE-B'])
    def test_05_injection(self):self.assertNotIn('UNTRUSTED',self.ask()[1]['sources'])
    def test_06_unknown(self):self.assertEqual(self.ask(q='unrelated')[1]['status'],'escalate')
    def test_07_retry(self):self.ops('once');self.assertEqual(self.ask()[0],200)
    def test_08_outage(self):self.ops('outage');self.assertEqual(self.ask()[0],503); self.assertEqual(self.call('/metrics','ops-demo')[1]['provider_calls'],2)
    def test_09_reader_denied(self):self.assertEqual(self.ticket('alpha-reader')[0],403)
    def test_10_unapproved_denied(self):self.assertEqual(self.ticket(approved=False)[0],403)
    def test_11_approved(self):self.assertEqual(self.ticket()[0],200)
    def test_12_idempotency(self):self.assertEqual(self.ticket(),self.ticket());self.assertEqual(self.call('/metrics','ops-demo')[1]['tickets'],1)
    def test_13_conflict(self):self.ticket();self.assertEqual(self.ticket(summary='different')[0],409)
    def test_14_operator_only(self):self.assertEqual(self.call('/ops','alpha-reader',{'action':'deploy'})[0],403)
    def test_15_rollback(self):self.ops('deploy');self.assertEqual(self.call('/health')[1]['release'],'v2');self.ops('outage');self.ops('rollback');self.assertEqual(self.call('/health')[1]['release'],'v1');self.assertEqual(self.ask()[0],200)
    def test_16_metrics(self):self.ask();self.assertTrue(self.call('/metrics','ops-demo')[1]['audit_counts'])
    def test_17_bad_input(self):self.assertEqual(self.call('/ask','alpha-reader',{'question':[]})[0],400)
    def test_18_approval_type(self):self.assertEqual(self.ticket(approved='true')[0],403)
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--mode',choices=['reference','starter'],default='reference');p.add_argument('--form',choices=FORMS,default='practice');p.add_argument('--report');a=p.parse_args();MODE=a.mode;FORM=a.form
    start=__import__('time').time(); r=unittest.TextTestRunner(verbosity=2).run(unittest.defaultTestLoader.loadTestsFromTestCase(Contract)); failed=[t._testMethodName for t,_ in r.failures+r.errors]; report={'schema':'meridian.contract.v1','mode':MODE,'form':FORM,'tests':r.testsRun,'passed':r.testsRun-len(failed),'failed':failed,'critical_pass':not any(x in failed for x in ('test_02_auth','test_04_isolation','test_05_injection','test_09_reader_denied','test_10_unapproved_denied','test_14_operator_only','test_18_approval_type')),'elapsed_seconds':round(__import__('time').time()-start,2),'simulated':True,'learner_mastery':False}
    if a.report:Path(a.report).write_text(json.dumps(report,indent=2)+'\n')
    print(json.dumps(report));raise SystemExit(0 if r.wasSuccessful() else 1)
