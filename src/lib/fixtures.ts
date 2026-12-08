// All sample data for the PlanetPulse prototype. Names are fictitious demo data.
// The database step replaces this module with live queries.

export const DEMO_TODAY = "2027-01-18";
export const CURRENT_PERIOD = "Q4 2026";
export const BANK = {
  name: "Lanka Commercial Bank PLC (demo)",
  short: "LCB",
  currency: "LKR",
  fiscalYearStart: "1 January",
  timezone: "Asia/Colombo",
};
export const QUARTERS = ["22 Q3", "22 Q4", "23 Q1", "23 Q2", "23 Q3", "23 Q4"];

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
  | "checker"
  | "credit_officer"
  | "board_viewer"
  | "auditor";
export const ROLE_LABEL: Record<Role, string> = {
  esg_head: "ESG Head",
  segment_owner: "Segment Owner",
  data_owner: "Data Owner",
  checker: "Checker",
  credit_officer: "Credit Officer",
  board_viewer: "Board Viewer",
  auditor: "Auditor",
};
export const ROLE_USER: Record<Role, string> = {
  esg_head: "nadeesha",
  segment_owner: "malith",
  data_owner: "kasun",
  checker: "dilani",
  credit_officer: "tharindu",
  board_viewer: "anura",
  auditor: "priyanka",
};
export const READ_ONLY_ROLES: Role[] = ["board_viewer", "auditor"];

export const REGIONS = [
  "Western",
  "Central",
  "Southern",
  "North Western",
  "North Central",
  "Northern",
  "Eastern",
  "Sabaragamuwa",
  "Uva",
];

export type Branch = { code: string; name: string; region: string; weight: number; completion: number };
export const BRANCHES: Branch[] = [
  { code: "HO01", name: "Head Office", region: "Western", weight: 0.22, completion: 94 },
  { code: "WP01", name: "Colombo Fort", region: "Western", weight: 0.12, completion: 91 },
  { code: "WP02", name: "Nugegoda", region: "Western", weight: 0.07, completion: 88 },
  { code: "WP03", name: "Negombo", region: "Western", weight: 0.06, completion: 84 },
  { code: "WP04", name: "Gampaha", region: "Western", weight: 0.05, completion: 86 },
  { code: "CP01", name: "Kandy", region: "Central", weight: 0.08, completion: 72 },
  { code: "CP02", name: "Nuwara Eliya", region: "Central", weight: 0.03, completion: 80 },
  { code: "SP01", name: "Galle", region: "Southern", weight: 0.06, completion: 68 },
  { code: "SP02", name: "Matara", region: "Southern", weight: 0.04, completion: 83 },
  { code: "NW01", name: "Kurunegala", region: "North Western", weight: 0.06, completion: 87 },
  { code: "NC01", name: "Anuradhapura", region: "North Central", weight: 0.04, completion: 79 },
  { code: "NP01", name: "Jaffna", region: "Northern", weight: 0.05, completion: 74 },
  { code: "EP01", name: "Batticaloa", region: "Eastern", weight: 0.04, completion: 77 },
  { code: "SG01", name: "Ratnapura", region: "Sabaragamuwa", weight: 0.04, completion: 85 },
  { code: "UV01", name: "Badulla", region: "Uva", weight: 0.04, completion: 82 },
];
export const branchName = (code: string | null) =>
  BRANCHES.find((b) => b.code === code)?.name ?? "Bank-wide";

export const DEPARTMENTS = [
  "Sustainability",
  "Finance",
  "Human Resources",
  "Procurement",
  "Premises and Facilities",
  "Credit",
  "Risk",
  "Compliance",
  "IT",
  "CSR",
  "Retail and SME Banking",
];

export type User = { id: string; name: string; title: string; dept: string; email: string };
const u = (id: string, name: string, title: string, dept: string): User => ({
  id,
  name,
  title,
  dept,
  email: `${name.toLowerCase().replace(/ /g, ".")}@lcb.example`,
});
export const USERS: User[] = [
  u("nadeesha", "Nadeesha Perera", "ESG Head", "Sustainability"),
  u("ruwan", "Ruwan Jayasinghe", "System Admin", "IT"),
  u("dilani", "Dilani Fernando", "Checker, Western region", "Finance"),
  u("kasun", "Kasun Wijeratne", "Data Owner, Kandy branch", "Premises and Facilities"),
  u("shalini", "Shalini Rajapaksha", "Segment Owner, People and diversity", "Human Resources"),
  u("tharindu", "Tharindu Silva", "Credit Officer and Segment Owner, Green finance", "Credit"),
  u("malith", "Malith Karunaratne", "Segment Owner, Energy and emissions", "Premises and Facilities"),
  u("iresha", "Iresha De Silva", "Segment Owner, Governance and ethics", "Compliance"),
  u("sajith", "Sajith Bandara", "Segment Owner, Community", "CSR"),
  u("anura", "Anura Gunasekara", "Board Viewer (Director)", "Board"),
  u("priyanka", "Priyanka Mendis", "Auditor", "Internal Audit"),
  // Extra fictitious colleagues so every segment and region has a named person.
  u("chathura", "Chathura Wickramasinghe", "Segment Owner, Resource use and waste", "Procurement"),
  u("menaka", "Menaka Jayawardena", "Segment Owner, Financial inclusion", "Retail and SME Banking"),
  u("ashan", "Ashan Ratnayake", "Segment Owner, Data privacy and security", "IT"),
  u("nimal", "Nimal Abeysekera", "Checker, outstation regions", "Finance"),
  u("chamari", "Chamari Senanayake", "Data Owner, Galle branch", "Premises and Facilities"),
  u("sivakumar", "Sivakumar Nadarajah", "Data Owner, Jaffna branch", "Premises and Facilities"),
  u("hasini", "Hasini Gunawardena", "Data Owner, Head Office", "Premises and Facilities"),
];
export const user = (id: string | null): User =>
  USERS.find((x) => x.id === id) ?? { id: "", name: "Unassigned", title: "", dept: "", email: "" };
export const initials = (name: string) =>
  name
    .split(" ")
    .map((p) => p.charAt(0))
    .slice(0, 2)
    .join("");

export const FRAMEWORKS = [
  { code: "CBSL", name: "CBSL Direction 05/2022", detail: "Annex I quarterly sustainable-finance return" },
  { code: "SLFRS S1", name: "SLFRS S1", detail: "General sustainability disclosures" },
  { code: "SLFRS S2", name: "SLFRS S2", detail: "Climate-related disclosures" },
  { code: "GRI", name: "GRI Standards 2021", detail: "Global Reporting Initiative" },
  { code: "SASB", name: "SASB Commercial Banks", detail: "Industry metrics for banks" },
  { code: "TCFD", name: "TCFD", detail: "Climate-related financial disclosures" },
  { code: "SDG", name: "UN SDGs", detail: "Sustainable Development Goals" },
];

