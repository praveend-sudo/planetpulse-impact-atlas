// Turns database rows into the shapes the screens use. Pure: no network, no clock except the date passed in.
import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";

import type { Database } from "@/integrations/supabase/types";

import {
  BRANCH_SHARE_KPI, REPORT_DEFS, ROLE_LABEL, SERIES_KPI, SOURCE_LABEL, TAG_LABEL,
  type Activity, type Alert, type AlertLink, type AuditAction, type AuditEntry, type BorrowerQ, type Branch, type CalEvent,
  type CalTemplate, type Connector, type DataTask, type EventType, type Factor, type Kpi, type KpiBar, type Loan, type Period,
  type Pillar, type Reminder, type Report, type ReportId, type ReportStatus, type Role, type Segment, type Target, type Topic, type User,
  type WorkTask,
} from "./reference";

type T = Database["public"]["Tables"];
type V = Database["public"]["Views"];
export type Raw = { [K in keyof T]: T[K]["Row"][] } & { [K in keyof V]: V[K]["Row"][] };

export type Snapshot = {
  orgId: string;
  /** The date the app treats as today: the organisation's demo date, or the real date in its time zone. */
  DEMO_TODAY: string;
  demoDate: string | null;
  CURRENT_PERIOD: string;
  currentPeriodId: string;
  CBSL_DEADLINE: string;
  BANK: { name: string; short: string; currency: string; fiscalYearStart: string; timezone: string };
  QUARTERS: string[];
  ROLE_USER: Record<Role, string>;
  /** People who hold the Data Entry role, one per department, in department order. */
  DATA_ENTRY_USERS: string[];
  /** One branch data entry officer and one branch head per branch. */
  BRANCH_ENTRY_USERS: string[];
  BRANCH_HEADS: string[];
  REGIONS: string[];
  BRANCHES: Branch[];
  DEPARTMENTS: string[];
  USERS: User[];
  FRAMEWORKS: { code: string; name: string; detail: string }[];
  KPIS: Kpi[];
  SERIES: Record<string, number[]>;
  PILLAR_BARS: Record<Pillar, KpiBar[]>;
  SEGMENTS: Segment[];
  PROGRESS: {
    total: number; approved: number; open: number; late: number; pct: number; scoreChange: number;
    targetsOnTrack: number; targetsTotal: number;
    burnUp: { day: string; plan: number; actual?: number }[];
    wrongWay: { name: string; detail: string }[];
  };
  EVENTS: CalEvent[];
  CAL_TEMPLATES: CalTemplate[];
  PERIODS: Period[];
  DATA_TASKS: DataTask[];
  WORK_TASKS: WorkTask[];
  ALERTS: Alert[];
  REMINDERS: Reminder[];
  ESCALATION: { level: number; days: number; who: string; how: string }[];
  FACTORS: Factor[];
  ACTIVITY: Activity[];
  TAXONOMY: { name: string; evidence: string[] }[];
  LOANS: Loan[];
  EXCLUSION_LIST: string[];
  BORROWER_Q: BorrowerQ[];
  TOPICS: Topic[];
  SURVEY_GROUPS: { group: string; responses: number }[];
  TARGETS: Target[];
  SDG_KPIS: Record<number, string[]>;
  REPORTS: Report[];
  CONNECTORS: Connector[];
  AUDIT: AuditEntry[];
  threshold: number;
  signoffs: string[];
  ids: {
    kpis: Record<string, string>; branches: Record<string, string>; departments: Record<string, string>;
    periods: Record<string, string>; categories: Record<string, string>; loans: Record<string, string>;
    reports: Record<ReportId, string | null>;
  };
};

const REPORT_STATUS: Record<string, ReportStatus> = { draft: "Draft", in_review: "In review", final: "Final" };
const SCOPE_NUM: Record<string, 1 | 2 | 3> = { scope1: 1, scope2: 2, scope3: 3 };
const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const TABLE_ENTITIES = ["data_tasks", "data_values", "loan_tags", "reports"];
const AUDIT_ACTIONS: AuditAction[] = ["created", "extracted", "edited", "submitted", "approved", "rejected", "exported", "synced"];

const sentence = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).replace(/_/g, " ");
const byRef = (a: string, b: string) => a.length - b.length || a.localeCompare(b);
const num = (n: number) => n.toLocaleString("en-US", { maximumFractionDigits: 1 });

