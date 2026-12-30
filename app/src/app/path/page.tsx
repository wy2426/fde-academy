"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";

type Module = {
  module_id: string;
  competency_id: string;
  title: string;
  current_level: string;
  skippable: boolean;
  skip_reason: string;
  recommended: boolean;
};

type Progress = { module_id: string; status: string; skipped: boolean };

export default function LearningPathPage() {
  const [modules, setModules] = useState<Module[]>([]);
  const [progress, setProgress] = useState<Progress[]>([]);
  const [daily, setDaily] = useState(60);
  const [note, setNote] = useState("");
  const [estimate, setEstimate] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const data = await api<{
      pathway: {
        modules: Module[];
        note: string;
        remaining_modules: number;
        estimated_hours_planning_assumption: number;
        estimated_weeks_planning_assumption: number | null;
      };
      progress: Progress[];
      daily_minutes: number;
    }>("/api/pathway");
    setModules(data.pathway.modules);
    setProgress(data.progress);
    setDaily(data.daily_minutes);
    setNote(data.pathway.note);
    setEstimate(
      `${data.pathway.remaining_modules} remaining modules · planning assumption ${data.pathway.estimated_hours_planning_assumption} hours / ${data.pathway.estimated_weeks_planning_assumption ?? "n/a"} weeks`,
    );
  }

  useEffect(() => {
    void load();
  }, []);

  function statusFor(moduleId: string): string {
    return progress.find((row) => row.module_id === moduleId)?.status ?? "not_started";
  }

  async function saveDaily() {
    setError("");
    await api("/api/pathway", { method: "POST", body: JSON.stringify({ daily_minutes: daily }) });
    setMessage(`Daily study time saved: ${daily} minutes.`);
    await load();
  }

  async function skip(moduleId: string) {
    setError("");
    setMessage("");
    try {
      await api("/api/pathway", { method: "POST", body: JSON.stringify({ skip_module_id: moduleId }) });
      const title = modules.find((row) => row.module_id === moduleId)?.title ?? moduleId;
      setMessage(`Skipped ${title} because mastery was demonstrated.`);
      await load();
    } catch (err) {
      setError(String(err));
    }
  }

  async function revisit(moduleId: string) {
    setError("");
    await api("/api/pathway", { method: "POST", body: JSON.stringify({ revisit_module_id: moduleId }) });
    const title = modules.find((row) => row.module_id === moduleId)?.title ?? moduleId;
    setMessage(`Reopened ${title} for review.`);
    await load();
  }

  return (
    <div className="grid">
      <h2>Learning Path</h2>
      <div className="card"><h3>Apply your learning to one customer mission</h3><p>Practice the mapped skills in a synthetic enterprise environment. The executable vertical slice covers selected tasks, not all nine complete lab curricula.</p><Link href="/capstone">Enterprise Deployment Capstone →</Link></div>
      <p className="muted">{note}</p>
      <p>{estimate}</p>
      <div className="card">
        <div className="field">
          <label htmlFor="daily">Daily study minutes</label>
          <input id="daily" type="number" value={daily} onChange={(e) => setDaily(Number(e.target.value))} />
        </div>
        <button className="btn" onClick={() => void saveDaily()}>
          Update pace
        </button>
      </div>
      {message ? <p className="ok">{message}</p> : null}
      {error ? <p className="bad">{error}</p> : null}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>Module</th>
              <th>Competency</th>
              <th>Level</th>
              <th>Status</th>
              <th>Recommendation</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {modules.map((mod) => (
              <tr key={mod.module_id}>
                <td>{mod.title}</td>
                <td className="mono">{mod.competency_id}</td>
                <td>{mod.current_level}</td>
                <td>{statusFor(mod.module_id)}</td>
                <td>{mod.skip_reason}</td>
                <td>
                  {statusFor(mod.module_id) === "skipped" ? (
                    <button className="btn secondary" onClick={() => void revisit(mod.module_id)}>
                      Unskip / revisit
                    </button>
                  ) : mod.skippable ? (
                    <button className="btn secondary" onClick={() => void skip(mod.module_id)}>
                      Skip (mastery demonstrated)
                    </button>
                  ) : (
                    <button className="btn secondary" onClick={() => void revisit(mod.module_id)}>
                      Revisit
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
