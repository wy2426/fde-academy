"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Command Center" },
  { href: "/diagnostic", label: "Diagnostic Assessment" },
  { href: "/competencies", label: "Competency Map" },
  { href: "/path", label: "Learning Path" },
  { href: "/labs", label: "Engineering Labs" },
  { href: "/tutor", label: "AI Technical Tutor" },
  { href: "/simulator", label: "Deployment Simulator" },
  { href: "/capstone", label: "Enterprise Capstone" },
  { href: "/assessments", label: "Assessment Center" },
  { href: "/analytics", label: "Learning Analytics" },
  { href: "/evidence", label: "Evidence Vault" },
  { href: "/studio", label: "Curriculum Studio" },
  { href: "/portfolio", label: "Portfolio Export" },
];

export function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  return (
    <div className="shell">
      <nav className="nav" aria-label="Primary">
        <h1>FDE Academy</h1>
        <div className="sub">Independent educational project for Vicky Yang. Not an OpenAI program.</div>
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={pathname === item.href ? "active" : ""}>
            {item.label}
          </Link>
        ))}
      </nav>
      <main className="main">
        <div className="banner">
          FDE Academy is inspired by public OpenAI job descriptions. It is not an official OpenAI onboarding program,
          internal curriculum, partnership, or certification. Meridian Industrial Systems is fictional.
        </div>
        {children}
      </main>
    </div>
  );
}
