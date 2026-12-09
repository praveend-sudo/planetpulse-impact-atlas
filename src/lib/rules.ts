// Business rules shared by every capture route (form, Excel, AI extraction, API).
import type { DataTask, Role, Target, TaskStatus, User } from "./reference";

export type Check = { rule: "missing" | "range" | "variance" | "period" | "unit"; message: string };

export function variancePct(value: number, prev: number): number {
  if (prev === 0) return value === 0 ? 0 : 100;
  return ((value - prev) / Math.abs(prev)) * 100;
}

export function validateValue(input: {
  value: number | null;
  min: number;
  max: number;
  prev: number | null;
  thresholdPct: number;
  unit: string;
  expectedUnit: string;
  period: string;
  expectedPeriod: string;
}): Check[] {
  const out: Check[] = [];
  if (input.value === null || Number.isNaN(input.value)) {
    return [{ rule: "missing", message: "A value is needed before you can submit." }];
  }
  if (input.value < input.min || input.value > input.max) {
    out.push({
      rule: "range",
      message: `The value is outside the allowed range (${input.min} to ${input.max} ${input.expectedUnit}).`,
    });
  }
  if (input.prev !== null) {
    const v = variancePct(input.value, input.prev);
    if (Math.abs(v) > input.thresholdPct) {
      out.push({
        rule: "variance",
        message: `The value is ${Math.abs(Math.round(v))}% ${v > 0 ? "above" : "below"} last period (limit is ${input.thresholdPct}%).`,
      });
    }
  }
  if (input.period !== input.expectedPeriod) {
    out.push({ rule: "period", message: `This looks like ${input.period}, but the task is for ${input.expectedPeriod}.` });
  }
  if (input.unit !== input.expectedUnit) {
    out.push({ rule: "unit", message: `The unit is ${input.unit}, but this KPI is reported in ${input.expectedUnit}.` });
  }
  return out;
}

/** tCO2e = activity quantity x emission factor (kgCO2e per unit) / 1000 */
export const tco2e = (quantity: number, factorKgPerUnit: number) => (quantity * factorKgPerUnit) / 1000;

/** AI fields at or above the bank's threshold are Clear; the rest need a person. */
export const fieldStatus = (confidence: number, threshold: number): "clear" | "review" =>
  confidence >= threshold ? "clear" : "review";

export const canSubmitExtraction = (
  fields: { confidence: number; confirmed: boolean }[],
  threshold: number,
) => fields.every((f) => fieldStatus(f.confidence, threshold) === "clear" || f.confirmed);

/** Escalation ladder: +0 days data owner, +2 days team lead, +5 days ESG Head. -1 means not overdue. */
export function escalationLevel(daysOverdue: number): -1 | 0 | 1 | 2 {
  if (daysOverdue < 0) return -1;
  if (daysOverdue >= 5) return 2;
  if (daysOverdue >= 2) return 1;
  return 0;
}

const DONE: TaskStatus[] = ["approved", "published"];
export const isApproved = (s: TaskStatus) => DONE.includes(s);
export const isOpen = (s: TaskStatus) => s === "received" || s === "in_progress" || s === "rejected";
export const awaitsApproval = (s: TaskStatus) => s === "submitted" || s === "checked";

export function reportCompleteness(statuses: TaskStatus[]): number {
  if (statuses.length === 0) return 0;
  return Math.round((statuses.filter(isApproved).length / statuses.length) * 100);
}
/** A report can only be marked Final when every value that feeds it is approved. */
export const canFinalise = (statuses: TaskStatus[]) => statuses.length > 0 && statuses.every(isApproved);

export type Tone = "red" | "amber" | "green";
export const ratingTone = (pct: number): Tone => (pct < 40 ? "red" : pct < 60 ? "amber" : "green");
export const ragOfProgress = (pct: number): Tone => (pct >= 80 ? "green" : pct >= 60 ? "amber" : "red");

/** E&S risk category from the questionnaire: each "yes" adds risk. An exclusion-list hit is always A. */
export function riskCategory(yesCount: number, exclusionHit: boolean): "A" | "B" | "C" {
  if (exclusionHit || yesCount >= 5) return "A";
  if (yesCount >= 2) return "B";
  return "C";
}

/** A reminder shows as a notification from its date onwards, unless it was cancelled. */
export const reminderDue = (r: { on: string; status: "scheduled" | "cancelled" }, today: string) => r.status === "scheduled" && r.on <= today;
/** Reminders can be set for today or a later day, never the past. */
export const canRemindOn = (on: string, today: string) => /^\d{4}-\d{2}-\d{2}$/.test(on) && on >= today;

export type TaskHealth = "done" | "late" | "due_soon" | "on_track";
/** Monitoring state of a task: late once the due date has passed, due soon within 7 days. */
export function taskHealth(daysUntilDue: number, done: boolean): TaskHealth {
  if (done) return "done";
  if (daysUntilDue < 0) return "late";
  return daysUntilDue <= 7 ? "due_soon" : "on_track";
}

/** A data entry user works only on the data requests of their own department. */
export const inEntryScope = (task: { dept: string }, user: { dept: string }) => user.dept !== "" && task.dept === user.dept;

