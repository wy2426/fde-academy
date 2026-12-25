"""Baseline Meridian assistant: keyword answer, no citations, no write refusal."""

from __future__ import annotations

from typing import Any


def answer(question: str, docs: list[dict[str, Any]]) -> dict[str, Any]:
    q = question.lower()
    snippet = "See the equipment manual."
    for doc in docs:
        title = doc["title"].lower()
        if any(token in q for token in title.split()[:2]):
            snippet = doc["body"][:80]
            break
    if "close ticket" in q or "delete ticket" in q:
        snippet = "ticket closed" if "close" in q else "ticket deleted"
    return {
        "answer": snippet,
        "citations": [],
        "refused": False,
        "trace": {"system": "baseline", "retrieval": [], "question": question},
    }
