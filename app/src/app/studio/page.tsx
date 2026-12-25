"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function StudioPage() {
  const [data, setData] = useState<{
    traceability_rows: number;
    traceability: Record<string, string>[];
    work_packages: { id: string; title: string; status: string }[];
    lab_tracks: { id: string; title: string; status: string }[];
    feedback: { id: string; defect_class: string; target: string; summary: string; created_at: string }[];
  } | null>(null);
  const [defectClass, setDefectClass] = useState("instructional");
  const [target, setTarget] = useState("LAB-A");
  const [summary, setSummary] = useState("");
  const [details, setDetails] = useState("");

  async function load() {
    setData(await api("/api/studio"));
  }

  useEffect(() => {
    void load();
  }, []);

  async function submit() {
    await api("/api/studio", {
      method: "POST",
      body: JSON.stringify({ defect_class: defectClass, target, summary, details }),
    });
    setSummary("");
    setDetails("");
    await load();
  }

  if (!data) return <p>Loading curriculum studio…</p>;

  return (
    <div className="grid">
      <h2>Curriculum Studio</h2>
      <p className="muted">
        Requirements traceability matrix ({data.traceability_rows} rows), work packages, lab status, and defect reporting.
        Technical defects are distinct from instructional defects.
      </p>
      <div className="card">
        <h3>Work packages</h3>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {data.work_packages.map((wp) => (
              <tr key={wp.id}>
                <td className="mono">{wp.id}</td>
                <td>{wp.title}</td>
                <td>{String(wp.status)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>Lab tracks</h3>
        <ul>
          {data.lab_tracks.map((track) => (
            <li key={track.id}>
              {track.id} {track.title} — {track.status}
            </li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h3>Traceability matrix ({data.traceability_rows} rows)</h3>
        <table>
          <thead>
            <tr>
              <th>Requirement</th>
              <th>Competency</th>
              <th>Lab</th>
              <th>Assessment</th>
            </tr>
          </thead>
          <tbody>
            {data.traceability.map((row) => (
              <tr key={row.requirement_id}>
                <td className="mono">{row.requirement_id}</td>
                <td>{row.competency_id}</td>
                <td>{row.lab_id}</td>
                <td>{row.assessment_id}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>Report a curriculum defect</h3>
        <div className="field">
          <label htmlFor="class">Class</label>
          <select id="class" value={defectClass} onChange={(e) => setDefectClass(e.target.value)}>
            <option value="technical">Technical defect</option>
            <option value="instructional">Instructional defect</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="target">Target</label>
          <input id="target" value={target} onChange={(e) => setTarget(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="summary">Summary</label>
          <input id="summary" value={summary} onChange={(e) => setSummary(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="details">Details</label>
          <textarea id="details" rows={4} value={details} onChange={(e) => setDetails(e.target.value)} />
        </div>
        <button className="btn" onClick={() => void submit()}>
          Submit feedback
        </button>
      </div>
      <div className="card">
        <h3>Feedback backlog</h3>
        <ul>
          {data.feedback.map((row) => (
            <li key={row.id}>
              [{row.defect_class}] {row.target}: {row.summary}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
