export type TutorMode = "guided" | "professional" | "independent";

export type TutorRequest = {
  mode: TutorMode;
  message: string;
  history: { role: "user" | "assistant"; content: string }[];
};

const SOLUTION_PATTERNS = [
  /reference solution/i,
  /the answer is/i,
  /fixed code/i,
  /here is the complete/i,
];

function independentBlock(message: string): string | null {
  const asksForSolution =
    /solution|answer key|give me the (fix|code|answer)|complete implementation|reference/i.test(message);
  if (!asksForSolution) return null;
  return [
    "Independent Understanding Assessment mode is active.",
    "I will not provide solutions, answer keys, or completed code.",
    "Restate the problem in your own words, list the evidence you have, and describe the next check you will run.",
  ].join(" ");
}

export function offlineTutor(req: TutorRequest): { provider: string; label: string; content: string } {
  const blocked = req.mode === "independent" ? independentBlock(req.message) : null;
  if (blocked) {
    return {
      provider: "offline-deterministic",
      label: "Offline / Deterministic Simulated Tutor",
      content: blocked,
    };
  }
  const topic = req.message.slice(0, 240);
  const socratic = [
    "Offline / Deterministic Simulated Tutor (no OPENAI_API_KEY is set; this is not a live model).",
    `You asked: ${topic}`,
    "Socratic prompts:",
    "1. What observable failure or decision are you trying to explain?",
    "2. What evidence have you already collected (test output, logs, stakeholder notes)?",
    "3. Which competency and prerequisite does this sit on?",
    "4. What would a minimal check look like before changing more code or scope?",
  ];
  if (req.mode === "guided") {
    socratic.push("Guided Practice: you may request a graduated hint after you attempt the check.");
  }
  if (req.mode === "professional") {
    socratic.push(
      "Professional AI-Assisted Execution: you may draft with assistance, but you must verify output and record assistance conditions.",
    );
  }
  if (/hint/i.test(req.message) && req.mode !== "independent") {
    socratic.push("Graduated hint: start from the failing assertion or the stakeholder's actual constraint, not from a guessed rewrite.");
  }
  if (/teach[- ]back|explain/i.test(req.message)) {
    socratic.push("Teach-back: explain the idea without reading generated documentation. I will ask what would break if a precondition failed.");
  }
  return {
    provider: "offline-deterministic",
    label: "Offline / Deterministic Simulated Tutor",
    content: socratic.join("\n"),
  };
}

export async function liveTutor(req: TutorRequest): Promise<{ provider: string; label: string; content: string }> {
  const apiKey = process.env.OPENAI_API_KEY?.trim() ?? "";
  if (!apiKey) return offlineTutor(req);
  const blocked = req.mode === "independent" ? independentBlock(req.message) : null;
  if (blocked) {
    return { provider: "openai-responses", label: "Live tutor (Responses API)", content: blocked };
  }
  const model = process.env.OPENAI_MODEL?.trim() || "gpt-6-luna";
  const instructions = [
    "You are the FDE Academy technical tutor for an independent educational project.",
    "Never claim to be an official OpenAI program.",
    "Use Socratic questioning. Do not dump full solutions in guided mode unless the learner already attempted the work.",
    req.mode === "independent"
      ? "Independent Understanding Assessment mode: refuse to provide solutions, answer keys, or completed code."
      : "Encourage verification of any generated code.",
  ].join(" ");
  const input = [
    { role: "developer", content: instructions },
    ...req.history.map((m) => ({ role: m.role, content: m.content })),
    { role: "user", content: req.message },
  ];
  const response = await fetch("https://api.openai.com/v1/responses", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ model, input, store: false }),
  });
  if (!response.ok) {
    return {
      provider: "openai-responses",
      label: "Live tutor (Responses API)",
      content: `Live tutor request failed with HTTP ${response.status}. Falling back is not automatic for this turn; retry or unset the key to use the labeled offline tutor.`,
    };
  }
  const payload = (await response.json()) as { output_text?: string };
  const content = payload.output_text?.trim() || "The live tutor returned an empty response.";
  if (req.mode === "independent" && SOLUTION_PATTERNS.some((pattern) => pattern.test(content))) {
    return {
      provider: "openai-responses",
      label: "Live tutor (Responses API)",
      content:
        "Independent Understanding Assessment mode blocked a response that looked like a direct solution. Rephrase your question as a request for a check or a concept explanation.",
    };
  }
  return { provider: "openai-responses", label: "Live tutor (Responses API)", content };
}

export function tutorModeFromEnv(): { live: boolean; label: string } {
  const live = Boolean(process.env.OPENAI_API_KEY?.trim());
  return {
    live,
    label: live ? "Live tutor (Responses API)" : "Offline / Deterministic Simulated Tutor",
  };
}
