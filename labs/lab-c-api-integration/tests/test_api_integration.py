"""LAB-C tests against the local Responses API mock. Live tests are opt-in."""

from __future__ import annotations

import json
import os
import socket
import sys
import unittest
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT / "mock_server"))

from responses_mock import MOCK_KEY, serve  # noqa: E402
from responses_client.client import (  # noqa: E402
    ResponsesClient,
    ResponsesClientError,
)


def _free_port() -> int:
    with socket.socket(socket.AF_INET, socket.SOCK_STREAM) as sock:
        sock.bind(("127.0.0.1", 0))
        return int(sock.getsockname()[1])


def _configure(base_url: str, **kwargs) -> None:
    body = json.dumps(kwargs).encode("utf-8")
    request = urllib.request.Request(
        f"{base_url}/__lab__/configure",
        data=body,
        method="POST",
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(request, timeout=2) as response:
        response.read()


class MockServerTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.port = _free_port()
        cls.server = serve(port=cls.port)
        cls.base_url = f"http://127.0.0.1:{cls.port}"

    @classmethod
    def tearDownClass(cls) -> None:
        cls.server.shutdown()
        cls.server.server_close()

    def setUp(self) -> None:
        _configure(
            self.base_url,
            fail_429_remaining=0,
            fail_503_remaining=0,
            delay_seconds=0.0,
            force_refusal=False,
            force_incomplete=False,
            force_invalid_json_output=False,
        )
        os.environ["OPENAI_API_KEY"] = MOCK_KEY
        os.environ["OPENAI_BASE_URL"] = self.base_url
        os.environ["OPENAI_MODEL"] = "gpt-6-luna"

    def _client(self, **kwargs) -> ResponsesClient:
        defaults = {
            "base_url": self.base_url,
            "api_key": MOCK_KEY,
            "model": "gpt-6-luna",
            "timeout_seconds": 1.0,
            "max_retries": 3,
        }
        defaults.update(kwargs)
        return ResponsesClient(**defaults)

    def test_successful_structured_call(self) -> None:
        client = self._client()
        result = client.create("How do I replace a PMP-100 seal?")
        self.assertIn("structured", result)
        self.assertIn("answer", result["structured"])
        self.assertIsInstance(result["structured"]["citations"], list)
        self.assertGreaterEqual(len(result["structured"]["citations"]), 1)

    def test_missing_api_key_fails(self) -> None:
        client = self._client(api_key="")
        with self.assertRaises(ResponsesClientError):
            client.create("hello")

    def test_retries_after_429_then_succeeds(self) -> None:
        _configure(self.base_url, fail_429_remaining=2)
        client = self._client()
        result = client.create("retry please")
        self.assertEqual(result["status"], "completed")

    def test_timeout_on_slow_mock(self) -> None:
        _configure(self.base_url, delay_seconds=1.5)
        client = self._client(timeout_seconds=0.3, max_retries=0)
        with self.assertRaises(ResponsesClientError) as ctx:
            client.create("slow")
        self.assertIn("timed out", str(ctx.exception).lower())

    def test_invalid_structured_output_rejected(self) -> None:
        _configure(self.base_url, force_invalid_json_output=True)
        client = self._client()
        with self.assertRaises(ResponsesClientError):
            client.create("bad json")

    def test_refusal_is_not_treated_as_answer(self) -> None:
        _configure(self.base_url, force_refusal=True)
        client = self._client()
        with self.assertRaises(ResponsesClientError):
            client.create("unsafe")

    def test_incomplete_response_rejected(self) -> None:
        _configure(self.base_url, force_incomplete=True)
        client = self._client()
        with self.assertRaises(ResponsesClientError):
            client.create("truncate")

    def test_usage_and_cost_are_recorded(self) -> None:
        client = self._client()
        result = client.create("usage")
        self.assertIn("usage", result)
        self.assertEqual(result["usage"]["input_tokens"], 24)
        self.assertEqual(result["usage"]["output_tokens"], 36)
        self.assertGreater(result["usage"]["estimated_cost_usd"], 0)
        self.assertEqual(len(client.usage_log), 1)

    def test_does_not_call_deprecated_endpoints(self) -> None:
        source = Path(sys.modules["responses_client.client"].__file__).read_text(encoding="utf-8")
        self.assertNotIn("/v1/assistants", source)
        self.assertNotIn("/v1/completions", source)
        self.assertNotIn("/v1/evals", source)
        self.assertIn("/v1/responses", source)


@unittest.skipUnless(
    os.environ.get("FDE_LAB_C_LIVE") == "1" and os.environ.get("OPENAI_API_KEY"),
    "Live Responses API test is opt-in (set FDE_LAB_C_LIVE=1 and OPENAI_API_KEY)",
)
class LiveResponsesTests(unittest.TestCase):
    def test_live_smoke(self) -> None:
        client = ResponsesClient(
            base_url=os.environ.get("OPENAI_BASE_URL", "https://api.openai.com"),
            timeout_seconds=30,
            max_retries=1,
        )
        result = client.create(
            'Return JSON only: {"answer":"ok","citations":["live-smoke"]}'
        )
        self.assertIn("structured", result)


if __name__ == "__main__":
    unittest.main()
