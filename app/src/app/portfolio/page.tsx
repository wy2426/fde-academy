"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

export default function PortfolioPage() {
  const [markdown, setMarkdown] = useState("");
  const [jsonText, setJsonText] = useState("");

  useEffect(() => {
    api<{ markdown: string; json: unknown }>("/api/portfolio").then((data) => {
      setMarkdown(data.markdown);
      setJsonText(JSON.stringify(data.json, null, 2));
    });
  }, []);

  function download(filename: string, content: string, type: string) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="grid">
      <h2>Portfolio Export</h2>
      <p className="muted">
        Export separates learner work, AI-generated work, and reviewer-verified work. The learning record is
        project-issued and is not an OpenAI credential. Metrics are taken only from persisted records.
      </p>
      <div className="card">
        <button className="btn" onClick={() => download("fde-academy-case-study.md", markdown, "text/markdown")}>
          Download Markdown
        </button>{" "}
        <button className="btn secondary" onClick={() => download("fde-academy-case-study.json", jsonText, "application/json")}>
          Download JSON
        </button>
      </div>
      <div className="card">
        <pre className="mono" style={{ whiteSpace: "pre-wrap" }}>
          {markdown}
        </pre>
      </div>
    </div>
  );
}
