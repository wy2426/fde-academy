"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Comp = {
  id: string;
  title: string;
  domain: string;
  prerequisites: string[];
  required_evidence: string[];
  labs: string[];
  mastery: { level: string; evidence_count: number };
  remaining_gap: boolean;
  representative_job_task: string;
};

export default function CompetencyMapPage() {
  const [rows, setRows] = useState<Comp[]>([]);
  const [selected, setSelected] = useState<string>("COMP-17");

  useEffect(() => {
    api<{ competencies: Comp[] }>("/api/competencies").then((data) => setRows(data.competencies));
  }, []);

  const current = rows.find((row) => row.id === selected);

  return (
    <div className="grid">
      <h2>Competency Map</h2>
      <p className="muted">Prerequisite dependency map for COMP-01 through COMP-25. Mastery is evidence-based.</p>
      <div className="card" style={{ overflowX: "auto" }}>
        <svg width="1100" height="460" role="img" aria-label="Competency prerequisite map">
          {rows.flatMap((row, index) => {
            const col = index % 5;
            const r = Math.floor(index / 5);
            const x = 40 + col * 200;
            const y = 36 + r * 80;
            return row.prerequisites.flatMap((pre) => {
              const preIndex = rows.findIndex((item) => item.id === pre);
              if (preIndex < 0) return [];
              const px = 40 + (preIndex % 5) * 200 + 80;
              const py = 36 + Math.floor(preIndex / 5) * 80 + 52;
              return [
                <line
                  key={`${pre}-${row.id}`}
                  x1={px}
                  y1={py}
                  x2={x + 80}
                  y2={y}
                  stroke="#9aa8b5"
                  strokeWidth="1"
                />,
              ];
            });
          })}
          {rows.map((row, index) => {
            const col = index % 5;
            const r = Math.floor(index / 5);
            const x = 40 + col * 200;
            const y = 36 + r * 80;
            return (
              <g key={row.id} onClick={() => setSelected(row.id)} style={{ cursor: "pointer" }}>
                <rect
                  x={x}
                  y={y}
                  width={170}
                  height={52}
                  fill={row.mastery.level === "L0" ? "#fff" : "#e8eef4"}
                  stroke={selected === row.id ? "#1f4e79" : "#9aa8b5"}
                />
                <text x={x + 8} y={y + 20} fontSize="11">
                  {row.id} {row.mastery.level}
                </text>
                <text x={x + 8} y={y + 38} fontSize="10" fill="#5c6770">
                  {row.title.length > 26 ? `${row.title.slice(0, 26)}…` : row.title}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
      {current ? (
        <div className="card">
          <h3>
            {current.id} — {current.title}
          </h3>
          <p>{current.representative_job_task}</p>
          <p>
            Mastery: <strong>{current.mastery.level}</strong> · evidence {current.mastery.evidence_count}
          </p>
          <p>Prerequisites: {current.prerequisites.join(", ") || "none"}</p>
          <p>Labs: {current.labs.join(", ") || "capstone / assessment"}</p>
          <p>Required evidence: {current.required_evidence.join("; ")}</p>
          <p>Remaining gap: {current.remaining_gap ? "yes" : "no"}</p>
        </div>
      ) : null}
      <div className="card">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Title</th>
              <th>Prerequisites</th>
              <th>Level</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td className="mono">{row.id}</td>
                <td>{row.title}</td>
                <td>{row.prerequisites.join(", ") || "—"}</td>
                <td>{row.mastery.level}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
