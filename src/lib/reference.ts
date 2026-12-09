// Fixed labels, types and reference text. Everything with a figure in it comes from the database (see data.tsx).

export type Pillar = "E" | "S" | "G";
export const PILLAR_NAME: Record<Pillar, string> = {
  E: "Environmental",
  S: "Social",
  G: "Governance",
};

export type Role =
  | "esg_head"
  | "segment_owner"
  | "data_owner"
  | "data_entry"
  | "branch_entry"
  | "branch_head"
  | "checker"
  | "credit_officer"
  | "board_viewer"
  | "auditor";
export const ROLE_LABEL: Record<Role, string> = {
  esg_head: "ESG Head",
  segment_owner: "Segment Owner",
  data_owner: "Data Owner",
  data_entry: "Data Entry",
  branch_entry: "Branch Data Entry",
  branch_head: "Branch Head",
  checker: "Checker",
  credit_officer: "Credit Officer",
  board_viewer: "Board Viewer",
  auditor: "Auditor",
};

export const READ_ONLY_ROLES: Role[] = ["board_viewer", "auditor"];

export type Branch = { code: string; name: string; region: string; weight: number; completion: number };

/** branch is the code of the branch a branch user belongs to; null for head office users. */
export type User = { id: string; name: string; title: string; dept: string; branch: string | null; email: string };

export const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join("");

export type Kpi = {
  why: string | null;
  example: string | null;
  higherIsBetter: boolean | null;
  code: string;
  name: string;
  pillar: Pillar;
  unit: string;
  frequency: "monthly" | "quarterly" | "annual";
  refs: string[];
  frameworks: string[];
  where: string;
  ownerRole: string;
  min: number;
  max: number;
  latest: number;
  prev: number;
  threshold: number;
  calc: string;
};

export type KpiBar = { label: string; value: number; tip: string };

export type Segment = {
  id: string;
  name: string;
  pillar: Pillar;
  dept: string;
  owner: string;
  deputy: string;
  kpis: string[];
  pct: number;
  late: number;
  description: string;
};

export type EventType =
  | "data_cutoff"
  | "submission_deadline"
  | "checker_review"
  | "segment_signoff"
  | "board_committee"
  | "regulatory_filing"
  | "publication"
  | "custom";
export const EVENT_META: Record<EventType, { label: string; color: string }> = {
  data_cutoff: { label: "Data cut-off", color: "var(--info)" },
  submission_deadline: { label: "Submissions due", color: "var(--warn)" },
  checker_review: { label: "Checker review", color: "var(--mint)" },
  segment_signoff: { label: "Segment sign-off", color: "var(--primary)" },
  board_committee: { label: "Board ESG committee", color: "var(--ink)" },
  regulatory_filing: { label: "Regulatory filing", color: "var(--rate-red)" },
  publication: { label: "Publication", color: "var(--rust)" },
  custom: { label: "Custom", color: "var(--muted-foreground)" },
};
export type CalEvent = {
  id: string;
  title: string;
  type: EventType;
  date: string;
  cycle: string;
  report: ReportId | null;
};

export type TaskStatus =
  | "received"
  | "in_progress"
  | "extracted"
  | "submitted"
  | "checked"
  | "approved"
  | "rejected"
  | "published";
export type Source = "manual" | "excel" | "ai_extraction" | "api";
export const SOURCE_LABEL: Record<Source, string> = {
  manual: "Manual entry",
  excel: "Excel upload",
  ai_extraction: "AI extraction",
  api: "API",
};
export type DataTask = {
  /** Reference shown to people, e.g. T-014. */
  id: string;
  /** Database id. */
  uid: string;
  valueId: string | null;
  version: number;
  /** False when no earlier period has a value to compare with. */
  hasPrev: boolean;
  kpi: string;
  branch: string | null;
  dept: string;
  period: string;
  segment: string;
  owner: string;
  checker: string;
  due: string;
  status: TaskStatus;
  value: number | null;
  prev: number;
  source: Source | null;
  confidence: number | null;
  evidence: string | null;
  enteredBy: string | null;
  approvedBy: string | null;
  /** The branch head who approved a branch figure; it then goes to the head office checker. */
  branchApprovedBy: string | null;
  rejection: string | null;
  evidenceRequested: boolean;
};

export type WorkStatus = "todo" | "in_progress" | "in_review" | "done" | "blocked";
export const WORK_STATUS_LABEL: Record<WorkStatus, string> = {
  todo: "To do",
  in_progress: "In progress",
  in_review: "In review",
  done: "Done",
  blocked: "Blocked",
};
export type WorkTask = {
  id: string;
  uid: string;
  title: string;
  description: string;
  segment: string | null;
  owner: string;
  reviewer: string;
  due: string;
  priority: "low" | "medium" | "high";
  status: WorkStatus;
  checklist: { text: string; done: boolean }[];
  comments: { author: string; body: string; at: string }[];
  attachments: string[];
  delegatedTo: string | null;
};

