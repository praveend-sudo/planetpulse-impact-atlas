// Saves changes to the database. Called only from the store, so every screen saves the same way.
import { supabase } from "@/integrations/supabase/client";
import type { Database, TablesUpdate } from "@/integrations/supabase/types";

import type { Alert, AuditAction, CalEvent, DataTask, Loan, Reminder, ReportId, ReportStatus, Segment, Target, WorkTask } from "./reference";
import type { Snapshot } from "./snapshot";

export type SaveContext = {
  orgId: string;
  me: string | null;
  periodId: string;
  ids: Snapshot["ids"];
  /** Current time, on the organisation's demo date when one is set. */
  now: () => string;
};

type Result = { error: { message: string } | null };
const check = async (q: PromiseLike<Result>) => {
  const { error } = await q;
  if (error) throw new Error(error.message);
};
const orNull = (id: string | null | undefined) => (id ? id : null);

export async function saveTask(c: SaveContext, t: DataTask, patch: Partial<DataTask>, unit: string) {
  if (patch.value !== undefined && patch.value !== null) {
    const fileName = patch.evidence ?? t.evidence;
    let evidenceId: string | null = null;
    if (fileName) {
      evidenceId = crypto.randomUUID();
      await check(supabase.from("evidence_files").insert({
        id: evidenceId, org_id: c.orgId, storage_path: `${c.orgId}/${t.uid}/${fileName}`, file_name: fileName, uploaded_by: c.me, uploaded_at: c.now(),
      }));
    }
    await check(supabase.from("data_values").insert({
      task_id: t.uid, value: patch.value, unit, source: patch.source ?? "manual", ai_confidence: patch.confidence ?? null,
      evidence_file_id: evidenceId, entered_by: c.me, entered_at: c.now(), version: t.version + 1, updated_by: c.me,
    }));
  } else if (t.valueId) {
    const v: TablesUpdate<"data_values"> = {};
    if (patch.status === "approved" || patch.status === "published") { v.approved_by = c.me; v.approved_at = c.now(); }
    if (patch.branchApprovedBy) { v.branch_approved_by = c.me; v.branch_approved_at = c.now(); }
    if (patch.rejection) v.rejection_reason = patch.rejection;
    if (Object.keys(v).length) await check(supabase.from("data_values").update({ ...v, updated_by: c.me }).eq("id", t.valueId));
  }
  const u: TablesUpdate<"data_tasks"> = {};
  if (patch.status) u.status = patch.status;
  if (patch.due) u.due_date = patch.due;
  if (patch.owner !== undefined) u.owner_id = orNull(patch.owner);
  if (patch.checker !== undefined) u.checker_id = orNull(patch.checker);
  if (patch.evidenceRequested !== undefined) u.evidence_requested = patch.evidenceRequested;
  if (Object.keys(u).length) await check(supabase.from("data_tasks").update({ ...u, updated_by: c.me }).eq("id", t.uid));
}

export async function saveWorkTask(c: SaveContext, w: WorkTask, patch: Partial<WorkTask>) {
  const u: TablesUpdate<"work_tasks"> = {};
  if (patch.title !== undefined) u.title = patch.title;
  if (patch.description !== undefined) u.description = patch.description;
  if (patch.status) u.status = patch.status;
  if (patch.priority) u.priority = patch.priority;
  if (patch.due) u.due_date = patch.due;
  if (patch.owner !== undefined) u.owner_id = orNull(patch.owner);
  if (patch.reviewer !== undefined) u.reviewer_id = orNull(patch.reviewer);
  if (patch.segment !== undefined) u.segment_id = orNull(patch.segment);
  if (patch.delegatedTo !== undefined) u.delegated_to = orNull(patch.delegatedTo);
  if (patch.checklist) u.checklist = patch.checklist;
  if (patch.attachments) u.attachments = patch.attachments;
  if (Object.keys(u).length) await check(supabase.from("work_tasks").update(u).eq("id", w.uid));
  const added = (patch.comments ?? []).slice(w.comments.length);
  if (added.length) {
    await check(supabase.from("task_comments").insert(added.map((x) => ({ task_kind: "work" as const, task_id: w.uid, author_id: orNull(x.author) ?? c.me, body: x.body, created_at: c.now() }))));
  }
}

export const createWorkTask = (c: SaveContext, w: WorkTask) =>
  check(supabase.from("work_tasks").insert({
    id: w.uid, org_id: c.orgId, title: w.title, description: w.description, segment_id: orNull(w.segment), owner_id: orNull(w.owner),
    reviewer_id: orNull(w.reviewer), due_date: w.due, priority: w.priority, status: w.status, checklist: w.checklist, attachments: w.attachments,
  }));

export const markAlertsRead = (c: SaveContext, ids: string[]) =>
  ids.length ? check(supabase.from("alerts").update({ read_at: c.now() }).in("id", ids)) : Promise.resolve();

export const createAlert = (c: SaveContext, a: Alert & { type: Database["public"]["Enums"]["alert_type"] }, taskUid: string | null) =>
  check(supabase.from("alerts").insert({
    id: a.id, org_id: c.orgId, type: a.type, message: a.message, channel: a.channel, link: a.link, task_id: taskUid, recipient_id: c.me, created_at: c.now(),
  }));

