"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Track = {
  id: string;
  title: string;
  status: string;
  mvp_status: string;
  scope: string;
  execution_mode: string;
  workspace: { path: string; commands: string[] } | null;
};

export default function LabsPage() {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [reportText, setReportText] = useState("");
  const [message, setMessage] = useState("");
  const [hintLevel, setHintLevel] = useState<Record<string, number>>({});

  async function load() {
    const data = await api<{ tracks: Track[] }>("/api/labs");
    setTracks(data.tracks);
  }

  useEffect(() => {
    void load();
  }, []);

  async function importReport() {
    setMessage("");
    try {
      const report = JSON.parse(reportText);
      const result = await api<{ success: boolean }>("/api/labs", {
        method: "POST",
        body: JSON.stringify({ report }),
      });
      setMessage(result.success ? "Imported a self-submitted passing report. Reviewer verification is required; no mastery awarded." : "Imported report; tests did not all pass.");
      await load();
    } catch (err) {
      setMessage(String(err));
    }
  }

  return (
    <div className="grid">
      <h2>Engineering Lab Workspace</h2>
      <p className="muted">
        This page does not execute code in the browser. Run the local scripts, then import the JSON test report produced
        by those scripts. A passing self-submitted report is not independent competency verification.
      </p>
      {tracks.map((track) => (
        <div className="card" key={track.id}>
          <h3>
            {track.id} — {track.title}{" "}
            <span className="pill">{track.mvp_status === "planned" ? "planned" : "implemented"}</span>
          </h3>
          <p>{track.scope}</p>
          <p className="muted">{track.execution_mode}</p>
          {track.workspace ? (
            <>
              <p className="mono">{track.workspace.path}</p>
              <ul>
                {track.workspace.commands.map((cmd) => (
                  <li key={cmd} className="mono">
                    {cmd}
                  </li>
                ))}
              </ul>
              <p>Security/cost: offline by default. LAB-C live tests are opt-in and labeled.</p>
              <button
                className="btn secondary"
                onClick={() =>
                  setHintLevel((prev) => ({ ...prev, [track.id]: Math.min(3, (prev[track.id] ?? 0) + 1) }))
                }
              >
                Reveal next graduated hint ({hintLevel[track.id] ?? 0}/3)
              </button>
              {(hintLevel[track.id] ?? 0) > 0 ? (
                <p>
                  Hint {hintLevel[track.id]}: start from the failing assertion, not from a rewrite. See the lab HINTS.md
                  for track-specific hints.
                </p>
              ) : null}
            </>
          ) : (
            <p className="warn">Planned for a later release. No placeholder lab is claimed as complete.</p>
          )}
        </div>
      ))}
      <div className="card">
        <h3>Import local JSON test report (unverified)</h3>
        <textarea rows={10} value={reportText} onChange={(e) => setReportText(e.target.value)} />
        <button className="btn" onClick={() => void importReport()}>
          Import report
        </button>
        {message ? <p>{message}</p> : null}
      </div>
    </div>
  );
}
