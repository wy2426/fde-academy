"""Starter client: incomplete on purpose.

Defects:
- no timeout
- no retries
- no structured output validation
- no usage/cost accounting
- treats any 200 as success even when status is incomplete
"""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from typing import Any


class ResponsesClientError(Exception):
    pass


class ResponsesClient:
    def __init__(
        self,
        base_url: str | None = None,
        api_key: str | None = None,
        model: str | None = None,
        timeout_seconds: float = 10.0,
        max_retries: int = 3,
    ) -> None:
        self.base_url = (base_url or os.environ.get("OPENAI_BASE_URL") or "http://127.0.0.1:8765").rstrip("/")
        self.api_key = (os.environ.get("OPENAI_API_KEY") or "") if api_key is None else api_key
        self.model = model or os.environ.get("OPENAI_MODEL") or "gpt-6-luna"
        self.timeout_seconds = timeout_seconds
        self.max_retries = max_retries
        self.usage_log: list[dict[str, Any]] = []

    def create(self, user_input: str) -> dict[str, Any]:
        if not self.api_key:
            raise ResponsesClientError("OPENAI_API_KEY is not set")
        body = json.dumps({"model": self.model, "input": user_input}).encode("utf-8")
        request = urllib.request.Request(
            f"{self.base_url}/v1/responses",
            data=body,
            method="POST",
            headers={
                "Authorization": f"Bearer {self.api_key}",
                "Content-Type": "application/json",
            },
        )
        try:
            # Starter defect: timeout is ignored.
            with urllib.request.urlopen(request) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except urllib.error.HTTPError as exc:
            raise ResponsesClientError(f"HTTP {exc.code}") from exc
        # Starter defect: returns raw payload without validation or usage accounting.
        return payload