/** "0 2 * * *" becomes "Daily at 02:00". */
export function cronLabel(cron: string | null): string {
  if (!cron) return "Not set";
  const [min, hour, dom, , dow] = cron.split(" ");
  if (min === undefined || hour === undefined) return cron;
  const at = `${hour.padStart(2, "0")}:${min.padStart(2, "0")}`;
  if (dom !== undefined && dom !== "*") return `Monthly, ${dom}${dom === "1" ? "st" : dom === "2" ? "nd" : dom === "3" ? "rd" : "th"} at ${at}`;
  if (dow !== undefined && dow !== "*") return `Weekly, ${WEEKDAYS[Number(dow) % 7] ?? "day " + dow} at ${at}`;
  return `Daily at ${at}`;
}

/** Local wall-clock time in the organisation's time zone, as "YYYY-MM-DD HH:mm". */
export function localTime(iso: string, timezone: string): string {
  return new Intl.DateTimeFormat("sv-SE", { timeZone: timezone, dateStyle: "short", timeStyle: "short" }).format(new Date(iso));
}

export function buildSnapshot(raw: Raw, realToday: string): Snapshot {
  const org = raw.organisations[0];
  if (!org) throw new Error("No organisation has been set up yet.");
  const tz = org.timezone;
  const today = org.demo_today ?? realToday;
  const live = <R extends { status: string }>(rows: R[]) => rows.filter((r) => r.status !== "archived");
  const index = <R extends { id: string }>(rows: R[]) => new Map(rows.map((r) => [r.id, r]));
  const local = (iso: string) => localTime(iso, tz);

  const regions = index(raw.regions);
  const branchRows = live(raw.branches);
  const branches = index(raw.branches);
  const departments = index(raw.departments);
  const profiles = index(raw.profiles);
  const kpiRows = live(raw.kpis).sort((a, b) => a.code.localeCompare(b.code));
  const kpis = index(raw.kpis);
  const frameworks = index(raw.frameworks);
  const periods = index(raw.reporting_periods);
  const events = index(raw.calendar_events);
  const reportRows = index(raw.reports);
  const categories = index(raw.taxonomy_categories);
  const evidence = index(raw.evidence_files);
  const name = (id: string | null) => (id ? profiles.get(id)?.full_name ?? null : null);
  const code = (id: string | null) => (id ? kpis.get(id)?.code ?? "" : "");
  const bcode = (id: string | null) => (id ? branches.get(id)?.code ?? null : null);
  const label = (id: string | null) => (id ? periods.get(id)?.label ?? "" : "");

  // Periods
  const span = (p: { start_date: string; end_date: string }) => differenceInCalendarDays(parseISO(p.end_date), parseISO(p.start_date)) + 1;
  const kind = (p: { start_date: string; end_date: string }) => (span(p) <= 31 ? "month" : span(p) <= 92 ? "quarter" : "year");
  const sortedPeriods = [...raw.reporting_periods].sort((a, b) => a.start_date.localeCompare(b.start_date));
  const openDue = sortedPeriods.filter((p) => p.status === "open" && p.due_date).sort((a, b) => (a.due_date ?? "").localeCompare(b.due_date ?? ""));
  const current = openDue.find((p) => kind(p) === "quarter") ?? openDue[0] ?? sortedPeriods.at(-1);
  if (!current) throw new Error("No reporting period has been set up yet.");

  // Values: the newest version per task
  const valueOf = new Map<string, T["data_values"]["Row"]>();
  for (const v of raw.data_values) {
    const cur = valueOf.get(v.task_id);
    if (!cur || v.version > cur.version) valueOf.set(v.task_id, v);
  }
  const cycleOf = (t: T["data_tasks"]["Row"]) => (t.calendar_event_id ? events.get(t.calendar_event_id)?.period_id : null) ?? t.period_id;
  const isDone = (s: string) => s === "approved" || s === "published";

  // Earlier values for the same KPI and branch, to compare against
  const history = new Map<string, { end: string; kind: string; value: number }[]>();
  for (const t of raw.data_tasks) {
    const v = valueOf.get(t.id);
    const p = periods.get(t.period_id);
    if (!v || v.value === null || !p || !isDone(t.status)) continue;
    const key = `${t.kpi_id}|${t.branch_id ?? ""}`;
    const list = history.get(key) ?? [];
    list.push({ end: p.end_date, kind: kind(p), value: v.value });
    history.set(key, list);
  }
  for (const list of history.values()) list.sort((a, b) => a.end.localeCompare(b.end));

  // Dashboard history: the quarters that have an ESG score
  const scoreRows = raw.v_esg_scores.filter((s) => s.period_id && periods.has(s.period_id));
  const scorePeriods = scoreRows.map((s) => periods.get(s.period_id ?? "")).filter((p) => p !== undefined).sort((a, b) => a.start_date.localeCompare(b.start_date));
  const QUARTERS = scorePeriods.map((p) => p.label.replace(/^(Q\d) 20(\d\d)$/, "$2 $1"));
  const bankValue = new Map<string, number>();
  for (const t of raw.data_tasks) {
    if (t.branch_id || !isDone(t.status)) continue;
    const v = valueOf.get(t.id);
    if (v && v.value !== null) bankValue.set(`${code(t.kpi_id)}|${t.period_id}`, v.value);
  }
  const kpiSeries = (codes: string[]) => scorePeriods.map((p) => codes.reduce((s, c) => s + (bankValue.get(`${c}|${p.id}`) ?? 0), 0));
  const scoreSeries = (pick: (s: V["v_esg_scores"]["Row"]) => number | null) =>
    scorePeriods.map((p) => { const row = scoreRows.find((s) => s.period_id === p.id); return row ? pick(row) ?? 0 : 0; });
  const emissions = (scope: string) =>
    scorePeriods.map((p) => Math.round(raw.v_emissions.filter((e) => e.period_id === p.id && e.scope === scope).reduce((s, e) => s + (e.tco2e ?? 0), 0) * 10) / 10);
  const SERIES: Record<string, number[]> = {
    overall: scoreSeries((s) => s.overall_score), E: scoreSeries((s) => s.environmental_score),
    S: scoreSeries((s) => s.social_score), G: scoreSeries((s) => s.governance_score),
    scope1: emissions("scope1"), scope2: emissions("scope2"),
  };
  for (const [key, codes] of Object.entries(SERIES_KPI)) SERIES[key] = kpiSeries(codes);
  SERIES["male"] = (SERIES["female"] ?? []).map((f) => 100 - f);

  // KPI library
  const mapRows = raw.kpi_framework_map.map((m) => ({ ...m, fw: frameworks.get(m.framework_id)?.code ?? "" }));
  const fwCode = (c: string) => (c === "CBSL_05_2022" ? "CBSL" : c.replace(/_/g, " "));
  const KPIS: Kpi[] = kpiRows.map((k) => {
    const maps = mapRows.filter((m) => m.kpi_id === k.id && m.fw !== "SDG");
    const vals = scorePeriods.map((p) => bankValue.get(`${k.code}|${p.id}`)).filter((v) => v !== undefined);
    return {
      code: k.code, name: k.name, pillar: k.pillar, unit: k.unit, frequency: k.frequency,
      refs: maps.length ? maps.map((m) => m.reference) : ["Voluntary"],
      frameworks: [...new Set(maps.map((m) => fwCode(m.fw)))],
      where: k.guidance_where ?? "the source record for this figure", why: k.guidance_why, example: k.guidance_example,
      ownerRole: ROLE_LABEL[k.owner_role as Role] ?? "Data Owner",
      min: k.min_value ?? 0, max: k.max_value ?? Number.MAX_SAFE_INTEGER,
      latest: vals.at(-1) ?? 0, prev: vals.at(-2) ?? vals.at(-1) ?? 0,
      threshold: k.variance_threshold_pct, calc: k.formula ?? "Input", higherIsBetter: k.higher_is_better,
    };
  });
  const SDG_KPIS: Record<number, string[]> = {};
  for (const m of mapRows.filter((x) => x.fw === "SDG")) {
    const n = Number(m.reference.replace(/\D/g, ""));
    (SDG_KPIS[n] ??= []).push(code(m.kpi_id));
  }
  for (const list of Object.values(SDG_KPIS)) list.sort();

  // Branches: share of the bank total and completion in the current cycle
  const shareKpi = kpiRows.find((k) => k.code === BRANCH_SHARE_KPI)?.id;
  const shareByPeriod = new Map<string, Map<string, number>>();
  for (const t of raw.data_tasks) {
    const v = valueOf.get(t.id);
    if (t.kpi_id !== shareKpi || !t.branch_id || !v || v.value === null || !isDone(t.status)) continue;
    const m = shareByPeriod.get(t.period_id) ?? new Map<string, number>();
    m.set(t.branch_id, v.value);
    shareByPeriod.set(t.period_id, m);
  }
  const fullest = [...shareByPeriod.entries()].sort((a, b) => b[1].size - a[1].size || (periods.get(b[0])?.end_date ?? "").localeCompare(periods.get(a[0])?.end_date ?? ""))[0]?.[1];
  const shareTotal = fullest ? [...fullest.values()].reduce((s, v) => s + v, 0) : 0;
  const BRANCHES: Branch[] = branchRows.map((b) => ({
    code: b.code, name: b.name, region: regions.get(b.region_id)?.name ?? "",
    weight: fullest && shareTotal > 0 ? (fullest.get(b.id) ?? 0) / shareTotal : 1 / Math.max(branchRows.length, 1),
    completion: raw.v_data_completion.find((c) => c.period_id === current.id && c.branch_id === b.id)?.pct_complete ?? 0,
  }));

  // People
  const USERS: User[] = live(raw.profiles).map((p) => ({
    id: p.id, name: p.full_name, title: p.job_title ?? "", dept: (p.department_id ? departments.get(p.department_id)?.name : null) ?? "", branch: bcode(p.branch_id), email: p.email,
  }));
  const firstWith = (role: string) => USERS.find((u) => raw.user_roles.some((r) => r.user_id === u.id && r.role === role))?.id ?? "";
  const DATA_ENTRY_USERS = USERS.filter((u) => raw.user_roles.some((r) => r.user_id === u.id && r.role === "data_entry"))
    .sort((a, b) => a.dept.localeCompare(b.dept)).map((u) => u.id);
  const withRole = (role: string) => USERS.filter((u) => raw.user_roles.some((r) => r.user_id === u.id && r.role === role)).map((u) => u.id);
  const ROLE_USER = Object.fromEntries((Object.keys(ROLE_LABEL) as Role[]).map((r) => [r, firstWith(r)])) as Record<Role, string>;

  // Segments and progress
  const progress = raw.v_reporting_progress.filter((p) => p.period_id === current.id);
  const SEGMENTS: Segment[] = live(raw.segments).map((s) => {
    const p = progress.find((x) => x.segment_id === s.id);
    return {
      id: s.id, name: s.name, pillar: s.pillar, dept: (s.department_id ? departments.get(s.department_id)?.name : null) ?? "",
      owner: s.owner_id ?? "", deputy: s.deputy_id ?? "",
      kpis: raw.segment_kpis.filter((x) => x.segment_id === s.id).map((x) => code(x.kpi_id)).filter(Boolean).sort(),
      pct: p?.pct_complete ?? 0, late: p?.tasks_late ?? 0, description: s.description ?? "",
    };
  });
  const overall = progress.find((p) => p.segment_id === null);
  const total = overall?.tasks_total ?? 0;
  const cycleTasks = raw.data_tasks.filter((t) => cycleOf(t) === current.id);
  const signoff = raw.calendar_events.find((e) => e.period_id === current.id && e.type === "segment_signoff" && e.status === "active")?.start_date ?? current.due_date ?? current.end_date;
  const start = parseISO(current.end_date);
  const length = Math.max(differenceInCalendarDays(parseISO(signoff), start), 1);
  const dayList = new Set<string>();
  for (let d = 4; d < length; d += 3) dayList.add(format(addDays(start, d), "yyyy-MM-dd"));
  dayList.add(signoff);
  if (today > current.end_date && today < signoff) dayList.add(today);
  const approvedOn = cycleTasks.filter((t) => isDone(t.status)).map((t) => { const at = valueOf.get(t.id)?.approved_at; return at ? local(at).slice(0, 10) : current.end_date; });
  const burnUp = [...dayList].sort().map((d) => ({
    day: format(parseISO(d), "dd MMM"),
    plan: Math.round((total * differenceInCalendarDays(parseISO(d), start)) / length),
    ...(d <= today ? { actual: approvedOn.filter((a) => a <= d).length } : {}),
  }));
  const wrongWay: { name: string; detail: string }[] = [];
  for (const [key, title] of [["E", "Environmental rating"], ["S", "Social rating"], ["G", "Governance rating"]] as const) {
    const s = SERIES[key] ?? [];
    const a = s.at(-1), b = s.at(-2);
    if (a !== undefined && b !== undefined && a < b) wrongWay.push({ name: title, detail: `${num(a)}%, down from ${num(b)}% last quarter` });
  }
  for (const k of KPIS) {
    if (k.higherIsBetter === null || k.latest === k.prev) continue;
    if ((k.latest < k.prev) === k.higherIsBetter) wrongWay.push({ name: k.name, detail: `${num(k.latest)} ${k.unit}, ${k.latest < k.prev ? "down" : "up"} from ${num(k.prev)} last quarter` });
  }
  const targets = live(raw.targets);

  // Calendar
  const reportIdOf = (id: string | null): ReportId | null => {
    const type = id ? reportRows.get(id)?.type : null;
    return REPORT_DEFS.find((d) => d.type === type)?.id ?? null;
  };
  const EVENTS: CalEvent[] = live(raw.calendar_events).map((e) => ({
    id: e.id, title: e.title, type: e.type as EventType, date: e.start_date, cycle: label(e.period_id) || "Custom", report: reportIdOf(e.report_id),
  }));
  const CAL_TEMPLATES: CalTemplate[] = live(raw.calendar_templates).map((t) => ({
    id: t.recurrence, name: t.name, basis: t.recurrence === "annual" ? "days after year end" : "days after quarter end",
    milestones: (Array.isArray(t.milestones) ? t.milestones : []).map((m) => {
      const o = (m ?? {}) as Record<string, unknown>;
      return { offset: Number(o["offset_days_from_period_end"] ?? 0), label: String(o["label"] ?? ""), type: String(o["type"] ?? "custom") as EventType };
    }),
  }));
  const PERIODS: Period[] = sortedPeriods
    .filter((p) => p.due_date && kind(p) !== "month" && differenceInCalendarDays(parseISO(today), parseISO(p.end_date)) < 400)
    .sort((a, b) => Number(b.status === "open") - Number(a.status === "open") || b.end_date.localeCompare(a.end_date))
    .map((p) => ({ label: p.label, start: p.start_date, end: p.end_date, due: p.due_date ?? p.end_date, status: sentence(p.status) }));

  // Data tasks in open periods
  const DATA_TASKS: DataTask[] = raw.data_tasks
    .filter((t) => periods.get(t.period_id)?.status === "open")
    .sort((a, b) => byRef(a.ref, b.ref))
    .map((t) => {
      const v = valueOf.get(t.id);
      const p = periods.get(t.period_id);
      const earlier = (history.get(`${t.kpi_id}|${t.branch_id ?? ""}`) ?? []).filter((h) => p && h.end < p.end_date && h.kind === kind(p)).at(-1);
      return {
        id: t.ref, uid: t.id, valueId: v?.id ?? null, version: v?.version ?? 0,
        kpi: code(t.kpi_id), branch: bcode(t.branch_id), dept: (t.department_id ? departments.get(t.department_id)?.name : null) ?? "",
        period: p?.label ?? "", segment: t.segment_id, owner: t.owner_id ?? "", checker: t.checker_id ?? "", due: t.due_date,
        status: t.status, value: v?.value ?? null, prev: earlier?.value ?? 0, hasPrev: earlier !== undefined,
        source: v?.source ?? null, confidence: v?.ai_confidence ?? null,
        evidence: v?.evidence_file_id ? evidence.get(v.evidence_file_id)?.file_name ?? null : null,
        enteredBy: v ? name(v.entered_by) ?? (v.source === "api" ? "API sync" : null) : null,
        approvedBy: v ? name(v.approved_by) : null, branchApprovedBy: v ? name(v.branch_approved_by) : null, rejection: v?.rejection_reason ?? null, evidenceRequested: t.evidence_requested,
      };
    });
  const taskOf = index(raw.data_tasks);

  const WORK_TASKS: WorkTask[] = [...raw.work_tasks].sort((a, b) => byRef(a.ref, b.ref)).map((w) => ({
    id: w.ref, uid: w.id, title: w.title, description: w.description, segment: w.segment_id, owner: w.owner_id ?? "", reviewer: w.reviewer_id ?? "",
    due: w.due_date, priority: w.priority, status: w.status,
    checklist: (Array.isArray(w.checklist) ? w.checklist : []).map((c) => { const o = (c ?? {}) as Record<string, unknown>; return { text: String(o["text"] ?? ""), done: Boolean(o["done"]) }; }),
    comments: raw.task_comments.filter((c) => c.task_kind === "work" && c.task_id === w.id).map((c) => ({ author: c.author_id ?? "", body: c.body, at: local(c.created_at).slice(0, 10) })),
    attachments: (Array.isArray(w.attachments) ? w.attachments : []).map(String), delegatedTo: w.delegated_to,
  }));

  const ALERTS: Alert[] = [...raw.alerts].sort((a, b) => b.created_at.localeCompare(a.created_at)).map((a) => ({
    id: a.id, type: a.type, message: a.message, at: local(a.created_at).slice(0, 10), read: a.read_at !== null, channel: a.channel,
    link: (a.link ?? "/modules/tasks") as AlertLink,
    task: a.task_id && taskOf.get(a.task_id) ? { kind: "data" as const, id: taskOf.get(a.task_id)?.ref ?? "" } : null, note: null, from: null,
  }));
  const workOf = index(raw.work_tasks);
  const REMINDERS: Reminder[] = [...raw.task_reminders].sort((a, b) => a.remind_on.localeCompare(b.remind_on)).flatMap((r) => {
    const ref = r.task_kind === "work" ? workOf.get(r.task_id)?.ref : taskOf.get(r.task_id)?.ref;
    return ref ? [{
      id: r.id, task: { kind: r.task_kind, id: ref }, taskUid: r.task_id, on: r.remind_on, to: r.recipient_id ?? "", by: r.created_by ?? "",
      note: r.note, status: r.status === "cancelled" ? "cancelled" as const : "scheduled" as const, read: r.read_at !== null,
    }] : [];
  });

  // Carbon
  const FACTORS: Factor[] = live(raw.emission_factors).map((f) => ({
    key: f.id, activity: f.activity, unit: f.unit, factor: f.factor_kgco2e_per_unit, scope: SCOPE_NUM[f.scope] ?? 3, source: f.source ?? "", year: f.year ? String(f.year) : "Indicative",
  }));
  const activityPeriod = [...new Set(raw.activity_data.map((a) => a.period_id))].map((id) => periods.get(id)).filter((p) => p !== undefined).sort((a, b) => b.end_date.localeCompare(a.end_date))[0];
  const ACTIVITY: Activity[] = raw.activity_data
    .filter((a) => a.period_id === activityPeriod?.id && !a.branch_id)
    .map((a) => ({ scope: SCOPE_NUM[a.scope] ?? 3, activity: a.activity, quantity: a.quantity, unit: a.unit, factor: a.emission_factor_id }))
    .sort((a, b) => a.scope - b.scope);

  // Green finance
  const latestTag = new Map<string, T["loan_tags"]["Row"]>();
  for (const t of raw.loan_tags) {
    const cur = latestTag.get(t.loan_id);
    if (!cur || t.tagged_at > cur.tagged_at || (t.tagged_at === cur.tagged_at && t.created_at > cur.created_at)) latestTag.set(t.loan_id, t);
  }
  const quarter = sortedPeriods.filter((p) => kind(p) === "quarter" && p.status === "open")[0] ?? current;
  const LOANS: Loan[] = live(raw.loans).sort((a, b) => a.loan_ref.localeCompare(b.loan_ref)).map((l) => {
    const tag = latestTag.get(l.id);
    return {
      uid: l.id, ref: l.loan_ref, borrower: l.borrower_name, sector: l.sector ?? "", purpose: l.purpose ?? "",
      amount: l.amount_lkr / 1_000_000, outstanding: l.outstanding_lkr / 1_000_000,
      category: tag?.category_id ? categories.get(tag.category_id)?.name ?? null : null, status: tag?.status ?? "needs_evidence",
      taggedBy: tag ? name(tag.tagged_by) : null, branch: bcode(l.branch_id) ?? "",
      grantedThisQuarter: l.disbursed_on !== null && l.disbursed_on >= quarter.start_date && l.disbursed_on <= quarter.end_date,
    };
  });
  const loanOf = index(raw.loans);
  const Q_STATUS: Record<string, BorrowerQ["status"]> = { responded: "Responded", sent: "Sent", reminder_sent: "Reminder sent" };
  const BORROWER_Q: BorrowerQ[] = [...raw.borrower_questionnaires].sort((a, b) => (a.sent_at ?? "").localeCompare(b.sent_at ?? "")).map((q) => ({
    loan: loanOf.get(q.loan_id)?.loan_ref ?? "", sent: q.sent_at ?? "", responded: q.responded_at, status: Q_STATUS[q.status] ?? "Sent",
    summary: String(((q.responses ?? {}) as Record<string, unknown>)["summary"] ?? ""),
  }));

  // Reports: the newest period sets the status shown
  const REPORTS: Report[] = REPORT_DEFS.map((d) => {
    const rows = raw.reports.filter((r) => r.type === d.type).sort((a, b) => (periods.get(b.period_id)?.end_date ?? "").localeCompare(periods.get(a.period_id)?.end_date ?? "") || span(periods.get(a.period_id) ?? current) - span(periods.get(b.period_id) ?? current));
    return { ...d, uid: rows[0]?.id ?? null, status: REPORT_STATUS[rows[0]?.status ?? "draft"] ?? "Draft", periods: rows.map((r) => label(r.period_id)) };
  });

  // Connectors
  const C_STATUS: Record<string, string> = { connected: "Connected", error: "Error", not_configured: "Not configured" };
  const stamp = (iso: string) => { const l = local(iso); return `${format(parseISO(l.slice(0, 10)), "dd MMM yyyy")}, ${l.slice(11)}`; };
  const CONNECTORS: Connector[] = raw.connectors.map((c) => {
    const logs = raw.sync_logs.filter((l) => l.connector_id === c.id).sort((a, b) => b.started_at.localeCompare(a.started_at));
    return {
      id: c.id, name: c.name, status: C_STATUS[c.status] ?? sentence(c.status), method: c.method === "rest_api" ? "REST API" : "Scheduled file",
      schedule: cronLabel(c.schedule_cron), lastSync: c.last_sync_at ? stamp(c.last_sync_at) : "Never", records: logs[0]?.records_received ?? 0,
      logs: logs.map((l) => ({ at: stamp(l.started_at), received: l.records_received, accepted: l.records_accepted, rejected: l.records_rejected, status: l.status === "success" ? "Success" : "Failed", note: l.error ?? "" })),
      mappings: raw.connector_mappings.filter((m) => m.connector_id === c.id).map((m) => ({ source: m.source_field, kpi: code(m.kpi_id), transform: m.transform ?? "", unit: m.unit ?? "" })),
    };
  });

  // Audit trail
  const asAction = (a: string): AuditAction => (AUDIT_ACTIONS.includes(a as AuditAction) ? (a as AuditAction) : a === "published" ? "approved" : "edited");
  const AUDIT: AuditEntry[] = raw.audit_log.map((a) => {
    const after = (a.after ?? {}) as Record<string, unknown>;
    const before = (a.before ?? {}) as Record<string, unknown>;
    const base = { id: a.id, at: local(a.at), actor: name(a.actor_id) ?? (a.action === "synced" || after["source"] === "api" ? "API sync" : "System") };
    if (!TABLE_ENTITIES.includes(a.entity)) {
      return { ...base, action: asAction(a.action), kpi: typeof after["kpi"] === "string" ? after["kpi"] : null, entity: a.entity, detail: String(after["detail"] ?? "") };
    }
    if (a.entity === "data_tasks") {
      const t = taskOf.get(String(after["id"]));
      const changed = before["status"] !== after["status"];
      const detail = a.action === "created" ? "Task created"
        : changed ? `Status changed from ${sentence(String(before["status"]))} to ${sentence(String(after["status"]))}`
        : before["owner_id"] !== after["owner_id"] ? `Reassigned to ${name(String(after["owner_id"])) ?? "someone else"}`
        : before["due_date"] !== after["due_date"] ? `Due date changed to ${String(after["due_date"])}`
        : after["evidence_requested"] === true && before["evidence_requested"] !== true ? "More evidence requested" : "Task updated";
      return { ...base, action: asAction(a.action), kpi: t ? code(t.kpi_id) : null, entity: `Task ${t?.ref ?? ""}`.trim(), detail };
    }
    if (a.entity === "data_values") {
      const t = taskOf.get(String(after["task_id"]));
      const amount = `${num(Number(after["value"] ?? 0))} ${String(after["unit"] ?? "")}`.trim();
      const source = String(after["source"] ?? "manual");
      const action: AuditAction = a.action === "created" ? (source === "ai_extraction" ? "extracted" : source === "api" ? "synced" : "submitted") : asAction(a.action);
      const detail = a.action === "created" ? `${amount} entered by ${(SOURCE_LABEL as Record<string, string>)[source] ?? source}`
        : a.action === "approved" ? `${amount} approved` : a.action === "rejected" ? String(after["rejection_reason"] ?? "Value rejected") : "Value updated";
      return { ...base, action, kpi: t ? code(t.kpi_id) : null, entity: `Value for task ${t?.ref ?? ""}`.trim(), detail };
    }
    if (a.entity === "loan_tags") {
      const cat = typeof after["category_id"] === "string" ? categories.get(after["category_id"])?.name : null;
      const status = (TAG_LABEL as Record<string, string>)[String(after["status"])] ?? String(after["status"]);
      return { ...base, action: "edited" as AuditAction, kpi: "E08", entity: `Loan ${loanOf.get(String(after["loan_id"]))?.loan_ref ?? ""}`.trim(), detail: cat ? `Tagged to ${cat}, ${status.toLowerCase()}` : `Tag set to ${status.toLowerCase()}` };
    }
    const def = REPORT_DEFS.find((d) => d.type === after["type"]);
    return { ...base, action: "edited" as AuditAction, kpi: null, entity: `${def?.title ?? "Report"}, ${label(String(after["period_id"]))}`, detail: `Status set to ${REPORT_STATUS[String(after["status"])] ?? String(after["status"])}` };
  });

  const scorePeriod = scorePeriods.at(-1);
  const bars = (p: Pillar): KpiBar[] => raw.esg_scores.filter((s) => s.label && s.pillar === p && s.period_id === scorePeriod?.id).map((s) => ({ label: s.label ?? "", value: s.score, tip: s.note ?? "" }));
  const [fm, fd] = org.fiscal_year_start.split("-").map(Number);
  const month = format(new Date(2000, (fm ?? 1) - 1, 1), "MMMM");
  const keyed = <R,>(rows: R[], k: (r: R) => string, v: (r: R) => string) => Object.fromEntries(rows.map((r) => [k(r), v(r)]));

  return {
    orgId: org.id, DEMO_TODAY: today, demoDate: org.demo_today, CURRENT_PERIOD: current.label, currentPeriodId: current.id,
    CBSL_DEADLINE: current.due_date ?? current.end_date,
    BANK: {
      name: org.name, short: org.name.replace(/\(.*?\)/g, "").split(/\s+/).filter(Boolean).slice(0, 3).map((w) => w.charAt(0).toUpperCase()).join(""),
      currency: org.reporting_currency, fiscalYearStart: `${fd ?? 1} ${month}`, timezone: tz,
    },
    QUARTERS, ROLE_USER, DATA_ENTRY_USERS, BRANCH_ENTRY_USERS: withRole("branch_entry"), BRANCH_HEADS: withRole("branch_head"), REGIONS: live(raw.regions).map((r) => r.name), BRANCHES, DEPARTMENTS: live(raw.departments).map((d) => d.name), USERS,
    FRAMEWORKS: raw.frameworks.map((f) => ({ code: fwCode(f.code), name: f.name, detail: f.description ?? "" })),
    KPIS, SERIES, PILLAR_BARS: { E: bars("E"), S: bars("S"), G: bars("G") }, SEGMENTS,
    PROGRESS: {
      total, approved: overall?.tasks_approved ?? 0, open: overall?.tasks_open ?? 0, late: overall?.tasks_late ?? 0, pct: overall?.pct_complete ?? 0,
      scoreChange: (SERIES["overall"]?.at(-1) ?? 0) - (SERIES["overall"]?.at(-2) ?? 0),
      targetsOnTrack: targets.filter((t) => t.on_track).length, targetsTotal: targets.length, burnUp, wrongWay: wrongWay.slice(0, 4),
    },
    EVENTS, CAL_TEMPLATES, PERIODS, DATA_TASKS, WORK_TASKS, ALERTS, REMINDERS,
    ESCALATION: [...raw.escalation_rules].sort((a, b) => a.level - b.level).map((e) => ({ level: e.level, days: e.days_after_due, who: e.recipient_role, how: e.channel })),
    FACTORS, ACTIVITY,
    TAXONOMY: raw.taxonomy_categories.map((c) => ({ name: c.name, evidence: c.evidence_required })),
    LOANS, EXCLUSION_LIST: live(raw.es_exclusions).map((e) => e.name), BORROWER_Q,
    TOPICS: live(raw.materiality_topics).map((t) => ({ id: t.id, name: t.name, impact: t.impact_score, financial: t.financial_score, material: t.is_material })),
    SURVEY_GROUPS: live(raw.stakeholder_groups).map((g) => ({ group: g.name, responses: g.responses })),
    TARGETS: targets.map((t) => ({
      id: t.id, kpi: code(t.kpi_id), statement: t.statement ?? "", baselineYear: t.baseline_year, baseline: t.baseline_value, targetYear: t.target_year,
      target: t.target_value, current: t.current_value ?? t.baseline_value, unit: t.unit ?? "", sdgs: t.sdg_numbers, onTrack: t.on_track === true,
    })),
    SDG_KPIS, REPORTS, CONNECTORS, AUDIT,
    threshold: org.ai_confidence_threshold,
    signoffs: raw.segment_signoffs.filter((s) => s.period_id === current.id).map((s) => s.segment_id),
    ids: {
      kpis: keyed(kpiRows, (k) => k.code, (k) => k.id), branches: keyed(branchRows, (b) => b.code, (b) => b.id),
      departments: keyed(raw.departments, (d) => d.name, (d) => d.id), periods: keyed(raw.reporting_periods, (p) => p.label, (p) => p.id),
      categories: keyed(raw.taxonomy_categories, (c) => c.name, (c) => c.id), loans: keyed(raw.loans, (l) => l.loan_ref, (l) => l.id),
      reports: Object.fromEntries(REPORTS.map((r) => [r.id, r.uid])) as Record<ReportId, string | null>,
    },
  };
}
