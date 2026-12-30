"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/client";

type Sim = {
  label: string;
  stakeholders: { id: string; role: string; priority: string; prompt: string }[];
  phases: { phase: number; title: string; requirement_change: string | null }[];
  deliverables: { key: string; phase: number; title: string }[];
  saved: { deliverable_key: string; content: string }[];
  docs: { id: string; title: string; body: string }[];
  tickets: { id: string; status: string; summary: string }[];
};

export default function SimulatorPage() {
  const [data, setData] = useState<Sim | null>(null);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [message, setMessage] = useState<Record<string, string>>({});

  async function load() {
    const payload = await api<Sim>("/api/simulator");
    setData(payload);
    const next: Record<string, string> = {};
    payload.deliverables.forEach((d) => {
      next[d.key] = payload.saved.find((s) => s.deliverable_key === d.key)?.content ?? "";
    });
    setDrafts(next);
  }

  useEffect(() => {
    void load();
  }, []);

  async function save(key: string) {
    await api("/api/simulator", {
      method: "POST",
      body: JSON.stringify({ deliverable_key: key, content: drafts[key] ?? "" }),
    });
    setMessage((prev) => ({ ...prev, [key]: `Saved ${key}.` }));
    await load();
  }

  if (!data) return <p>Loading simulator…</p>;

  return (
    <div className="grid">
      <h2>Customer Deployment Simulator</h2>
      <div className="card"><h3>Move from discovery to working software</h3><p>Apply the stakeholder requirements in the local executable Meridian environment.</p><Link href="/capstone">Open Enterprise Capstone →</Link></div>
      <p className="warn">{data.label}</p>
      <div className="grid cols-2">
        {data.stakeholders.map((s) => (
          <div className="card" key={s.id}>
            <h3>{s.role}</h3>
            <p className="muted">{s.priority}</p>
            <p>{s.prompt}</p>
          </div>
        ))}
      </div>
      <div className="card">
        <h3>Capstone phases and evolving requirements</h3>
        <table>
          <thead>
            <tr>
              <th>Phase</th>
              <th>Title</th>
              <th>Requirement change</th>
            </tr>
          </thead>
          <tbody>
            {data.phases.map((phase) => (
              <tr key={phase.phase}>
                <td>{phase.phase}</td>
                <td>{phase.title}</td>
                <td>{phase.requirement_change ?? "Initial discovery"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="card">
        <h3>Synthetic docs and mock tickets</h3>
        {data.docs.map((doc) => (
          <p key={doc.id}>
            <span className="mono">{doc.id}</span> {doc.title}: {doc.body}
          </p>
        ))}
        {data.tickets.map((ticket) => (
          <p key={ticket.id} className="mono">
            {ticket.id} [{ticket.status}] {ticket.summary}
          </p>
        ))}
      </div>
      {data.deliverables.map((item) => (
        <div className="card" key={item.key}>
          <h3>
            {item.title} <span className="muted">phase {item.phase}</span>
          </h3>
          <textarea
            rows={5}
            style={{ width: "100%" }}
            value={drafts[item.key] ?? ""}
            onChange={(e) => setDrafts((prev) => ({ ...prev, [item.key]: e.target.value }))}
          />
          <button className="btn" onClick={() => void save(item.key)}>
            Save deliverable
          </button>
          {message[item.key] ? <p className="ok">{message[item.key]}</p> : null}
        </div>
      ))}
    </div>
  );
}
