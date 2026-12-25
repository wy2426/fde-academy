"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Bootstrap = {
  recommended_mission: string;
  current_objective: string;
  blockers: string[];
  next_assessment: string;
  logged_minutes: number;
  verified_evidence_count: number;
  mastery: { competency_id: string; level: string; evidence_count: number }[];
  curriculum_progress: {
    competencies_total: number;
    competencies_at_l3_or_higher: number;
    implemented_labs: string[];
    planned_labs: string[];
  };
  tutor: { label: string };
  viewer: { name: string; simulated_local_viewer: boolean };
};

export default function CommandCenterPage() {
  const [data, setData] = useState<Bootstrap | null>(null);
  const [error, setError] = useState("");
  const [minutes, setMinutes] = useState(30);

  async function load() {
    try {
      setData(await api<Bootstrap>("/api/bootstrap"));
    } catch (err) {
      setError(String(err));
    }
  }

  useEffect(() => {
    void load();
  }, []);

  async function logTime() {
    await api("/api/sessions", { method: "POST", body: JSON.stringify({ minutes, activity: "study" }) });
    await load();
  }

  if (error) return <p className="bad">{error}</p>;
  if (!data) return <p>Loading command center…</p>;

  return (
    <div className="grid">
      <h2>Command Center</h2>
      <p className="muted">
        {data.verified_evidence_count === 0 && data.mastery.every((row) => row.level === "L0")
          ? "Fresh learner state: all competencies L0, 0 verified evidence."
          : "Mastery and evidence below come from stored diagnostic, assessment, and lab records."}{" "}
        Viewing content does not grant mastery.
        {data.viewer.simulated_local_viewer ? " Local preview uses a simulated viewer identity." : ""}
      </p>
      <div className="grid cols-3">
        <div className="card">
          <h3>Today&apos;s recommended mission</h3>
          <p>{data.recommended_mission}</p>
        </div>
        <div className="card">
          <h3>Current objective</h3>
          <p>{data.current_objective}</p>
        </div>
        <div className="card">
          <h3>Next assessment</h3>
          <p className="mono">{data.next_assessment}</p>
        </div>
        <div className="card">
          <h3>Logged learning time</h3>
          <p>{data.logged_minutes} minutes</p>
        </div>
        <div className="card">
          <h3>Verified evidence records</h3>
          <p>{data.verified_evidence_count}</p>
          <p className="muted">Count of verified Evidence Vault rows, not the sum of competency evidence counters.</p>
        </div>
        <div className="card">
          <h3>Curriculum progress</h3>
          <p>
            {data.curriculum_progress.competencies_at_l3_or_higher} / {data.curriculum_progress.competencies_total}{" "}
            competencies at L3+
          </p>
        </div>
      </div>
      <div className="card">
        <h3>Blockers (still L0)</h3>
        <p>{data.blockers.length ? data.blockers.join(", ") : "None recorded"}</p>
      </div>
      <div className="card">
        <h3>Mastery by competency</h3>
        <table>
          <thead>
            <tr>
              <th>Competency</th>
              <th>Level</th>
              <th>Evidence count</th>
            </tr>
          </thead>
          <tbody>
            {data.mastery.map((row) => (
              <tr key={row.competency_id}>
                <td className="mono">{row.competency_id}</td>
                <td>{row.level}</td>
                <td>{row.evidence_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>Log study time</h3>
        <div className="field">
          <label htmlFor="minutes">Minutes</label>
          <input id="minutes" type="number" value={minutes} onChange={(e) => setMinutes(Number(e.target.value))} />
        </div>
        <button className="btn" onClick={() => void logTime()}>
          Record session
        </button>
        <p className="muted">Tutor mode: {data.tutor.label}</p>
      </div>
    </div>
  );
}
