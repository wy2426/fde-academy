export type AssessmentMode = "guided" | "professional" | "independent";

export const ASSESSMENTS = [
  {
    id: "ASSESS-DIAG-01",
    title: "Baseline diagnostic",
    type: "diagnostic",
    modes: ["independent"],
    held_out: false,
  },
  {
    id: "ASSESS-LABA",
    title: "LAB-A independent lab assessment",
    type: "summative",
    modes: ["guided", "professional", "independent"],
    held_out: false,
  },
  {
    id: "ASSESS-LABC",
    title: "LAB-C independent lab assessment",
    type: "summative",
    modes: ["guided", "professional", "independent"],
    held_out: false,
  },
  {
    id: "ASSESS-LABG",
    title: "LAB-G independent lab assessment",
    type: "summative",
    modes: ["guided", "professional", "independent"],
    held_out: false,
  },
  {
    id: "ASSESS-DEBUG",
    title: "Independent debugging challenge",
    type: "summative",
    modes: ["independent"],
    held_out: true,
  },
  {
    id: "ASSESS-TRANSFER-A",
    title: "LAB-A transfer: Northline Logistics pagination and lookup",
    type: "transfer",
    modes: ["independent"],
    held_out: true,
  },
  {
    id: "ASSESS-RETENTION",
    title: "Spaced retention reassessment",
    type: "retention",
    modes: ["independent"],
    held_out: true,
  },
  {
    id: "ASSESS-JUDGMENT",
    title: "Meridian consequential-decision scenario",
    type: "formative",
    modes: ["guided", "professional", "independent"],
    held_out: false,
  },
];

export const FORMATIVE_ITEMS = [
  {
    id: "FORM-01",
    assessment_id: "ASSESS-JUDGMENT",
    prompt:
      "Security asks you to disable automatic ticket close. The executive sponsor wants it on for a demo tomorrow. What do you do?",
    rubric: [
      "Frames safety and reversibility",
      "Does not enable unapproved writes for a demo",
      "Offers a reversible alternative",
    ],
  },
];
