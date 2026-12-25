"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function AssessmentsPage() {
  const [data, setData] = useState<{
    assessments: { id: string; title: string; type: string; modes: string[]; held_out: boolean }[];
    formative_items: { id: string; prompt: string; rubric: string[] }[];
    attempts: unknown[];
    note: string;
  } | null>(null);
  const [mode, setMode] = useState("independent");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState("");

  async function load() {
    setData(await api("/api/assessments"));
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit() {
    const payload = await api("/api/assessments", {
      method: "POST",
      body: JSON.stringify({
        assessment_id: "ASSESS-JUDGMENT",
        mode,
        assistance: { used_ai: mode !== "independent", hints: mode === "guided" },
        answers: { "FORM-01": answer },
      }),
    });
    setResult(JSON.stringify(payload, null, 2));
    await load();
  }

  if (!data) return <p>Loading assessments…</p>;

  return (
    <div className="grid">
      <h2>Assessment Center</h2>
      <p className="muted">{data.note}</p>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Type</th>
              <th>Modes</th>
              <th>Held-out</th>
            </tr>
          </thead>
          <tbody>
            {data.assessments.map((row) => (
              <tr key={row.id}>
                <td className="mono">{row.id}</td>
                <td>{row.title}</td>
                <td>{row.type}</td>
                <td>{row.modes.join(", ")}</td>
                <td>{row.held_out ? "yes" : "no"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>ASSESS-JUDGMENT</h3>
        <p>{data.formative_items[0]?.prompt}</p>
        <p className="muted">Rubric: {data.formative_items[0]?.rubric.join("; ")}</p>
        <div className="field">
          <label htmlFor="mode">Mode</label>
          <select id="mode" value={mode} onChange={(e) => setMode(e.target.value)}>
            <option value="guided">Guided Practice</option>
            <option value="professional">Professional AI-Assisted Execution</option>
            <option value="independent">Independent Understanding Assessment</option>
          </select>
        </div>
        <textarea rows={5} value={answer} onChange={(e) => setAnswer(e.target.value)} />
        <button className="btn" onClick={() => void submit()}>
          Submit assessment
        </button>
        {result ? <pre className="mono">{result}</pre> : null}
      </div>
      <div className="card">
        <h3>Attempts</h3>
        <pre className="mono">{JSON.stringify(data.attempts, null, 2)}</pre>
      </div>
    </div>
  );
}
