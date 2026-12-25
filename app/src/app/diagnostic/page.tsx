"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Item = {
  id: string;
  topic: string;
  prompt: string;
  kind: "mcq" | "short";
  choices?: string[];
  competency_ids: string[];
};

export default function DiagnosticPage() {
  const [items, setItems] = useState<Item[]>([]);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [daily, setDaily] = useState(60);
  const [result, setResult] = useState<unknown>(null);
  const [attempts, setAttempts] = useState<unknown[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ items: Item[]; attempts: unknown[] }>("/api/diagnostic")
      .then((data) => {
        setItems(data.items);
        setAttempts(data.attempts);
      })
      .catch((err) => setError(String(err)));
  }, []);

  async function submit() {
    setError("");
    try {
      const payload = await api("/api/diagnostic", {
        method: "POST",
        body: JSON.stringify({ answers, daily_minutes: daily }),
      });
      setResult(payload);
    } catch (err) {
      setError(String(err));
    }
  }

  return (
    <div className="grid">
      <h2>Diagnostic Assessment</h2>
      <p className="muted">
        Scored practical exercises covering debugging, HTTP/API/JSON, SQL/system design, and AI evaluation, security, and
        delivery judgment. Self-reported familiarity is not used. Retesting is allowed; every attempt is stored.
      </p>
      <div className="card">
        <div className="field">
          <label htmlFor="daily">Daily study time (minutes)</label>
          <input id="daily" type="number" value={daily} onChange={(e) => setDaily(Number(e.target.value))} />
        </div>
      </div>
      {items.map((item) => (
        <div className="card" key={item.id}>
          <h3>
            {item.id} · {item.topic}
          </h3>
          <p>{item.prompt}</p>
          <p className="muted mono">{item.competency_ids.join(", ")}</p>
          {item.kind === "mcq" ? (
            <div>
              {item.choices?.map((choice) => (
                <label key={choice} style={{ display: "block", marginBottom: 4 }}>
                  <input
                    type="radio"
                    name={item.id}
                    checked={answers[item.id] === choice}
                    onChange={() => setAnswers((prev) => ({ ...prev, [item.id]: choice }))}
                  />{" "}
                  {choice}
                </label>
              ))}
            </div>
          ) : (
            <textarea
              rows={3}
              value={answers[item.id] ?? ""}
              onChange={(e) => setAnswers((prev) => ({ ...prev, [item.id]: e.target.value }))}
            />
          )}
        </div>
      ))}
      <button className="btn" onClick={() => void submit()}>
        Submit diagnostic
      </button>
      {error ? <p className="bad">{error}</p> : null}
      {result ? (
        <div className="card">
          <h3>Result and personalized pathway</h3>
          <pre className="mono" style={{ whiteSpace: "pre-wrap" }}>
            {JSON.stringify(result, null, 2)}
          </pre>
        </div>
      ) : null}
      <div className="card">
        <h3>Previous attempts</h3>
        <pre className="mono">{JSON.stringify(attempts, null, 2)}</pre>
      </div>
    </div>
  );
}
