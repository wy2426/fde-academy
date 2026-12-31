"""Minimal subprocess MCP client for this lab's reproducible local demo."""
import json,subprocess,sys
from pathlib import Path
SERVER=Path(__file__).with_name("connector.py")
class Client:
 def __init__(self,actor,state):
  self.p=subprocess.Popen([sys.executable,"-B",str(SERVER),"--actor",actor,"--state",str(state)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
  self.i=0
  self.init=self.req("initialize",{"protocolVersion":"2025-11-25","capabilities":{},"clientInfo":{"name":"lab-client","version":"0.1"}})
  self.send({"jsonrpc":"2.0","method":"notifications/initialized"})
 def send(self,obj):
  self.p.stdin.write(json.dumps(obj)+"\n");self.p.stdin.flush()
 def req(self,method,params=None):
  self.i+=1;self.send({"jsonrpc":"2.0","id":self.i,"method":method,"params":params or {}})
  line=self.p.stdout.readline()
  if not line: raise RuntimeError("MCP server closed unexpectedly")
  res=json.loads(line)
  if res["id"]!=self.i: raise RuntimeError("Mismatched JSON-RPC id")
  return res
 def call(self,name,**args):
  res=self.req("tools/call",{"name":name,"arguments":args})["result"]
  return not res["isError"],json.loads(res["content"][0]["text"])
 def close(self):
  self.p.stdin.close();self.p.wait(timeout=3);self.p.stdout.close()
 def __enter__(self): return self
 def __exit__(self,*exc):self.close()
