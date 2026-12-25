"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function AnalyticsPage() {
  const [data, setData] = useState<unknown>(null);
  const [layer1, setLayer1] = useState("");
  const [failureClass, setFailureClass] = useState("A");
  const [note, setNote] = useState("");

  async function load() {
    setData(await api("/api/analytics"));
  }

  useEffect(() => {
    void load();
  }, []);

  async function importLayer1() {
    await api("/api/analytics", { method: "POST", body: JSON.stringify({ layer1: JSON.parse(layer1) }) });
    await load();
  }

  async function classify() {
    await api("/api/analytics", {
      method: "POST",
      body: JSON.stringify({ failure: { class: failureClass, note } }),
    });
    await load();
  }

  return (
    <div className="grid">
      <h2>Learning Analytics</h2>
      <p className="muted">
        Layer 1 is AI system performance from executed eval harness runs. Layer 2 is human performance from real learner
        attempts. Simulated data is labeled. No fabricated metrics.
      </p>
      <div className="card">
        <a href="/api/analytics/export?format=json">Export JSON</a>
        {" · "}
        <a href="/api/analytics/export?format=csv">Export CSV</a>
      </div>
      <div className="card">
        <h3>Import Layer 1 eval JSON</h3>
        <textarea rows={8} value={layer1} onChange={(e) => setLayer1(e.target.value)} />
        <button className="btn" onClick={() => void importLayer1()}>
          Import Layer 1
        </button>
      </div>
      <div className="card">
        <h3>Classify a learning failure (A–F)</h3>
        <select value={failureClass} onChange={(e) => setFailureClass(e.target.value)}>
          <option value="A">A — Missing prerequisite</option>
          <option value="B">B — Misunderstood concept</option>
          <option value="C">C — Implementation defect</option>
          <option value="D">D — Lab or environment issue</option>
          <option value="E">E — Instructional defect</option>
          <option value="F">F — Assessment or integrity issue</option>
        </select>
        <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="btn secondary" onClick={() => void classify()}>
          Record classification
        </button>
      </div>
      <div className="card">
        <pre className="mono" style={{ whiteSpace: "pre-wrap" }}>
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    </div>
  );
}