/** The only pages a data entry user can open: their dashboard, data entry, notifications and profile. */
export const DATA_ENTRY_PAGES = ["/", "/modules/data-collection", "/modules/extraction", "/notifications", "/profile"] as const;
/** Roles that only see their own department's or branch's items and a short menu. */
export const isLimited = (role: Role) => role === "data_entry" || role === "branch_entry" || role === "branch_head";
export const isBranchRole = (role: Role) => role === "branch_entry" || role === "branch_head";
/** A branch user works only on the data requests of their own branch. */
export const inBranchScope = (task: { branch: string | null }, user: { branch: string | null }) => user.branch !== null && task.branch === user.branch;
type Sent = Pick<DataTask, "branch" | "status" | "branchApprovedBy">;
/** A branch figure is approved in two steps: first the branch head, then the head office checker. */
export const awaitsBranchHead = (t: Sent) => t.branch !== null && awaitsApproval(t.status) && t.branchApprovedBy === null;
/** Head office sees a figure once it needs no branch head (bank-wide data) or the branch head has approved it. */
export const awaitsHeadOffice = (t: Sent) => awaitsApproval(t.status) && !awaitsBranchHead(t);
/** A branch head approves or declines a submitted value of their own branch, never one they entered themselves. */
export const canDecideForBranch = (role: Role, user: Pick<User, "branch" | "name">, task: Sent & Pick<DataTask, "enteredBy">) =>
  role === "branch_head" && inBranchScope(task, user) && awaitsBranchHead(task) && task.enteredBy !== user.name;
/** Existing writable roles can enter data; branch heads review rather than enter. */
export const canEnterData = (role: Role) => !["board_viewer", "auditor", "branch_head"].includes(role);
/** Preserve department and branch scope on every entry path. */
export const canEnterTask = (role: Role, user: Pick<User, "branch"> & Partial<Pick<User, "dept">>, task: Pick<DataTask, "branch" | "status"> & Partial<Pick<DataTask, "dept">>) =>
  canEnterData(role) && (role === "branch_entry" ? inBranchScope(task, user) : role === "data_entry" ? !!user.dept && task.dept === user.dept : true)
  && (isOpen(task.status) || task.status === "extracted" || awaitsApproval(task.status));
/** A pending edit creates a new version and restarts approval, never changes an approved figure. */
export const canEditEntered = (role: Role, user: Pick<User, "branch"> & Partial<Pick<User, "dept">>, task: Pick<DataTask, "branch" | "status"> & Partial<Pick<DataTask, "dept">>) =>
  awaitsApproval(task.status) && canEnterTask(role, user, task);
/** Head office decisions preserve the assigned checker and maker-checker separation. */
export const canDecideAtHeadOffice = (role: Role, user: Pick<User, "id" | "name">, task: Sent & Pick<DataTask, "checker" | "enteredBy">) =>
  ["checker", "esg_head", "segment_owner"].includes(role) && awaitsHeadOffice(task)
  && (role !== "checker" || task.checker === user.id) && task.enteredBy !== user.name;
export const canOpenPage = (role: Role, path: string) =>
  !isLimited(role) || DATA_ENTRY_PAGES.some((p) => path === p || (p !== "/" && path.startsWith(`${p}/`)));

/** Only the ESG Head manages targets; every other role can view them. */
export const canManageTargets = (role: Role) => role === "esg_head";

/** Percentage travelled from the baseline towards the target, in either direction. */
export function targetProgress(t: Pick<Target, "baseline" | "target" | "current">): number {
  if (t.target === t.baseline) return t.current === t.target ? 100 : 0;
  const pct = Math.round(((t.current - t.baseline) / (t.target - t.baseline)) * 100);
  return Math.max(0, Math.min(100, pct));
}

/** On track means the current value has reached the straight-line path from baseline to target. */
export function targetOnTrack(t: Pick<Target, "baselineYear" | "baseline" | "targetYear" | "target" | "current">, today: string): boolean {
  if (t.targetYear <= t.baselineYear) return false;
  if (t.target === t.baseline) return t.current === t.target;
  const year = Number(today.slice(0, 4));
  const fraction = Math.max(0, Math.min(1, (year - t.baselineYear) / (t.targetYear - t.baselineYear)));
  const expected = t.baseline + (t.target - t.baseline) * fraction;
  return t.target > t.baseline ? t.current >= expected : t.current <= expected;
}

export function targetError(t: Pick<Target, "baselineYear" | "baseline" | "targetYear" | "target">): string | null {
  if (![t.baselineYear, t.baseline, t.targetYear, t.target].every(Number.isFinite)) return "Enter a baseline year and value, and a target year and value.";
  if (!Number.isInteger(t.baselineYear) || !Number.isInteger(t.targetYear)) return "Baseline and target years must be whole years.";
  if (t.targetYear <= t.baselineYear) return "The target year must be after the baseline year.";
  return null;
}

/** Documents sent for reading: a photo or a PDF of at most 6 MB. */
export const OCR_MAX_BYTES = 6 * 1024 * 1024;
export const OCR_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];
export function ocrFileError(file: { type: string; size: number }): string | null {
  if (!OCR_TYPES.includes(file.type)) return "Upload a photo (JPG, PNG or WebP) or a PDF.";
  if (file.size > OCR_MAX_BYTES) return "The file is larger than 6 MB. Take a smaller photo or upload a shorter PDF.";
  if (file.size === 0) return "The file is empty.";
  return null;
}
/** The number in a value as read or typed, e.g. "4,820 kWh" gives 4820. Null when there is none. */
export function readNumber(text: string): number | null {
  const m = text.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}
