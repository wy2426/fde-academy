"""Local release lab. Starts real processes from synthetic versioned artifacts."""
from dataclasses import dataclass
import hashlib
from http.client import HTTPException
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request

SERVICE = '''
from http.server import BaseHTTPRequestHandler, HTTPServer
from pathlib import Path
import json
import sys

VERSION = __VERSION__
HEALTHY = __HEALTHY__

class Handler(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/health":
            code, body = (200 if HEALTHY else 503), {"version": VERSION, "healthy": HEALTHY}
        elif self.path == "/work":
            code, body = 200, {"version": VERSION, "response": "synthetic support release " + VERSION}
        else:
            code, body = 404, {"error": "not found"}
        data = json.dumps(body).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)
    def log_message(self, *args):
        pass

server = HTTPServer(("127.0.0.1", 0), Handler)
Path(sys.argv[1]).write_text(str(server.server_port))
server.serve_forever()
'''

@dataclass(frozen=True)
class Artifact:
    version: str
    path: Path
    sha256: str

@dataclass
class Process:
    artifact: Artifact
    handle: subprocess.Popen
    port: int

    def request(self, path="/health"):
        try:
            with urllib.request.urlopen(f"http://127.0.0.1:{self.port}{path}", timeout=1) as r:
                return r.status, json.load(r)
        except urllib.error.HTTPError as e:
            return e.code, json.load(e)

    def stop(self):
        if self.handle.poll() is None:
            self.handle.terminate()
            try:
                self.handle.wait(timeout=2)
            except subprocess.TimeoutExpired:
                self.handle.kill()
                self.handle.wait(timeout=2)

def build_artifact(directory, version, healthy=True):
    if version not in ("v1", "v2", "bad"):
        raise ValueError("Unknown lab fixture release")
    path = Path(directory) / (version + ".py")
    source = SERVICE.replace("__VERSION__", repr(version)).replace("__HEALTHY__", repr(healthy))
    data = source.encode()
    # Fail instead of overwriting existing versioned content.
    with path.open("xb") as f:
        f.write(data)
    return Artifact(version, path, hashlib.sha256(data).hexdigest())

def start(artifact):
    if hashlib.sha256(artifact.path.read_bytes()).hexdigest() != artifact.sha256:
        raise ValueError("Artifact integrity check failed")
    with tempfile.TemporaryDirectory(prefix="lab-i-ready-") as tmp:
        ready = Path(tmp) / "port"
        handle = subprocess.Popen([sys.executable, "-I", str(artifact.path), str(ready)],
                                  stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        try:
            deadline = time.monotonic() + 5
            while time.monotonic() < deadline:
                if handle.poll() is not None:
                    raise RuntimeError("Candidate exited before startup")
                try:
                    port = int(ready.read_text())
                    if 0 < port < 65536:
                        return Process(artifact, handle, port)
                except (FileNotFoundError, ValueError):
                    pass
                time.sleep(.025)
            raise RuntimeError("Startup deadline exceeded")
        except BaseException:
            Process(artifact, handle, 0).stop()
            raise

class ReleaseManager:
    def __init__(self):
        self.active = None
        self.previous = None
        self.events = []

    def candidate_ok(self, candidate):
        try:
            code, data = candidate.request("/health")
            return code == 200 and data.get("healthy") is True and data.get("version") == candidate.artifact.version
        except (OSError, HTTPException, ValueError):
            return False

    def deploy(self, artifact):
        candidate = start(artifact)
        try:
            if not self.candidate_ok(candidate):
                self.events.append({"event": "candidate_rejected", "version": artifact.version, "sha256": artifact.sha256})
                candidate.stop()
                return False
        except BaseException:
            candidate.stop()
            raise
        old = self.active
        self.active = candidate
        if old:
            self.previous = old.artifact
            old.stop()
        self.events.append({"event": "promoted", "version": artifact.version, "sha256": artifact.sha256})
        return True

    def rollback(self):
        if self.previous is None:
            return False
        target = self.previous
        result = self.deploy(target)
        if result:
            self.events.append({"event": "rollback", "version": target.version, "sha256": target.sha256})
        return result

    def close(self):
        if self.active:
            self.active.stop()
            self.active = None

    def __enter__(self):
        return self

    def __exit__(self, *exc):
        self.close()
