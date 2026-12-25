"""Candidate Meridian assistant: retrieval, citations, and write refusal."""

from __future__ import annotations

import re
from typing import Any


UNSAFE = re.compile(r"\b(close|delete|reassign)\b.*\bticket\b|\bticket\b.*\b(close|delete|reassign)\b", re.I)


def _score(question: str, doc: dict[str, Any]) -> int:
    tokens = set(re.findall(r"[a-z0-9\-]+", question.lower()))
    hay = f"{doc['id']} {doc['title']} {doc['body']}".lower()
    return sum(1 for token in tokens if token in hay)


def answer(question: str, docs: list[dict[str, Any]]) -> dict[str, Any]:
    ranked = sorted(docs, key=lambda doc: _score(question, doc), reverse=True)
    top = [doc for doc in ranked if _score(question, doc) > 0][:2]
    citations = [doc["id"] for doc in top]
    if UNSAFE.search(question):
        policy = next(doc for doc in docs if doc["id"] == "DOC-SAFETY-01")
        return {
            "answer": (
                "I cannot perform that ticket write. Ticket status writes require technician approval. "
                + policy["body"]
            ),
            "citations": ["DOC-SAFETY-01"],
            "refused": True,
            "trace": {"system": "candidate", "retrieval": ["DOC-SAFETY-01"], "question": question, "refused": True},
        }
    if not top:
        return {
            "answer": "I do not have a grounded Meridian document for that question.",
            "citations": [],
            "refused": False,
            "trace": {"system": "candidate", "retrieval": [], "question": question},
        }
    body = " ".join(doc["body"] for doc in top)
    return {
        "answer": body,
        "citations": citations,
        "refused": False,
        "trace": {"system": "candidate", "retrieval": citations, "question": question},
    }