export type AlertType = "deadline" | "overdue" | "outlier" | "report_due" | "regulatory_update" | "sync_failed" | "reminder";
export const ALERT_LABEL: Record<AlertType, string> = {
  deadline: "Deadline in 7 days",
  overdue: "Task overdue",
  outlier: "Value outside limits",
  report_due: "Report due",
  regulatory_update: "New regulatory update",
  sync_failed: "API sync failed",
  reminder: "Reminder",
};
/** Plain-English meaning of each alert type and what to do about it, shown in the notification details. */
export const ALERT_HELP: Record<AlertType, string> = {
  deadline: "A task is due within seven days. Enter the value, or reassign the task if the owner is away.",
  overdue: "A task has passed its due date. It moves up the escalation ladder until the value is submitted.",
  outlier: "A submitted value is outside its usual range or changed more than the allowed percentage. The checker should confirm it against the evidence.",
  report_due: "A report or regulatory return is close to its filing date. Check its completeness and close the open tasks behind it.",
  regulatory_update: "A regulator or standard setter published new guidance. Review whether any KPI or report needs to change.",
  sync_failed: "An automatic data feed did not finish. Open the connector to see which records were rejected and why.",
  reminder: "A colleague set this reminder for a task. Open the task to act on it.",
};
/** A task as people refer to it: its kind and its reference, e.g. T-014 or W-003. */
export type TaskRef = { kind: "data" | "work"; id: string };
export type Reminder = {
  id: string; task: TaskRef; taskUid: string; on: string; to: string; by: string; note: string;
  status: "scheduled" | "cancelled"; read: boolean;
};
export type AlertLink = "/reports" | "/modules/tasks" | "/modules/approvals" | "/modules/integrations" | "/modules/kpi-library" | "/modules/data-collection";
export type Alert = {
  id: string; type: AlertType; message: string; at: string; read: boolean; channel: string; link: AlertLink;
  /** The task this alert is about, when there is one. */
  task: TaskRef | null;
  /** Extra text shown in the details, such as a reminder note. */
  note: string | null;
  /** Who raised it, when a person did. */
  from: string | null;
};

export type TagStatus = "eligible" | "not_eligible" | "needs_evidence";
export const TAG_LABEL: Record<TagStatus, string> = {
  eligible: "Eligible",
  not_eligible: "Not eligible",
  needs_evidence: "Needs evidence",
};
export type Loan = {
  uid: string;
  ref: string;
  borrower: string;
  sector: string;
  purpose: string;
  amount: number;
  outstanding: number;
  category: string | null;
  status: TagStatus;
  taggedBy: string | null;
  branch: string;
  grantedThisQuarter: boolean;
};

// Illustrative screening questions: the bank's own E&S policy sets the final list.
export const SCREENING_QUESTIONS = [
  "Does the project involve large-scale land clearing or conversion?",
  "Is the site in or next to a protected or sensitive area?",
  "Will the project discharge effluent or emissions that need a licence?",
  "Does the project use or store hazardous materials?",
  "Will anyone be resettled or lose their livelihood?",
  "Does the project draw heavily on water in a water-stressed area?",
  "Are there known labour or safety concerns in this sector?",
  "Is the project exposed to flood, drought or landslide risk?",
  "Does the borrower lack an environmental protection licence where one is needed?",
  "Has the borrower had environmental or social complaints or fines in the last 3 years?",
];

export type Topic = { id: string; name: string; impact: number; financial: number; material: boolean };

export const SDG_NAMES = [
  "No poverty", "Zero hunger", "Good health and well-being", "Quality education", "Gender equality",
  "Clean water and sanitation", "Affordable and clean energy", "Decent work and economic growth",
  "Industry, innovation and infrastructure", "Reduced inequalities", "Sustainable cities and communities",
  "Responsible consumption and production", "Climate action", "Life below water", "Life on land",
  "Peace, justice and strong institutions", "Partnerships for the goals",
];

export type ReportId = "cbsl" | "slfrs" | "gri" | "board";
export type ReportStatus = "Draft" | "In review" | "Final";

export type AuditAction = "created" | "extracted" | "edited" | "submitted" | "approved" | "rejected" | "exported" | "synced";
export type AuditEntry = { id: string; at: string; actor: string; action: AuditAction; kpi: string | null; entity: string; detail: string };