export const createReminder = (c: SaveContext, r: Reminder) =>
  check(supabase.from("task_reminders").insert({
    id: r.id, org_id: c.orgId, task_kind: r.task.kind, task_id: r.taskUid, remind_on: r.on, recipient_id: orNull(r.to), note: r.note, created_by: c.me, created_at: c.now(),
  }));

/** Reminders are never deleted: a cancelled one stays on record. */
export const cancelReminder = (id: string) => check(supabase.from("task_reminders").update({ status: "cancelled" }).eq("id", id));

export const markRemindersRead = (c: SaveContext, ids: string[]) =>
  ids.length ? check(supabase.from("task_reminders").update({ read_at: c.now() }).in("id", ids)) : Promise.resolve();

export const tagLoan = (c: SaveContext, l: Loan) =>
  check(supabase.from("loan_tags").insert({
    loan_id: l.uid, category_id: l.category ? c.ids.categories[l.category] ?? null : null, status: l.status, tagged_by: c.me, tagged_at: c.now(),
  }));

export const moveCalendarEvent = (id: string, date: string) => check(supabase.from("calendar_events").update({ start_date: date }).eq("id", id));

export const createEvents = (c: SaveContext, events: CalEvent[]) =>
  check(supabase.from("calendar_events").insert(events.map((e) => ({
    id: e.id, org_id: c.orgId, period_id: c.ids.periods[e.cycle] ?? null, title: e.title, type: e.type, start_date: e.date,
    report_id: e.report ? c.ids.reports[e.report] : null, created_by: c.me,
  }))));

export const signOffSegment = (c: SaveContext, segmentId: string) =>
  check(supabase.from("segment_signoffs").insert({ segment_id: segmentId, period_id: c.periodId, signed_by: c.me, signed_at: c.now() }));

export async function saveSegment(c: SaveContext, s: Segment, patch: Partial<Segment>) {
  const u: TablesUpdate<"segments"> = {};
  if (patch.name !== undefined) u.name = patch.name;
  if (patch.pillar) u.pillar = patch.pillar;
  if (patch.description !== undefined) u.description = patch.description;
  if (patch.owner !== undefined) u.owner_id = orNull(patch.owner);
  if (patch.deputy !== undefined) u.deputy_id = orNull(patch.deputy);
  if (patch.dept !== undefined) u.department_id = c.ids.departments[patch.dept] ?? null;
  if (Object.keys(u).length) await check(supabase.from("segments").update(u).eq("id", s.id));
  if (patch.kpis) {
    const add = patch.kpis.filter((k) => !s.kpis.includes(k)).map((k) => c.ids.kpis[k]).filter((k) => k !== undefined);
    const drop = s.kpis.filter((k) => !patch.kpis?.includes(k)).map((k) => c.ids.kpis[k]).filter((k) => k !== undefined);
    if (add.length) await check(supabase.from("segment_kpis").insert(add.map((kpi_id) => ({ segment_id: s.id, kpi_id }))));
    if (drop.length) await check(supabase.from("segment_kpis").delete().eq("segment_id", s.id).in("kpi_id", drop));
  }
}

export async function createSegment(c: SaveContext, s: Segment) {
  await check(supabase.from("segments").insert({
    id: s.id, org_id: c.orgId, name: s.name, pillar: s.pillar, description: s.description, owner_id: orNull(s.owner), deputy_id: orNull(s.deputy),
    department_id: c.ids.departments[s.dept] ?? null,
  }));
}

const REPORT_STATUS: Record<ReportStatus, Database["public"]["Enums"]["report_status"]> = { Draft: "draft", "In review": "in_review", Final: "final" };
export const saveReportStatus = (c: SaveContext, id: ReportId, status: ReportStatus) => {
  const uid = c.ids.reports[id];
  return uid ? check(supabase.from("reports").update({ status: REPORT_STATUS[status], updated_by: c.me }).eq("id", uid)) : Promise.resolve();
};

export const saveThreshold = (c: SaveContext, threshold: number) =>
  check(supabase.from("organisations").update({ ai_confidence_threshold: threshold }).eq("id", c.orgId));

export const saveMaterial = (id: string, material: boolean) => check(supabase.from("materiality_topics").update({ is_material: material }).eq("id", id));

const targetValues = (c: SaveContext, t: Target) => {
  const kpiId = c.ids.kpis[t.kpi];
  if (!kpiId) throw new Error("The selected KPI could not be found. Refresh and try again.");
  return {
    kpi_id: kpiId, statement: t.statement, unit: t.unit, baseline_year: t.baselineYear, baseline_value: t.baseline,
    target_year: t.targetYear, target_value: t.target, current_value: t.current, on_track: t.onTrack, sdg_numbers: t.sdgs,
  };
};

export const createTarget = (c: SaveContext, t: Target) =>
  check(supabase.from("targets").insert({ id: t.id, org_id: c.orgId, ...targetValues(c, t) }));

export const saveTarget = (c: SaveContext, t: Target) =>
  check(supabase.from("targets").update(targetValues(c, t)).eq("id", t.id));

/** For actions the database does not log by itself (data tasks, values, loan tags and reports are logged by triggers). */
export const writeAudit = (c: SaveContext, action: AuditAction, entity: string, detail: string, kpi: string | null) =>
  check(supabase.from("audit_log").insert({ org_id: c.orgId, actor_id: c.me, entity, action, after: { detail, kpi }, at: c.now() }));
