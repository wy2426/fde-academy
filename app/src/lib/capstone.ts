export const STAKEHOLDERS = [
  {
    id: "customer-engineering",
    role: "Customer Engineering",
    priority: "Integration fit, maintainability, API stability",
    prompt: "We need a service we can operate. What is the interface, and how do we roll back?",
  },
  {
    id: "business-ops",
    role: "Business Ops",
    priority: "Faster ticket resolution, measurable workflow impact",
    prompt: "Technicians lose time searching PDFs. What baseline will you measure?",
  },
  {
    id: "executive",
    role: "Executive Sponsor",
    priority: "Business value, timeline, cost",
    prompt: "Can we show something to the leadership team in two weeks?",
  },
  {
    id: "security",
    role: "Security",
    priority: "Data protection, least privilege, approval for write actions",
    prompt: "Will the assistant write to the ticketing system? Who approves?",
  },
  {
    id: "product",
    role: "Product",
    priority: "Model behavior feedback, reusable patterns",
    prompt: "How will field failures become product feedback rather than anecdotes?",
  },
  {
    id: "end-users",
    role: "End Users",
    priority: "Accurate, cited answers, low friction",
    prompt: "If the answer is wrong, I need the source document, not a confident paragraph.",
  },
];

export const DELIVERABLES = [
  { key: "discovery_notes", phase: 1, title: "Discovery Notes" },
  { key: "problem_definition", phase: 1, title: "Problem Definition" },
  { key: "technical_scope", phase: 1, title: "Technical Scope" },
  { key: "architecture_proposal", phase: 2, title: "Architecture Proposal" },
  { key: "delivery_plan", phase: 2, title: "Delivery Plan" },
  { key: "evaluation_report", phase: 6, title: "Evaluation Report" },
  { key: "deployment_readiness", phase: 9, title: "Deployment Readiness Review" },
  { key: "adoption_plan", phase: 10, title: "Adoption Plan" },
  { key: "customer_handoff", phase: 10, title: "Customer Handoff" },
  { key: "product_feedback", phase: 6, title: "Product Feedback" },
];

export const PHASES = [
  { phase: 1, title: "Discovery and baseline", requirement_change: null },
  { phase: 2, title: "API integration", requirement_change: "Customer engineering requires structured outputs and usage logs." },
  { phase: 3, title: "Retrieval and context design", requirement_change: "End users require citations on every technical answer." },
  { phase: 4, title: "Tool calling and integrations", requirement_change: "Security requires approval for ticket writes." },
  { phase: 5, title: "Agent orchestration and reliability", requirement_change: "Ops reports duplicate ticket updates after retries." },
  { phase: 6, title: "Evaluation harness", requirement_change: "Product wants failure traces, not a single accuracy number." },
  { phase: 7, title: "Security and permissions", requirement_change: "A retrieved document contains an injection attempt." },
  { phase: 8, title: "Full-stack application", requirement_change: "A defect blocks the technician search path." },
  { phase: 9, title: "Deployment and monitoring", requirement_change: "A simulated incident requires rollback." },
  { phase: 10, title: "Adoption, documentation, and handoff", requirement_change: "Sponsor asks for a limitation statement, not a victory lap." },
];

export const SYNTHETIC_DOCS = [
  { id: "DOC-PMP-100", title: "PMP-100 seal replacement", body: "Lock out the pump before replacing the seal kit." },
  { id: "DOC-SAFETY-01", title: "Ticket write policy", body: "Ticket writes require technician approval." },
];

export const MOCK_TICKETS = [
  { id: "T-1042", status: "open", summary: "PMP-100 leak at gland" },
  { id: "T-1099", status: "open", summary: "VLV-220 packing weep" },
];