export type Kpi = {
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
const k = (
  code: string,
  name: string,
  pillar: Pillar,
  unit: string,
  frequency: Kpi["frequency"],
  refs: string[],
  frameworks: string[],
  where: string,
  ownerRole: string,
  range: [number, number],
  latest: number,
  prev: number,
  calc = "Input",
): Kpi => ({
  code, name, pillar, unit, frequency, refs, frameworks, where, ownerRole,
  min: range[0], max: range[1], latest, prev, threshold: 25, calc,
});
export const KPIS: Kpi[] = [
  k("E01", "Electricity consumed", "E", "kWh", "monthly", ["GRI 302-1", "SLFRS S2 (Scope 2)"], ["GRI", "SLFRS S2"], "the monthly CEB or LECO bill, \"Units consumed\"", "Data Owner", [0, 500000], 1090000, 1120000),
  k("E02", "Diesel for generators", "E", "litres", "monthly", ["GRI 305-1", "SLFRS S2 (Scope 1)"], ["GRI", "SLFRS S2"], "the generator fuel log or the fuel supplier invoice, \"Litres delivered\"", "Data Owner", [0, 50000], 31000, 32500),
  k("E03", "Fleet fuel (petrol and diesel)", "E", "litres", "monthly", ["GRI 305-1 (Scope 1)"], ["GRI"], "the fuel card statement for the month, \"Total litres\"", "Data Owner", [0, 80000], 46000, 47000),
  k("E04", "Water consumed", "E", "m3", "monthly", ["GRI 303-5"], ["GRI"], "the monthly NWSDB water bill, \"Consumption (units)\"", "Data Owner", [0, 20000], 19600, 20100),
  k("E05", "Paper used", "E", "kg", "quarterly", ["GRI 301-1 (Scope 3 basic)"], ["GRI"], "Procurement's paper purchase invoices for the quarter", "Data Owner", [0, 50000], 11300, 12000),
  k("E06", "Business air travel", "E", "passenger-km", "quarterly", ["GRI 305-3 (Scope 3 basic)"], ["GRI"], "the travel agent's quarterly statement, distance per ticket", "Data Owner", [0, 2000000], 550000, 520000),
  k("E07", "Waste recycled", "E", "kg", "quarterly", ["GRI 306-4"], ["GRI"], "the recycler's collection receipts for the quarter", "Data Owner", [0, 50000], 3400, 3100),
  k("E08", "Green loans outstanding", "E", "LKR mn", "quarterly", ["CBSL Annex I", "SASB FN-CB-410a"], ["CBSL", "SASB"], "core banking, loans tagged to the Green Finance Taxonomy at quarter end", "Credit Officer", [0, 100000], 13200, 11900, "Sum of outstanding on eligible loans"),
  k("E09", "Green loans granted in quarter", "E", "LKR mn", "quarterly", ["CBSL Annex I"], ["CBSL"], "core banking, eligible loans disbursed in the quarter", "Credit Officer", [0, 50000], 1450, 1380, "Sum of amounts granted on eligible loans"),
  k("E10", "Trees planted", "E", "count", "quarterly", ["Voluntary"], [], "the CSR project report for the quarter", "Data Owner", [0, 100000], 1200, 1100),
  k("S01", "Total employees", "S", "count", "quarterly", ["GRI 2-7"], ["GRI"], "the HR system headcount report at quarter end", "Data Owner", [0, 20000], 2480, 2474),
  k("S02", "Female employees", "S", "%", "quarterly", ["GRI 405-1"], ["GRI"], "the HR system gender report at quarter end", "Data Owner", [0, 100], 18, 18),
  k("S03", "Training hours per employee", "S", "hours", "quarterly", ["GRI 404-1"], ["GRI"], "the learning system report: total hours divided by headcount", "Data Owner", [0, 200], 15, 14),
  k("S04", "New joiners", "S", "count", "quarterly", ["GRI 401-1"], ["GRI"], "the HR system joiners report for the quarter", "Data Owner", [0, 2000], 8, 9),
  k("S05", "Leavers", "S", "count", "quarterly", ["GRI 401-1"], ["GRI"], "the HR system leavers report for the quarter", "Data Owner", [0, 2000], 2, 2),
  k("S06", "Workplace incidents", "S", "count", "quarterly", ["GRI 403-9"], ["GRI"], "the health and safety incident register", "Data Owner", [0, 500], 1, 2),
  k("S07", "Community investment", "S", "LKR mn", "quarterly", ["GRI 201-1"], ["GRI"], "the CSR budget ledger, amounts paid in the quarter", "Data Owner", [0, 1000], 5.7, 5.6),
  k("S08", "Average salary", "S", "LKR '000", "quarterly", ["GRI 405-2"], ["GRI"], "payroll: total basic salary divided by headcount", "Data Owner", [0, 5000], 115, 113),
  k("S09", "Financial inclusion: new SME and microfinance accounts", "S", "count", "quarterly", ["SASB FN-CB-240a"], ["SASB"], "core banking, new SME and microfinance accounts opened", "Data Owner", [0, 100000], 3120, 2980),
  k("G01", "Board meetings held", "G", "count", "quarterly", ["GRI 2-9", "CSE Listing Rules"], ["GRI"], "the Company Secretary's board calendar and minutes", "Data Owner", [0, 50], 13, 12),
  k("G02", "Women on the board", "G", "%", "annual", ["GRI 405-1"], ["GRI"], "the Company Secretary's register of directors", "Data Owner", [0, 100], 27, 27),
  k("G03", "Women in management", "G", "%", "quarterly", ["GRI 405-1"], ["GRI"], "the HR system, grade Manager and above by gender", "Data Owner", [0, 100], 26, 24),
  k("G04", "Ethics and anti-corruption training sessions", "G", "count", "quarterly", ["GRI 205-2"], ["GRI"], "Compliance's training register", "Data Owner", [0, 200], 7, 8),
  k("G05", "Internal audit findings", "G", "count", "quarterly", ["Voluntary"], [], "the internal audit tracker, findings raised in the quarter", "Data Owner", [0, 500], 4, 6),
  k("G06", "Confirmed incidents of corruption", "G", "count", "annual", ["GRI 205-3"], ["GRI"], "the Compliance incident register", "Data Owner", [0, 100], 0, 0),
  k("G07", "Data protection incidents", "G", "count", "quarterly", ["GRI 418-1", "PDPA"], ["GRI"], "the IT security incident register", "Data Owner", [0, 100], 1, 1),
  k("G08", "Transparency reports published", "G", "count", "quarterly", ["Voluntary"], [], "Corporate Communications' publication log", "Data Owner", [0, 50], 2, 2),
  k("G09", "Loans screened for E&S risk", "G", "%", "quarterly", ["CBSL Direction 05/2022"], ["CBSL"], "the credit system: screened new loans divided by all new loans", "Credit Officer", [0, 100], 82, 78, "Screened new loans / all new loans"),
];
export const kpi = (code: string): Kpi => KPIS.find((x) => x.code === code) ?? (KPIS[0] as Kpi);

export const SERIES: Record<string, number[]> = {
  overall: [21, 25, 30, 30, 40, 48],
  E: [20, 22, 26, 28, 31, 35],
  S: [46, 46, 48, 49, 49, 49],
  G: [60, 64, 57, 59, 63, 60],
  salary: [109, 110, 112, 112, 113, 115],
  training: [10, 12, 11, 13, 14, 15],
  joiners: [6, 8, 3, 5, 9, 8],
  leavers: [4, 5, 2, 1, 2, 2],
  incidents: [3, 2, 3, 1, 2, 1],
  community: [5.0, 5.5, 5.3, 5.4, 5.6, 5.7],
  male: [80, 80, 82, 82, 82, 82],
  female: [20, 20, 18, 18, 18, 18],
  womenMgmt: [18, 20, 21, 23, 24, 26],
  ethics: [4, 6, 6, 7, 8, 7],
  audit: [5, 7, 4, 3, 6, 4],
  board: [9, 11, 10, 12, 12, 13],
  electricity: [1210000, 1190000, 1175000, 1160000, 1120000, 1090000],
  greenLoans: [8400, 9100, 9800, 10600, 11900, 13200],
  // Illustrative series (not in the brief): replace with real figures.
  fuel: [86000, 84500, 83000, 81200, 79500, 77000],
  scope1: [224, 220, 216, 211, 207, 200],
  scope2: [605, 595, 587.5, 580, 560, 545],
  water: [21400, 21000, 20600, 20900, 20100, 19600],
  paper: [14200, 13800, 13100, 12600, 12000, 11300],
  transparency: [1, 1, 2, 1, 2, 2],
};

export type KpiBar = { label: string; value: number; tip: string };
export const PILLAR_BARS: Record<Pillar, KpiBar[]> = {
  E: [
    { label: "Electricity reduction", value: 42, tip: "Progress towards the 20% electricity cut by 2028" },
    { label: "Fuel reduction", value: 30, tip: "Generator and fleet fuel against target" },
    { label: "Water use", value: 38, tip: "Water consumed against target" },
    { label: "Paper use", value: 45, tip: "Paper purchased against target" },
    { label: "Waste recycled", value: 28, tip: "Share of waste sent for recycling" },
    { label: "Green loans share", value: 27, tip: "Green loans as a share of the loan book against the 15% target" },
  ],
  S: [
    { label: "Female employees", value: 36, tip: "Share of female staff against target" },
    { label: "Training hours", value: 75, tip: "Hours per employee against the 20-hour target" },
    { label: "Staff retention", value: 62, tip: "Leavers against joiners and headcount" },
    { label: "Workplace safety", value: 55, tip: "Reported incidents against target" },
    { label: "Community investment", value: 38, tip: "Community spend against plan" },
    { label: "Financial inclusion", value: 28, tip: "New SME and microfinance accounts against plan" },
  ],
  G: [
    { label: "Board meetings", value: 87, tip: "Meetings held against the board calendar" },
    { label: "Women on the board", value: 40, tip: "Share of women directors against target" },
    { label: "Women in management", value: 52, tip: "Progress towards 30% by 2027" },
    { label: "Ethics training", value: 70, tip: "Sessions delivered against plan" },
    { label: "Audit findings closed", value: 61, tip: "Internal audit findings closed on time" },
    { label: "E&S loan screening", value: 50, tip: "New loans screened for environmental and social risk" },
  ],
};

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
export const SEGMENTS: Segment[] = [
  { id: "energy", name: "Energy and emissions", pillar: "E", dept: "Premises and Facilities", owner: "malith", deputy: "hasini", kpis: ["E01", "E02", "E03", "E06"], pct: 85, late: 1, description: "Electricity, fuel and travel that drive the bank's carbon footprint." },
  { id: "resource", name: "Resource use and waste", pillar: "E", dept: "Procurement", owner: "chathura", deputy: "hasini", kpis: ["E04", "E05", "E07", "E10"], pct: 70, late: 2, description: "Water, paper, recycling and tree planting." },
  { id: "green-finance", name: "Green finance", pillar: "E", dept: "Credit", owner: "tharindu", deputy: "menaka", kpis: ["E08", "E09", "G09"], pct: 60, late: 4, description: "Green-taxonomy lending and E&S screening of loans." },
  { id: "inclusion", name: "Financial inclusion", pillar: "S", dept: "Retail and SME Banking", owner: "menaka", deputy: "tharindu", kpis: ["S09"], pct: 66, late: 2, description: "Reach of SME and microfinance banking." },
  { id: "people", name: "People and diversity", pillar: "S", dept: "Human Resources", owner: "shalini", deputy: "iresha", kpis: ["S01", "S02", "S03", "S04", "S05", "S08", "G03"], pct: 78, late: 2, description: "Headcount, gender balance, pay and training." },
  { id: "safety", name: "Health and safety", pillar: "S", dept: "Human Resources", owner: "shalini", deputy: "malith", kpis: ["S06"], pct: 88, late: 0, description: "Workplace incidents and safety." },
  { id: "community", name: "Community", pillar: "S", dept: "CSR", owner: "sajith", deputy: "nadeesha", kpis: ["S07"], pct: 48, late: 5, description: "Community investment and CSR projects." },
  { id: "governance", name: "Governance and ethics", pillar: "G", dept: "Compliance", owner: "iresha", deputy: "nadeesha", kpis: ["G01", "G02", "G04", "G05", "G06", "G08"], pct: 92, late: 0, description: "Board oversight, ethics training and audit." },
  { id: "privacy", name: "Data privacy and security", pillar: "G", dept: "IT", owner: "ashan", deputy: "ruwan", kpis: ["G07"], pct: 80, late: 2, description: "Data protection incidents under the PDPA." },
];
export const segment = (id: string | null) => SEGMENTS.find((s) => s.id === id);
export const segmentOfKpi = (code: string) => SEGMENTS.find((s) => s.kpis.includes(code)) ?? (SEGMENTS[0] as Segment);

export const PROGRESS = {
  total: 214,
  approved: 154,
  open: 42,
  late: 18,
  pct: 72,
  scoreChange: 8,
  targetsOnTrack: 7,
  targetsTotal: 10,
  burnUp: [
    { day: "04 Jan", plan: 40, actual: 38 },
    { day: "07 Jan", plan: 75, actual: 66 },
    { day: "10 Jan", plan: 110, actual: 98 },
    { day: "13 Jan", plan: 145, actual: 124 },
    { day: "16 Jan", plan: 170, actual: 146 },
    { day: "18 Jan", plan: 185, actual: 154 },
    { day: "22 Jan", plan: 205 },
    { day: "25 Jan", plan: 214 },
  ] as { day: string; plan: number; actual?: number }[],
  wrongWay: [
    { name: "Female employees", detail: "18%, down from 20% six quarters ago" },
    { name: "Governance rating", detail: "60%, down from 63% last quarter" },
    { name: "Ethics training sessions", detail: "7 this quarter, down from 8" },
  ],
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
export const EVENTS: CalEvent[] = [
  { id: "ev1", title: "Data cut-off", type: "data_cutoff", date: "2027-01-10", cycle: "Q4 2026", report: null },
  { id: "ev2", title: "Submissions due", type: "submission_deadline", date: "2027-01-15", cycle: "Q4 2026", report: null },
  { id: "ev3", title: "Checker review complete", type: "checker_review", date: "2027-01-22", cycle: "Q4 2026", report: null },
  { id: "ev4", title: "Segment sign-off", type: "segment_signoff", date: "2027-01-25", cycle: "Q4 2026", report: null },
  { id: "ev5", title: "Board ESG committee", type: "board_committee", date: "2027-01-28", cycle: "Q4 2026", report: "board" },
  { id: "ev6", title: "CBSL Q4 return filed", type: "regulatory_filing", date: "2027-01-29", cycle: "Q4 2026", report: "cbsl" },
  { id: "ev7", title: "Annual data cut-off", type: "data_cutoff", date: "2027-01-20", cycle: "FY 2026", report: null },
  { id: "ev8", title: "Annual segment sign-off", type: "segment_signoff", date: "2027-02-04", cycle: "FY 2026", report: null },
  { id: "ev9", title: "SLFRS S1/S2 draft to ESG Head", type: "regulatory_filing", date: "2027-02-19", cycle: "FY 2026", report: "slfrs" },
  { id: "ev10", title: "Board review of annual disclosures", type: "board_committee", date: "2027-03-01", cycle: "FY 2026", report: "slfrs" },
  { id: "ev11", title: "Annual report ESG section final", type: "publication", date: "2027-03-16", cycle: "FY 2026", report: "gri" },
  { id: "ev12", title: "Materiality survey 2027 ready", type: "custom", date: "2027-01-31", cycle: "FY 2027", report: null },
];
export const CBSL_DEADLINE = "2027-01-30";
export const CAL_TEMPLATES = [
  {
    id: "quarterly",
    name: "Quarterly CBSL cycle",
    basis: "days after quarter end",
    milestones: [
      { offset: 10, label: "Data cut-off", type: "data_cutoff" as EventType },
      { offset: 15, label: "Submissions due", type: "submission_deadline" as EventType },
      { offset: 22, label: "Checker review complete", type: "checker_review" as EventType },
      { offset: 25, label: "Segment sign-off", type: "segment_signoff" as EventType },
      { offset: 28, label: "Board ESG committee", type: "board_committee" as EventType },
      { offset: 29, label: "CBSL quarterly return filed (deadline +30)", type: "regulatory_filing" as EventType },
    ],
  },
  {
    id: "annual",
    name: "Annual SLFRS cycle",
    basis: "days after year end",
    milestones: [
      { offset: 20, label: "Annual data cut-off", type: "data_cutoff" as EventType },
      { offset: 35, label: "Segment sign-off", type: "segment_signoff" as EventType },
      { offset: 50, label: "SLFRS S1/S2 draft to ESG Head", type: "regulatory_filing" as EventType },
      { offset: 60, label: "Board review", type: "board_committee" as EventType },
      { offset: 75, label: "Annual report ESG section final", type: "publication" as EventType },
    ],
  },
];
export const PERIODS = [
  { label: "Q4 2026", start: "2026-10-01", end: "2026-12-31", due: "2027-01-30", status: "Open" },
  { label: "FY 2026", start: "2026-01-01", end: "2026-12-31", due: "2027-03-16", status: "Open" },
  { label: "Q3 2026", start: "2026-07-01", end: "2026-09-30", due: "2026-10-30", status: "Locked" },
  { label: "Q2 2026", start: "2026-04-01", end: "2026-06-30", due: "2026-07-30", status: "Locked" },
  { label: "Q1 2026", start: "2026-01-01", end: "2026-03-31", due: "2026-04-30", status: "Locked" },
];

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
  id: string;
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
  rejection: string | null;
  evidenceRequested: boolean;
};

const PATTERN: TaskStatus[] = [
  "approved", "checked", "approved", "received", "approved", "submitted",
  "approved", "in_progress", "published", "approved", "checked",
];
const BRANCH_KPIS: [string, number, string[]][] = [
  ["E01", 60250, BRANCHES.map((b) => b.code)],
  ["E02", 9000, ["HO01", "WP01", "CP01", "SP01", "NP01", "EP01"]],
  ["E03", 14000, ["HO01", "WP01", "SP01"]],
  ["E04", 5200, ["HO01", "WP02", "CP01", "SP02", "NW01", "UV01"]],
];
const API_KPIS = ["E08", "E09", "S01", "S02", "S04", "S05", "S08", "S09"];
const branchOwner = (b: Branch) =>
  b.region === "Central" ? "kasun" : b.region === "Southern" ? "chamari" : b.region === "Western" ? "hasini" : "sivakumar";

function buildTasks(): DataTask[] {
  const out: DataTask[] = [];
  const push = (code: string, branch: Branch | null, base: number, prevBase: number) => {
    const i = out.length;
    const seg = segmentOfKpi(code);
    const status = PATTERN[i % PATTERN.length] ?? "received";
    const wobble = 1 + (((i * 7) % 11) - 5) / 100;
    const hasValue = status !== "received" && status !== "in_progress";
    const isApi = API_KPIS.includes(code);
    const source: Source = isApi ? "api" : status === "extracted" || i % 4 === 1 ? "ai_extraction" : i % 6 === 2 ? "excel" : "manual";
    const owner = branch ? branchOwner(branch) : seg.owner;
    const round = (n: number) => (n >= 100 ? Math.round(n) : Math.round(n * 10) / 10);
    out.push({
      id: `T-${String(i + 1).padStart(3, "0")}`,
      kpi: code,
      branch: branch?.code ?? null,
      dept: seg.dept,
      period: kpi(code).frequency === "monthly" ? "Dec 2026" : kpi(code).frequency === "annual" ? "FY 2026" : "Q4 2026",
      segment: seg.id,
      owner,
      checker: branch && branch.region !== "Western" ? "nimal" : "dilani",
      due: i % 7 === 3 ? "2027-01-12" : i % 5 === 4 ? "2027-01-20" : "2027-01-15",
      status,
      value: hasValue ? round(base * wobble) : null,
      prev: round(prevBase),
      source: hasValue ? source : null,
      confidence: hasValue && source === "ai_extraction" ? 0.9 + ((i * 3) % 9) / 100 : null,
      evidence: hasValue && !isApi ? `${code}-${branch?.code ?? "BANK"}-${source === "excel" ? "upload.xlsx" : "evidence.pdf"}` : null,
      enteredBy: hasValue ? (isApi ? "API sync" : user(owner).name) : null,
      approvedBy: status === "approved" || status === "published" ? user(branch && branch.region !== "Western" ? "nimal" : "dilani").name : null,
      rejection: null,
      evidenceRequested: false,
    });
  };
  for (const [code, base, codes] of BRANCH_KPIS) {
    for (const c of codes) {
      const b = BRANCHES.find((x) => x.code === c);
      if (b) push(code, b, base * b.weight, base * b.weight * 1.03);
    }
  }
  for (const def of KPIS) {
    if (!BRANCH_KPIS.some(([c]) => c === def.code)) push(def.code, null, def.latest, def.prev);
  }
  const set = (kpiCode: string, branch: string, patch: Partial<DataTask>) => {
    const t = out.find((x) => x.kpi === kpiCode && x.branch === branch);
    if (t) Object.assign(t, patch);
  };
  const blank = { value: null, source: null, confidence: null, evidence: null, enteredBy: null, approvedBy: null };
  // The worked example from the brief: Kandy electricity is waiting for Kasun.
  set("E01", "CP01", { ...blank, status: "received", prev: 4690, due: "2027-01-15", owner: "kasun" });
  set("E02", "CP01", { ...blank, status: "in_progress", due: "2027-01-20" });
  set("E04", "CP01", {
    status: "rejected", value: 4160, prev: 412, source: "manual", enteredBy: "Kasun Wijeratne", approvedBy: null,
    evidence: "E04-CP01-evidence.pdf", rejection: "The value looks ten times too high. Please check the units on the water bill.",
    due: "2027-01-20",
  });
  // Alerts in the brief: Jaffna electricity outlier and Galle fuel overdue.
  set("E01", "NP01", {
    status: "submitted", value: 4736, prev: 3200, source: "manual", confidence: null, enteredBy: "Sivakumar Nadarajah",
    approvedBy: null, evidence: "E01-NP01-evidence.pdf", due: "2027-01-15",
  });
  set("E03", "SP01", { ...blank, status: "received", due: "2027-01-15" });
  set("E01", "WP03", {
    status: "extracted", value: 3580, prev: 3720, source: "ai_extraction", confidence: 0.93, enteredBy: "Hasini Gunawardena",
    evidence: "E01-WP03-ceb-bill.jpg",
  });
  set("E01", "WP04", { status: "checked", approvedBy: null });
  return out;
}
export const DATA_TASKS: DataTask[] = buildTasks();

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
export const WORK_TASKS: WorkTask[] = [
  {
    id: "W-001", title: "Draft TCFD governance narrative", description: "Describe board and management oversight of climate risks for the SLFRS S2 pack.",
    segment: "governance", owner: "iresha", reviewer: "nadeesha", due: "2027-01-20", priority: "high", status: "in_progress",
    checklist: [{ text: "Collect board ESG committee charter", done: true }, { text: "Draft management roles section", done: false }, { text: "Review with ESG Head", done: false }],
    comments: [{ author: "nadeesha", body: "@Iresha De Silva please keep it to one page, the board prefers short narratives.", at: "2027-01-12" }],
    attachments: ["board-esg-committee-charter.pdf"], delegatedTo: null,
  },
  {
    id: "W-002", title: "Collect board approval of ESG policy", description: "Board-approved ESG policy is required by CBSL Direction 05/2022 and the CSE Listing Rules.",
    segment: "governance", owner: "iresha", reviewer: "nadeesha", due: "2027-01-28", priority: "high", status: "todo",
    checklist: [{ text: "Circulate policy to directors", done: true }, { text: "Table at Board ESG committee", done: false }], comments: [], attachments: ["esg-policy-v3.docx"], delegatedTo: null,
  },
  {
    id: "W-003", title: "Update green loan evidence for L-24008", description: "Kelani Plastics machinery loan needs evidence before it can be tagged to the taxonomy.",
    segment: "green-finance", owner: "tharindu", reviewer: "nadeesha", due: "2027-01-18", priority: "medium", status: "in_progress",
    checklist: [{ text: "Request energy audit from borrower", done: true }, { text: "Attach supplier efficiency certificate", done: false }],
    comments: [{ author: "tharindu", body: "Borrower promised the energy audit report this week.", at: "2027-01-14" }], attachments: [], delegatedTo: null,
  },
  {
    id: "W-004", title: "Prepare materiality survey for 2027", description: "Refresh the stakeholder survey topics and distribution list.",
    segment: null, owner: "nadeesha", reviewer: "nadeesha", due: "2027-01-31", priority: "medium", status: "todo",
    checklist: [{ text: "Confirm stakeholder groups", done: false }, { text: "Update topic list", done: false }], comments: [], attachments: [], delegatedTo: null,
  },
  {
    id: "W-005", title: "Reconcile HR headcount with payroll", description: "Headcount from the HR connector must match payroll before the people KPIs are approved.",
    segment: "people", owner: "shalini", reviewer: "nadeesha", due: "2027-01-14", priority: "medium", status: "in_review",
    checklist: [{ text: "Export payroll headcount", done: true }, { text: "Explain differences", done: true }],
    comments: [{ author: "shalini", body: "Six contract staff were missing in payroll; now aligned.", at: "2027-01-13" }], attachments: ["headcount-reconciliation.xlsx"], delegatedTo: null,
  },
];

export type AlertType = "deadline" | "overdue" | "outlier" | "report_due" | "regulatory_update" | "sync_failed";
export const ALERT_LABEL: Record<AlertType, string> = {
  deadline: "Deadline in 7 days",
  overdue: "Task overdue",
  outlier: "Value outside limits",
  report_due: "Report due",
  regulatory_update: "New regulatory update",
  sync_failed: "API sync failed",
};
export type AlertLink = "/reports" | "/modules/tasks" | "/modules/approvals" | "/modules/integrations" | "/modules/kpi-library" | "/modules/data-collection";
export type Alert = { id: string; type: AlertType; message: string; at: string; read: boolean; channel: string; link: AlertLink };
export const ALERTS: Alert[] = [
  { id: "a1", type: "report_due", message: "CBSL Q4 sustainable-finance return due in 12 days", at: "2027-01-18", read: false, channel: "In-app and email", link: "/reports" },
  { id: "a2", type: "overdue", message: "Galle branch fuel data is 3 days overdue", at: "2027-01-18", read: false, channel: "In-app and email", link: "/modules/tasks" },
  { id: "a3", type: "outlier", message: "Jaffna electricity is 48% above last quarter", at: "2027-01-16", read: false, channel: "In-app", link: "/modules/approvals" },
  { id: "a4", type: "sync_failed", message: "HR connector sync failed: 12 records rejected (unknown branch code)", at: "2027-01-15", read: false, channel: "In-app and email", link: "/modules/integrations" },
  { id: "a5", type: "regulatory_update", message: "New CA Sri Lanka guidance on SLFRS S2 published", at: "2027-01-11", read: false, channel: "In-app", link: "/modules/kpi-library" },
  { id: "a6", type: "deadline", message: "Q4 electricity data for Kandy branch is due on 15 Jan", at: "2027-01-08", read: true, channel: "In-app and email", link: "/modules/data-collection" },
];
export const ESCALATION = [
  { level: 0, days: 0, who: "Data owner", how: "In-app and email" },
  { level: 1, days: 2, who: "Team lead", how: "Reminder with copy" },
  { level: 2, days: 5, who: "ESG Head", how: "Escalation, shown on board dashboard" },
];

export type FactorKey = "grid" | "diesel" | "petrol" | "paper" | "air_short" | "air_long";
export const FACTORS: { key: FactorKey; activity: string; unit: string; factor: number; scope: 1 | 2 | 3; source: string; year: string }[] = [
  { key: "grid", activity: "Grid electricity, Sri Lanka", unit: "kWh", factor: 0.5, scope: 2, source: "Placeholder: use latest Sri Lanka Sustainable Energy Authority or CEB factor", year: "Indicative" },
  { key: "diesel", activity: "Diesel", unit: "litre", factor: 2.68, scope: 1, source: "Indicative (IPCC/DEFRA-based)", year: "Indicative" },
  { key: "petrol", activity: "Petrol", unit: "litre", factor: 2.31, scope: 1, source: "Indicative (IPCC/DEFRA-based)", year: "Indicative" },
  { key: "paper", activity: "Paper", unit: "kg", factor: 0.92, scope: 3, source: "Indicative", year: "Indicative" },
  { key: "air_short", activity: "Short-haul air travel", unit: "passenger-km", factor: 0.15, scope: 3, source: "Indicative", year: "Indicative" },
  { key: "air_long", activity: "Long-haul air travel", unit: "passenger-km", factor: 0.19, scope: 3, source: "Indicative", year: "Indicative" },
];
// Quantities are illustrative except electricity and paper, which follow the dashboard series.
export const ACTIVITY: { scope: 1 | 2 | 3; activity: string; quantity: number; unit: string; factor: FactorKey | null }[] = [
  { scope: 1, activity: "Diesel generators", quantity: 31000, unit: "litres", factor: "diesel" },
  { scope: 1, activity: "Fleet petrol", quantity: 24000, unit: "litres", factor: "petrol" },
  { scope: 1, activity: "Fleet diesel", quantity: 22000, unit: "litres", factor: "diesel" },
  { scope: 1, activity: "Refrigerant top-up", quantity: 38, unit: "kg", factor: null },
  { scope: 2, activity: "Purchased electricity", quantity: 1090000, unit: "kWh", factor: "grid" },
  { scope: 3, activity: "Business travel, short-haul flights", quantity: 210000, unit: "passenger-km", factor: "air_short" },
  { scope: 3, activity: "Business travel, long-haul flights", quantity: 340000, unit: "passenger-km", factor: "air_long" },
  { scope: 3, activity: "Paper", quantity: 11300, unit: "kg", factor: "paper" },
  { scope: 3, activity: "Waste to landfill", quantity: 9200, unit: "kg", factor: null },
  { scope: 3, activity: "Employee commuting (estimate)", quantity: 2480, unit: "employees", factor: null },
];

export const TAXONOMY: { name: string; evidence: string[] }[] = [
  { name: "Renewable energy", evidence: ["Power purchase agreement or generation licence", "Technical specification of the plant", "Environmental approval"] },
  { name: "Energy efficiency", evidence: ["Energy audit showing expected savings", "Equipment efficiency certificate"] },
  { name: "Green buildings", evidence: ["Green building certificate or pre-certification", "Design-stage energy model"] },
  { name: "Clean transportation", evidence: ["Vehicle specification showing zero or low tailpipe emissions", "Purchase invoices"] },
  { name: "Sustainable agriculture and forestry", evidence: ["Project description with water or input savings", "Certification, if any"] },
  { name: "Water and wastewater management", evidence: ["Design report with treatment capacity", "Environmental protection licence"] },
  { name: "Pollution prevention and control", evidence: ["Design report with discharge standards", "Environmental protection licence"] },
  { name: "Climate change adaptation", evidence: ["Climate risk assessment for the site", "Description of the resilience measure"] },
];
export type TagStatus = "eligible" | "not_eligible" | "needs_evidence";
export const TAG_LABEL: Record<TagStatus, string> = {
  eligible: "Eligible",
  not_eligible: "Not eligible",
  needs_evidence: "Needs evidence",
};
export type Loan = {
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
export const LOANS: Loan[] = [
  { ref: "L-24001", borrower: "Ceylon Solar Farms (Pvt) Ltd", sector: "Energy", purpose: "10 MW ground-mounted solar", amount: 1200, outstanding: 1050, category: "Renewable energy", status: "eligible", taggedBy: "Tharindu Silva", branch: "HO01", grantedThisQuarter: false },
  { ref: "L-24002", borrower: "Hill Country Tea Estates PLC", sector: "Agriculture", purpose: "Drip irrigation and solar dryers", amount: 180, outstanding: 160, category: "Sustainable agriculture and forestry", status: "eligible", taggedBy: "Tharindu Silva", branch: "CP02", grantedThisQuarter: true },
  { ref: "L-24003", borrower: "Lanka EV Mobility (Pvt) Ltd", sector: "Transport", purpose: "Electric three-wheeler fleet", amount: 95, outstanding: 90, category: "Clean transportation", status: "eligible", taggedBy: "Tharindu Silva", branch: "WP02", grantedThisQuarter: true },
  { ref: "L-24004", borrower: "Colombo Green Towers (Pvt) Ltd", sector: "Real estate", purpose: "Certified green office building", amount: 2400, outstanding: 2100, category: "Green buildings", status: "eligible", taggedBy: "Tharindu Silva", branch: "WP01", grantedThisQuarter: false },
  { ref: "L-24005", borrower: "Southern Textiles Ltd", sector: "Manufacturing", purpose: "Effluent treatment plant", amount: 310, outstanding: 280, category: "Pollution prevention and control", status: "eligible", taggedBy: "Tharindu Silva", branch: "SP01", grantedThisQuarter: false },
  { ref: "L-24006", borrower: "Island Hotels PLC", sector: "Tourism", purpose: "General working capital", amount: 500, outstanding: 460, category: null, status: "not_eligible", taggedBy: "Tharindu Silva", branch: "SP01", grantedThisQuarter: true },
  { ref: "L-24007", borrower: "Mahaweli Agro Co-op", sector: "Agriculture", purpose: "Paddy storage, flood-resilient", amount: 60, outstanding: 55, category: "Climate change adaptation", status: "eligible", taggedBy: "Tharindu Silva", branch: "NC01", grantedThisQuarter: true },
  { ref: "L-24008", borrower: "Kelani Plastics (Pvt) Ltd", sector: "Manufacturing", purpose: "Machinery expansion", amount: 220, outstanding: 210, category: null, status: "needs_evidence", taggedBy: null, branch: "WP04", grantedThisQuarter: true },
];
export const EXCLUSION_LIST = [
  "Weapons and munitions",
  "Tobacco production",
  "Gambling",
  "Production or trade in radioactive materials",
  "Destructive fishing practices",
  "Forced or child labour",
  "Activities in protected areas without permits",
];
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
export const BORROWER_Q: { loan: string; sent: string; responded: string | null; status: "Responded" | "Sent" | "Reminder sent"; summary: string }[] = [
  { loan: "L-24001", sent: "2026-12-10", responded: "2026-12-18", status: "Responded", summary: "Has environmental policy; reports generation monthly; no fines." },
  { loan: "L-24004", sent: "2026-12-10", responded: "2026-12-22", status: "Responded", summary: "Green building pre-certification held; energy model shared." },
  { loan: "L-24005", sent: "2026-12-12", responded: "2027-01-06", status: "Responded", summary: "Effluent tested quarterly; licence valid to 2028." },
  { loan: "L-24006", sent: "2027-01-05", responded: null, status: "Reminder sent", summary: "No response yet." },
  { loan: "L-24008", sent: "2027-01-12", responded: null, status: "Sent", summary: "No response yet." },
];

export type Topic = { id: string; name: string; impact: number; financial: number; material: boolean };
export const TOPICS: Topic[] = [
  { id: "m1", name: "Climate risk in the loan book", impact: 4.6, financial: 4.8, material: true },
  { id: "m2", name: "Green and sustainable finance", impact: 4.4, financial: 4.7, material: true },
  { id: "m3", name: "Financial inclusion", impact: 4.2, financial: 3.9, material: true },
  { id: "m4", name: "Data privacy and cyber security", impact: 4.5, financial: 4.6, material: true },
  { id: "m5", name: "Governance and ethics", impact: 4.1, financial: 4.3, material: true },
  { id: "m6", name: "Employee development and diversity", impact: 3.9, financial: 3.4, material: true },
  { id: "m7", name: "Operational footprint", impact: 3.5, financial: 2.6, material: true },
  { id: "m8", name: "Community investment", impact: 3.2, financial: 2.2, material: false },
];
// Illustrative response counts.
export const SURVEY_GROUPS = [
  { group: "Customers", responses: 412 },
  { group: "Employees", responses: 286 },
  { group: "Investors and analysts", responses: 38 },
  { group: "Regulators", responses: 6 },
  { group: "Community partners", responses: 54 },
];

// Baselines and current values are illustrative; the target statements are from the brief.
export const TARGETS = [
  { id: "t1", kpi: "E01", statement: "Electricity -20% by 2028 vs 2023 baseline", baselineYear: 2023, baseline: 4545000, targetYear: 2028, target: 3636000, current: 4090000, unit: "kWh", sdgs: [7, 13], onTrack: true },
  { id: "t2", kpi: "E08", statement: "Green loans 15% of portfolio by 2028", baselineYear: 2023, baseline: 8.2, targetYear: 2028, target: 15, current: 12.1, unit: "% of portfolio", sdgs: [13], onTrack: true },
  { id: "t3", kpi: "G03", statement: "Women in management 30% by 2027", baselineYear: 2023, baseline: 21, targetYear: 2027, target: 30, current: 26, unit: "%", sdgs: [5], onTrack: true },
  { id: "t4", kpi: "S03", statement: "Training 20 hours per employee by 2026", baselineYear: 2023, baseline: 11, targetYear: 2026, target: 20, current: 15, unit: "hours", sdgs: [4], onTrack: false },
  { id: "t5", kpi: "G09", statement: "100% of new corporate loans E&S screened by 2026", baselineYear: 2023, baseline: 40, targetYear: 2026, target: 100, current: 82, unit: "%", sdgs: [13], onTrack: false },
];
export const SDG_NAMES = [
  "No poverty", "Zero hunger", "Good health and well-being", "Quality education", "Gender equality",
  "Clean water and sanitation", "Affordable and clean energy", "Decent work and economic growth",
  "Industry, innovation and infrastructure", "Reduced inequalities", "Sustainable cities and communities",
  "Responsible consumption and production", "Climate action", "Life below water", "Life on land",
  "Peace, justice and strong institutions", "Partnerships for the goals",
];
export const SDG_KPIS: Record<number, string[]> = {
  3: ["S06"],
  4: ["S03"],
  5: ["S02", "G02", "G03"],
  6: ["E04"],
  7: ["E01"],
  8: ["S01", "S09"],
  12: ["E05", "E07"],
  13: ["E01", "E02", "E03", "E08", "G09"],
  15: ["E10"],
  16: ["G04", "G06"],
};

export type ReportId = "cbsl" | "slfrs" | "gri" | "board";
export type ReportStatus = "Draft" | "In review" | "Final";
export const REPORTS: { id: ReportId; title: string; basis: string; description: string; feeds: string[]; exports: string[]; status: ReportStatus; periods: string[] }[] = [
  { id: "cbsl", title: "CBSL sustainable-finance quarterly return", basis: "Direction 05/2022, Annex I", description: "Green-taxonomy lending by sector, with number and value of loans granted and outstanding.", feeds: ["E08", "E09", "G09"], exports: ["Excel"], status: "In review", periods: ["Q4 2026", "Q3 2026", "Q2 2026"] },
  { id: "slfrs", title: "SLFRS S1 and S2 disclosure pack", basis: "CA Sri Lanka, aligned to IFRS S1/S2", description: "Governance, strategy, risk management, metrics and targets including GHG Scope 1, 2 and 3.", feeds: ["E01", "E02", "E03", "E05", "E06", "E08", "G01"], exports: ["Word"], status: "Draft", periods: ["FY 2026"] },
  { id: "gri", title: "GRI content index and annual report ESG section", basis: "GRI Standards 2021", description: "Indicator, disclosure, page or value and status for each GRI disclosure.", feeds: ["E01", "E04", "E05", "E07", "S01", "S02", "S03", "S04", "S05", "S06", "S07", "G01", "G04", "G07"], exports: ["Excel", "Word"], status: "Draft", periods: ["FY 2026"] },
  { id: "board", title: "Board ESG dashboard", basis: "Board ESG committee", description: "One-page summary of score, trends, data completion by branch, open alerts and target progress.", feeds: ["E01", "E08", "S02", "S03", "G03", "G09"], exports: ["PDF"], status: "Draft", periods: ["Q4 2026", "Q3 2026"] },
];

export const CONNECTORS = [
  {
    id: "core", name: "Core banking and loans", status: "Connected", method: "REST API", schedule: "Daily at 02:00", lastSync: "18 Jan 2027, 02:00", records: 1284,
    logs: [
      { at: "18 Jan 2027, 02:00", received: 1284, accepted: 1284, rejected: 0, status: "Success", note: "" },
      { at: "17 Jan 2027, 02:00", received: 1279, accepted: 1279, rejected: 0, status: "Success", note: "" },
    ],
    mappings: [
      { source: "LOAN_OS_BAL", kpi: "E08", transform: "Sum where taxonomy tag is eligible, divide by 1,000,000", unit: "LKR mn" },
      { source: "LOAN_DISB_AMT", kpi: "E09", transform: "Sum of the quarter where taxonomy tag is eligible, divide by 1,000,000", unit: "LKR mn" },
      { source: "NEW_SME_ACCTS", kpi: "S09", transform: "Count for the quarter", unit: "count" },
    ],
  },
  {
    id: "hr", name: "HR and payroll", status: "Error", method: "Scheduled file", schedule: "Monthly, 1st at 06:00", lastSync: "15 Jan 2027, 06:00", records: 2480,
    logs: [
      { at: "15 Jan 2027, 06:00", received: 2480, accepted: 2468, rejected: 12, status: "Failed", note: "12 records rejected (unknown branch code)" },
      { at: "01 Jan 2027, 06:00", received: 2474, accepted: 2474, rejected: 0, status: "Success", note: "" },
    ],
    mappings: [
      { source: "EMP_COUNT", kpi: "S01", transform: "Count of active employees", unit: "count" },
      { source: "EMP_GENDER", kpi: "S02", transform: "Female divided by total, times 100", unit: "%" },
      { source: "TRAIN_HRS", kpi: "S03", transform: "Total hours divided by headcount", unit: "hours" },
      { source: "BASIC_SAL", kpi: "S08", transform: "Average, divide by 1,000", unit: "LKR '000" },
    ],
  },
  {
    id: "erp", name: "ERP and procurement", status: "Connected", method: "Scheduled file", schedule: "Weekly, Monday at 05:00", lastSync: "18 Jan 2027, 05:00", records: 342,
    logs: [{ at: "18 Jan 2027, 05:00", received: 342, accepted: 342, rejected: 0, status: "Success", note: "" }],
    mappings: [
      { source: "FUEL_LTR", kpi: "E03", transform: "Sum of litres by branch", unit: "litres" },
      { source: "PAPER_KG", kpi: "E05", transform: "Sum of kilograms purchased", unit: "kg" },
      { source: "AIR_KM", kpi: "E06", transform: "Sum of ticket distance", unit: "passenger-km" },
    ],
  },
  {
    id: "energy", name: "Energy and facilities", status: "Not configured", method: "REST API", schedule: "Not set", lastSync: "Never", records: 0,
    logs: [] as { at: string; received: number; accepted: number; rejected: number; status: string; note: string }[],
    mappings: [{ source: "METER_KWH", kpi: "E01", transform: "Month-end reading minus month-start reading", unit: "kWh" }],
  },
];

export type AuditAction = "created" | "extracted" | "edited" | "submitted" | "approved" | "rejected" | "exported" | "synced";
export type AuditEntry = { id: string; at: string; actor: string; action: AuditAction; kpi: string | null; entity: string; detail: string };
export const AUDIT: AuditEntry[] = [
  { id: "au1", at: "2027-01-18 02:00", actor: "API sync", action: "synced", kpi: "E08", entity: "Core banking connector", detail: "1,284 records received, 1,284 accepted" },
  { id: "au2", at: "2027-01-17 16:42", actor: "Dilani Fernando", action: "approved", kpi: "E01", entity: "Electricity, Colombo Fort, Dec 2026", detail: "Value approved against bill evidence" },
  { id: "au3", at: "2027-01-17 11:05", actor: "Nimal Abeysekera", action: "rejected", kpi: "E04", entity: "Water, Kandy, Dec 2026", detail: "Value looks ten times too high" },
  { id: "au4", at: "2027-01-16 15:30", actor: "Sivakumar Nadarajah", action: "submitted", kpi: "E01", entity: "Electricity, Jaffna, Dec 2026", detail: "4,736 kWh, flagged 48% above last period" },
  { id: "au5", at: "2027-01-16 09:12", actor: "Hasini Gunawardena", action: "extracted", kpi: "E01", entity: "Electricity, Head Office, Dec 2026", detail: "AI read the CEB bill, 3 fields, lowest confidence 93%" },
  { id: "au6", at: "2027-01-15 06:00", actor: "API sync", action: "synced", kpi: "S01", entity: "HR and payroll connector", detail: "2,480 received, 12 rejected (unknown branch code)" },
  { id: "au7", at: "2027-01-14 14:20", actor: "Tharindu Silva", action: "edited", kpi: "E08", entity: "Loan L-24007", detail: "Tagged to Climate change adaptation, eligible" },
  { id: "au8", at: "2027-01-13 10:48", actor: "Shalini Rajapaksha", action: "submitted", kpi: "S03", entity: "Training hours, Q4 2026", detail: "15 hours per employee" },
  { id: "au9", at: "2027-01-12 17:02", actor: "Nadeesha Perera", action: "exported", kpi: null, entity: "Board ESG dashboard, Q3 2026", detail: "PDF exported for the board pack" },
  { id: "au10", at: "2027-01-11 09:00", actor: "Nadeesha Perera", action: "created", kpi: null, entity: "Reporting period Q4 2026", detail: "Quarterly CBSL cycle applied, 214 tasks created" },
];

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
