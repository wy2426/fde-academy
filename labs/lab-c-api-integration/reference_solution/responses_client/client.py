"""Reference Responses API client: timeout, retries, validation, usage accounting."""

from __future__ import annotations

import json
import os
import time
import urllib.error
import urllib.request
from typing import Any

# Prices from OPENAI_DOCS_VERIFIED.md retrieved 2026-12-25. Re-check before live cost estimates.
PRICE_PER_MILLION = {
    "gpt-6.3-astra": {"input": 8.0, "output": 40.0},
    "gpt-6.2-sol": {"input": 2.0, "output": 10.0},
    "gpt-6.1-terra": {"input": 1.0, "output": 5.0},
    "gpt-6-luna": {"input": 0.1, "output": 0.5},
}

RETRYABLE = {429, 500, 502, 503, 504}


class ResponsesClientError(Exception):
    pass


class ResponsesRefusalError(ResponsesClientError):
    pass


class ResponsesIncompleteError(ResponsesClientError):
    pass


class ResponsesValidationError(ResponsesClientError):
    pass


def estimate_cost_usd(model: str, input_tokens: int, output_tokens: int) -> float:
    prices = PRICE_PER_MILLION.get(model, PRICE_PER_MILLION["gpt-6-luna"])
    return (input_tokens / 1_000_000) * prices["input"] + (output_tokens / 1_000_000) * prices["output"]


def _extract_output_text(payload: dict[str, Any]) -> str:
    if payload.get("output_text"):
        return str(payload["output_text"])
    for item in payload.get("output") or []:
        for content in item.get("content") or []:
            if content.get("type") == "refusal":
                raise ResponsesRefusalError(content.get("refusal") or "model refused")
            if content.get("type") == "output_text":
                return str(content.get("text") or "")
    return ""


def _has_refusal(payload: dict[str, Any]) -> str | None:
    for item in payload.get("output") or []:
        for content in item.get("content") or []:
            if content.get("type") == "refusal":
                return str(content.get("refusal") or "model refused")
    return None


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
        body = json.dumps(
            {
                "model": self.model,
                "input": user_input,
                "store": False,
            }
        ).encode("utf-8")
        last_error: Exception | None = None
        attempts = self.max_retries + 1
        for attempt in range(attempts):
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
                with urllib.request.urlopen(request, timeout=self.timeout_seconds) as response:
                    payload = json.loads(response.read().decode("utf-8"))
                return self._validate_and_account(payload)
            except urllib.error.HTTPError as exc:
                last_error = ResponsesClientError(f"HTTP {exc.code}")
                if exc.code in RETRYABLE and attempt < attempts - 1:
                    time.sleep(0.05 * (2**attempt))
                    continue
                raise last_error from exc
            except TimeoutError as exc:
                last_error = ResponsesClientError("request timed out")
                if attempt < attempts - 1:
                    time.sleep(0.05 * (2**attempt))
                    continue
                raise last_error from exc
            except urllib.error.URLError as exc:
                if isinstance(exc.reason, TimeoutError) or "timed out" in str(exc).lower():
                    last_error = ResponsesClientError("request timed out")
                    if attempt < attempts - 1:
                        time.sleep(0.05 * (2**attempt))
                        continue
                    raise last_error from exc
                raise ResponsesClientError(str(exc)) from exc
        raise last_error or ResponsesClientError("request failed")

    def _validate_and_account(self, payload: dict[str, Any]) -> dict[str, Any]:
        refusal = _has_refusal(payload)
        if refusal:
            raise ResponsesRefusalError(refusal)
        if payload.get("status") == "incomplete":
            raise ResponsesIncompleteError(str((payload.get("incomplete_details") or {}).get("reason") or "incomplete"))
        text = _extract_output_text(payload)
        try:
            structured = json.loads(text)
        except json.JSONDecodeError as exc:
            raise ResponsesValidationError("structured output is not valid JSON") from exc
        if not isinstance(structured, dict) or "answer" not in structured or "citations" not in structured:
            raise ResponsesValidationError("structured output missing answer or citations")
        if not isinstance(structured["citations"], list):
            raise ResponsesValidationError("citations must be a list")
        usage = payload.get("usage") or {}
        input_tokens = int(usage.get("input_tokens") or 0)
        output_tokens = int(usage.get("output_tokens") or 0)
        record = {
            "model": payload.get("model") or self.model,
            "input_tokens": input_tokens,
            "output_tokens": output_tokens,
            "estimated_cost_usd": estimate_cost_usd(payload.get("model") or self.model, input_tokens, output_tokens),
            "response_id": payload.get("id"),
        }
        self.usage_log.append(record)
        return {
            "id": payload.get("id"),
            "status": payload.get("status"),
            "structured": structured,
            "usage": record,
            "raw": payload,
        }
