#!/usr/bin/env python3
"""Deterministic local mock of POST /v1/responses. Offline by default."""

from __future__ import annotations

import json
import os
import threading
import time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from typing import Any
from urllib.parse import urlparse

MOCK_KEY = os.environ.get("LAB_C_MOCK_KEY", "lab-c-mock-key")
STATE = {
    "fail_429_remaining": 0,
    "fail_503_remaining": 0,
    "delay_seconds": 0.0,
    "force_refusal": False,
    "force_incomplete": False,
    "force_invalid_json_output": False,
}


def reset_state() -> None:
    STATE["fail_429_remaining"] = 0
    STATE["fail_503_remaining"] = 0
    STATE["delay_seconds"] = 0.0
    STATE["force_refusal"] = False
    STATE["force_incomplete"] = False
    STATE["force_invalid_json_output"] = False


def _structured_answer(user_text: str) -> dict[str, Any]:
    return {
        "answer": f"Meridian mock answer for: {user_text[:120]}",
        "citations": ["DOC-PUMP-SEAL-01"],
        "confidence": "mock",
    }


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format: str, *args: Any) -> None:  # noqa: A003
        return

    def _send(self, code: int, payload: dict[str, Any]) -> None:
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        if path == "/health":
            self._send(200, {"ok": True, "mode": "offline-mock"})
            return
        if path == "/__lab__/state":
            self._send(200, dict(STATE))
            return
        self._send(404, {"error": "not found"})

    def do_POST(self) -> None:  # noqa: N802
        path = urlparse(self.path).path
        length = int(self.headers.get("Content-Length", "0"))
        raw = self.rfile.read(length) if length else b"{}"
        try:
            payload = json.loads(raw.decode("utf-8") or "{}")
        except json.JSONDecodeError:
            payload = {}

        if path == "/__lab__/configure":
            for key in STATE:
                if key in payload:
                    STATE[key] = payload[key]
            self._send(200, dict(STATE))
            return

        if path != "/v1/responses":
            self._send(404, {"error": {"message": "Use POST /v1/responses. Deprecated endpoints are not mocked."}})
            return

        auth = self.headers.get("Authorization", "")
        if auth != f"Bearer {MOCK_KEY}":
            self._send(401, {"error": {"message": "invalid api key", "type": "invalid_request_error"}})
            return

        if STATE["delay_seconds"]:
            time.sleep(float(STATE["delay_seconds"]))

        if int(STATE["fail_429_remaining"]) > 0:
            STATE["fail_429_remaining"] = int(STATE["fail_429_remaining"]) - 1
            self._send(429, {"error": {"message": "rate limited", "type": "rate_limit_error"}})
            return

        if int(STATE["fail_503_remaining"]) > 0:
            STATE["fail_503_remaining"] = int(STATE["fail_503_remaining"]) - 1
            self._send(503, {"error": {"message": "unavailable", "type": "server_error"}})
            return

        if "prompt" in payload and "input" not in payload:
            self._send(400, {"error": {"message": "legacy prompt field is not accepted; send input"}})
            return

        user_text = payload.get("input", "")
        if isinstance(user_text, list):
            user_text = json.dumps(user_text)
        user_text = str(user_text)

        if STATE["force_refusal"]:
            self._send(
                200,
                {
                    "id": "resp_mock_refusal",
                    "object": "response",
                    "status": "completed",
                    "model": payload.get("model", "gpt-6-luna"),
                    "output": [
                        {
                            "type": "message",
                            "role": "assistant",
                            "content": [{"type": "refusal", "refusal": "Mock refusal for safety testing."}],
                        }
                    ],
                    "output_text": "",
                    "usage": {"input_tokens": 12, "output_tokens": 8, "total_tokens": 20},
                },
            )
            return

        if STATE["force_incomplete"]:
            self._send(
                200,
                {
                    "id": "resp_mock_incomplete",
                    "object": "response",
                    "status": "incomplete",
                    "incomplete_details": {"reason": "max_output_tokens"},
                    "model": payload.get("model", "gpt-6-luna"),
                    "output_text": "{\"answer\":",
                    "usage": {"input_tokens": 12, "output_tokens": 4, "total_tokens": 16},
                },
            )
            return

        structured = _structured_answer(user_text)
        output_text = "{not-json" if STATE["force_invalid_json_output"] else json.dumps(structured)
        self._send(
            200,
            {
                "id": "resp_mock_ok",
                "object": "response",
                "status": "completed",
                "model": payload.get("model", "gpt-6-luna"),
                "output": [
                    {
                        "type": "message",
                        "role": "assistant",
                        "content": [{"type": "output_text", "text": output_text}],
                    }
                ],
                "output_text": output_text,
                "usage": {"input_tokens": 24, "output_tokens": 36, "total_tokens": 60},
            },
        )


def serve(host: str = "127.0.0.1", port: int = 8765) -> ThreadingHTTPServer:
    server = ThreadingHTTPServer((host, port), Handler)
    thread = threading.Thread(target=server.serve_forever, daemon=True)
    thread.start()
    return server


if __name__ == "__main__":
    port = int(os.environ.get("LAB_C_MOCK_PORT", "8765"))
    httpd = ThreadingHTTPServer(("127.0.0.1", port), Handler)
    print(f"LAB-C mock Responses API on http://127.0.0.1:{port} (offline)")
    httpd.serve_forever()
