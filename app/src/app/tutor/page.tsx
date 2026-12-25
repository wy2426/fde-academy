"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function TutorPage() {
  const [mode, setMode] = useState<"guided" | "professional" | "independent">("guided");
  const [label, setLabel] = useState("");
  const [message, setMessage] = useState("");
  const [threadId, setThreadId] = useState<string | undefined>();
  const [log, setLog] = useState<string[]>([]);

  useEffect(() => {
    api<{ tutor: { label: string } }>("/api/tutor").then((data) => setLabel(data.tutor.label));
  }, []);

  async function send() {
    const data = await api<{ thread_id: string; reply: { label: string; content: string } }>("/api/tutor", {
      method: "POST",
      body: JSON.stringify({ mode, message, thread_id: threadId }),
    });
    setThreadId(data.thread_id);
    setLog((prev) => [...prev, `You: ${message}`, `${data.reply.label}: ${data.reply.content}`]);
    setMessage("");
  }

  return (
    <div className="grid">
      <h2>AI Technical Tutor</h2>
      <p className="muted">
        Active provider: <strong>{label || "loading"}</strong>. Independent Understanding Assessment mode blocks direct
        solutions.
      </p>
      <div className="card">
        <div className="field">
          <label htmlFor="mode">Assessment mode</label>
          <select id="mode" value={mode} onChange={(e) => setMode(e.target.value as typeof mode)}>
            <option value="guided">1. Guided Practice</option>
            <option value="professional">2. Professional AI-Assisted Execution</option>
            <option value="independent">3. Independent Understanding Assessment</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="msg">Message</label>
          <textarea id="msg" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} />
        </div>
        <button className="btn" onClick={() => void send()}>
          Send
        </button>
      </div>
      <div className="card">
        {log.map((line, index) => (
          <pre key={index} className="mono" style={{ whiteSpace: "pre-wrap" }}>
            {line}
          </pre>
        ))}
      </div>
    </div>
  );
}
