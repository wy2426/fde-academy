"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function EvidencePage() {
  const [rows, setRows] = useState<
    { id: string; kind: string; title: string; provenance: string; version: string; verification_status: string; created_at: string }[]
  >([]);
  const [kind, setKind] = useState("reflection");
  const [title, setTitle] = useState("");
  const [provenance, setProvenance] = useState("learner");

  async function load() {
    const data = await api<{ evidence: typeof rows }>("/api/evidence");
    setRows(data.evidence);
  }

  useEffect(() => {
    void load();
  }, []);

  async function add() {
    await api("/api/evidence", {
      method: "POST",
      body: JSON.stringify({ kind, title, provenance, payload: { note: title } }),
    });
    setTitle("");
    await load();
  }

  return (
    <div className="grid">
      <h2>Evidence Vault</h2>
      <p className="muted">Each record stores provenance, date, version, and verification status.</p>
      <div className="card">
        <div className="field">
          <label htmlFor="kind">Kind</label>
          <select id="kind" value={kind} onChange={(e) => setKind(e.target.value)}>
            <option value="commit">commit</option>
            <option value="pr">PR</option>
            <option value="code_artifact">code artifact</option>
            <option value="lab_test_report">lab test report</option>
            <option value="eval_dataset">eval dataset</option>
            <option value="adr">ADR</option>
            <option value="walkthrough">walkthrough</option>
            <option value="assessment_result">assessment result</option>
            <option value="reflection">reflection</option>
            <option value="curriculum_defect">curriculum defect</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="prov">Provenance</label>
          <input id="prov" value={provenance} onChange={(e) => setProvenance(e.target.value)} />
        </div>
        <button className="btn" onClick={() => void add()}>
          Add evidence
        </button>
      </div>
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>When</th>
              <th>Kind</th>
              <th>Title</th>
              <th>Provenance</th>
              <th>Version</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.created_at}</td>
                <td>{row.kind}</td>
                <td>{row.title}</td>
                <td>{row.provenance}</td>
                <td>{row.version}</td>
                <td>{row.verification_status}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