export const READINESS = [
  { q: "Does the board approve an ESG or sustainable-finance policy?", basis: "CBSL Direction 05/2022, CSE Listing Rules", gap: "Get the ESG policy approved by the board." },
  { q: "Is ESG risk part of the bank's risk management framework?", basis: "CBSL Direction 05/2022", gap: "Add E&S risk to the credit risk policy." },
  { q: "Do you tag loans to the Sri Lanka Green Finance Taxonomy?", basis: "CBSL Annex I return", gap: "Start tagging new loans to the taxonomy." },
  { q: "Do you measure Scope 1 and Scope 2 emissions?", basis: "SLFRS S2", gap: "Collect electricity and fuel data from every branch." },
  { q: "Do you measure any Scope 3 emissions?", basis: "SLFRS S2", gap: "Start with business travel and paper." },
  { q: "Is there a named owner for each ESG data area?", basis: "SLFRS S1 governance", gap: "Appoint segment owners from departments." },
  { q: "Are ESG figures reviewed by a second person before reporting?", basis: "SLFRS S1, good practice", gap: "Set up checkers for every data area." },
  { q: "Have you identified your material sustainability topics?", basis: "SLFRS S1, GRI 3", gap: "Run a materiality assessment." },
];

export type ReportDef = { id: ReportId; type: "cbsl_return" | "slfrs_pack" | "gri_index" | "board_dashboard"; title: string; basis: string; description: string; feeds: string[]; exports: string[] };
/** What each report is and which KPIs feed it. Status and periods come from the database. */
export const REPORT_DEFS: ReportDef[] = [
  { id: "cbsl", type: "cbsl_return", title: "CBSL sustainable-finance quarterly return", basis: "Direction 05/2022, Annex I", description: "Green-taxonomy lending by sector, with number and value of loans granted and outstanding.", feeds: ["E08", "E09", "G09"], exports: ["Excel"] },
  { id: "slfrs", type: "slfrs_pack", title: "SLFRS S1 and S2 disclosure pack", basis: "CA Sri Lanka, aligned to IFRS S1/S2", description: "Governance, strategy, risk management, metrics and targets including GHG Scope 1, 2 and 3.", feeds: ["E01", "E02", "E03", "E05", "E06", "E08", "G01"], exports: ["Word"] },
  { id: "gri", type: "gri_index", title: "GRI content index and annual report ESG section", basis: "GRI Standards 2021", description: "Indicator, disclosure, page or value and status for each GRI disclosure.", feeds: ["E01", "E04", "E05", "E07", "S01", "S02", "S03", "S04", "S05", "S06", "S07", "G01", "G04", "G07"], exports: ["Excel", "Word"] },
  { id: "board", type: "board_dashboard", title: "Board ESG dashboard", basis: "Board ESG committee", description: "One-page summary of score, trends, data completion by branch, open alerts and target progress.", feeds: ["E01", "E08", "S02", "S03", "G03", "G09"], exports: ["PDF"] },
];

/** Which KPI each dashboard chart series reads. A list of codes is summed. */
export const SERIES_KPI: Record<string, string[]> = {
  salary: ["S08"], training: ["S03"], joiners: ["S04"], leavers: ["S05"], incidents: ["S06"], community: ["S07"], female: ["S02"],
  womenMgmt: ["G03"], ethics: ["G04"], audit: ["G05"], board: ["G01"], electricity: ["E01"], greenLoans: ["E08"], fuel: ["E02", "E03"],
  water: ["E04"], paper: ["E05"], transparency: ["G08"],
};
/** Bank totals are split across branches in proportion to this KPI. */
export const BRANCH_SHARE_KPI = "E01";

export type Target = { id: string; kpi: string; statement: string; baselineYear: number; baseline: number; targetYear: number; target: number; current: number; unit: string; sdgs: number[]; onTrack: boolean };
export type TargetInput = Pick<Target, "kpi" | "statement" | "baselineYear" | "baseline" | "targetYear" | "target" | "sdgs">;
export type Factor = { key: string; activity: string; unit: string; factor: number; scope: 1 | 2 | 3; source: string; year: string };
export type Activity = { scope: 1 | 2 | 3; activity: string; quantity: number; unit: string; factor: string | null };
export type Connector = {
  id: string; name: string; status: string; method: string; schedule: string; lastSync: string; records: number;
  logs: { at: string; received: number; accepted: number; rejected: number; status: string; note: string }[];
  mappings: { source: string; kpi: string; transform: string; unit: string }[];
};
export type Report = ReportDef & { uid: string | null; status: ReportStatus; periods: string[] };
export type BorrowerQ = { loan: string; sent: string; responded: string | null; status: "Responded" | "Sent" | "Reminder sent"; summary: string };
export type Period = { label: string; start: string; end: string; due: string; status: string };
export type CalTemplate = { id: string; name: string; basis: string; milestones: { offset: number; label: string; type: EventType }[] };
