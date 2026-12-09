import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { snapshotQuery, useData, type Data } from "./data";
import * as db from "./persist";
import { canEnterTask, canManageTargets, inBranchScope, inEntryScope, isBranchRole, isLimited, reminderDue, targetOnTrack } from "./rules";
import {
  READ_ONLY_ROLES,
  type Alert, type AuditAction, type AuditEntry, type CalEvent, type DataTask, type Loan, type ReportId,
  type Reminder, type ReportStatus, type Role, type Segment, type Target, type TargetInput, type TaskRef, type User, type WorkTask,
} from "./reference";
import { localTime } from "./snapshot";

type State = {
  role: Role;
  /** Which department's data entry user is shown while the Data Entry role is chosen. */
  entryUser: string | null;
  /** Which branch is shown while a branch role is chosen (branch code). */
  branch: string | null;
  tasks: DataTask[];
  workTasks: WorkTask[];
  alerts: Alert[];
  reminders: Reminder[];
  loans: Loan[];
  events: CalEvent[];
  segments: Segment[];
  targets: Target[];
  audit: AuditEntry[];
  signoffs: string[];
  reportStatus: Record<ReportId, ReportStatus>;
  threshold: number;
  material: string[];
};

type Ctx = State & {
  me: User;
  readOnly: boolean;
  setRole: (r: Role) => void;
  /** The data entry users, one per department. */
  entryUsers: User[];
  setEntryUser: (id: string) => void;
  setBranch: (code: string) => void;
  patchTask: (id: string, patch: Partial<DataTask>, action: AuditAction, detail: string) => void;
  patchWorkTask: (id: string, patch: Partial<WorkTask>) => void;
  /** Creates a work task, with an optional first reminder. */
  addWorkTask: (t: WorkTask, remind?: NewReminder) => void;
  addReminder: (task: TaskRef, r: NewReminder) => void;
  cancelReminder: (id: string) => void;
  /** Title shown for a task reference, e.g. "Electricity, Kandy". */
  taskTitle: (task: TaskRef) => string;
  readAlert: (id: string) => void;
  readAllAlerts: () => void;
  addAlert: (a: Pick<Alert, "message" | "channel" | "link"> & { type: Exclude<Alert["type"], "reminder">; task?: TaskRef }) => void;
  patchLoan: (ref: string, patch: Partial<Loan>) => void;
  moveEvent: (id: string, date: string) => void;
  addEvents: (e: CalEvent[]) => void;
  signOff: (segmentId: string) => void;
  patchSegment: (id: string, patch: Partial<Segment>) => void;
  addSegment: (seg: Segment) => void;
  addTarget: (t: TargetInput) => void;
  patchTarget: (id: string, patch: Partial<TargetInput>) => void;
  setReportStatus: (id: ReportId, s: ReportStatus) => void;
  setThreshold: (n: number) => void;
  toggleMaterial: (id: string) => void;
  log: (action: AuditAction, entity: string, detail: string, kpi?: string | null) => void;
};

export type NewReminder = { on: string; to: string; note: string };

const AppContext = createContext<Ctx | null>(null);

const fromData = (d: Data, role: Role, entryUser: string | null, branch: string | null): State => ({
  role,
  entryUser,
  branch,
  tasks: d.DATA_TASKS,
  workTasks: d.WORK_TASKS,
  alerts: d.ALERTS,
  reminders: d.REMINDERS,
  loans: d.LOANS,
  events: d.EVENTS,
  segments: d.SEGMENTS,
  targets: d.TARGETS,
  audit: d.AUDIT,
  signoffs: d.signoffs,
  reportStatus: Object.fromEntries(d.REPORTS.map((r) => [r.id, r.status])) as Record<ReportId, ReportStatus>,
  threshold: d.threshold,
  material: d.TOPICS.filter((t) => t.material).map((t) => t.id),
});

/** The current time; when the organisation has a demo date, that date with the current time of day. */
export function nowFor(demoDate: string | null, timezone: string): string {
  const now = new Date();
  if (!demoDate) return now.toISOString();
  const wall = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone, dateStyle: "short", timeStyle: "medium" }).format(now);
  const offset = Date.parse(`${wall.replace(" ", "T")}Z`) - Math.floor(now.getTime() / 1000) * 1000;
  return new Date(Date.parse(`${demoDate}T${wall.slice(11)}Z`) - offset).toISOString();
}

export function AppProvider({ children }: { children: ReactNode }) {
  const data = useData();
  const queryClient = useQueryClient();
  const [s, setS] = useState<State>(() => fromData(data, "esg_head", null, null));
  const branchPeople = s.role === "branch_head" ? data.BRANCH_HEADS : data.BRANCH_ENTRY_USERS;
  const me = data.user(
    s.role === "data_entry" ? s.entryUser ?? data.DATA_ENTRY_USERS[0] ?? null
      : isBranchRole(s.role) ? branchPeople.find((id) => data.user(id).branch === s.branch) ?? branchPeople[0] ?? null
        : data.ROLE_USER[s.role],
  );

  // When fresh data arrives from the database it replaces the working copy; the chosen demo role stays.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setS((p) => fromData(data, p.role, p.entryUser, p.branch));
  }, [data]);

  const pending = useRef(0);
  const save = useCallback((work: () => Promise<void>) => {
    pending.current += 1;
    work()
      .catch((e: unknown) => {
        console.error(e);
        toast.error("That change could not be saved", { description: "The screen has been refreshed with the saved data. Please try again." });
      })
      .finally(() => {
        pending.current -= 1;
        if (pending.current === 0) void queryClient.invalidateQueries({ queryKey: snapshotQuery.queryKey });
      });
  }, [queryClient]);
  const thresholdTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const value = useMemo<Ctx>(() => {
    const actor = me.name;
    const now = () => nowFor(data.demoDate, data.BANK.timezone);
    const c: db.SaveContext = { orgId: data.orgId, me: me.id || null, periodId: data.currentPeriodId, ids: data.ids, now };
    const entry = (action: AuditAction, entity: string, detail: string, kpi: string | null): AuditEntry => ({
      id: crypto.randomUUID(), at: localTime(now(), data.BANK.timezone), actor, action, kpi, entity, detail,
    });
    const logged = (action: AuditAction, entity: string, detail: string, kpi: string | null) => {
      save(() => db.writeAudit(c, action, entity, detail, kpi));
      return entry(action, entity, detail, kpi);
    };
    const taskTitle = (task: TaskRef) => {
      if (task.kind === "work") return s.workTasks.find((w) => w.id === task.id)?.title ?? task.id;
      const t = s.tasks.find((x) => x.id === task.id);
      return t ? `${data.kpi(t.kpi).name}, ${t.branch ? data.branchName(t.branch) : t.dept}` : task.id;
    };
    const uidOf = (task: TaskRef) => (task.kind === "work" ? s.workTasks.find((w) => w.id === task.id)?.uid : s.tasks.find((t) => t.id === task.id)?.uid) ?? null;
    const reminder = (task: TaskRef, taskUid: string, r: NewReminder): Reminder => ({
      id: crypto.randomUUID(), task, taskUid, on: r.on, to: r.to, by: me.id, note: r.note.trim(), status: "scheduled", read: false,
    });
    // Reminders that have reached their date appear with the other alerts.
    const dueReminders: Alert[] = s.reminders.filter((r) => reminderDue(r, data.DEMO_TODAY)).map((r) => ({
      id: r.id, type: "reminder", message: `Reminder for ${data.user(r.to).name}: ${taskTitle(r.task)}`, at: r.on, read: r.read, channel: "In-app",
      link: r.task.kind === "work" ? "/modules/tasks" : "/modules/data-collection", task: r.task, note: r.note || null, from: r.by || null,
    }));
    // A data entry user sees only their department's data requests and what concerns them personally.
    // A branch user sees only the data requests of their own branch.
    const scoped = isLimited(s.role);
    const tasks = !scoped ? s.tasks : s.tasks.filter((t) => (isBranchRole(s.role) ? inBranchScope(t, me) : inEntryScope(t, me)));
    const workTasks = scoped ? s.workTasks.filter((w) => w.owner === me.id || w.delegatedTo === me.id) : s.workTasks;
    const reminders = scoped ? s.reminders.filter((r) => r.to === me.id || r.by === me.id) : s.reminders;
    const concernsMe = (a: Alert) =>
      a.type === "reminder" ? s.reminders.some((r) => r.id === a.id && r.to === me.id)
        : a.task !== null && (a.task.kind === "data" ? tasks : workTasks).some((t) => t.id === a.task?.id);
    const alerts = [...dueReminders, ...s.alerts].filter((a) => !scoped || concernsMe(a)).sort((a, b) => b.at.localeCompare(a.at));
    const isReminder = (id: string) => s.reminders.some((r) => r.id === id);
    return {
      ...s,
      tasks,
      workTasks,
      reminders,
      alerts,
      entryUsers: data.DATA_ENTRY_USERS.map((id) => data.user(id)),
      setEntryUser: (entryUser) => setS((p) => ({ ...p, entryUser })),
      setBranch: (branch) => setS((p) => ({ ...p, branch })),
      taskTitle,
      me,
      readOnly: READ_ONLY_ROLES.includes(s.role),
      setRole: (role) => setS((p) => ({ ...p, role })),
      patchTask: (id, patch, action, detail) => {
        const t = s.tasks.find((x) => x.id === id);
        if (!t) return;
        if (patch.value != null && !canEnterTask(s.role, me, t)) return;
        save(() => db.saveTask(c, t, patch, data.kpi(t.kpi).unit));
        setS((p) => ({
          ...p,
          // A newly entered figure has not been approved by anyone yet.
          tasks: p.tasks.map((x) => (x.id === id ? { ...x, ...(patch.value != null ? { branchApprovedBy: null, approvedBy: null } : {}), ...patch } : x)),
          audit: [entry(action, `Task ${id}`, detail, t.kpi), ...p.audit],
        }));
      },
      patchWorkTask: (id, patch) => {
        const w = s.workTasks.find((x) => x.id === id);
        if (!w) return;
        save(() => db.saveWorkTask(c, w, patch));
        setS((p) => ({ ...p, workTasks: p.workTasks.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      },
      addWorkTask: (t, remind) => {
        const w = { ...t, uid: crypto.randomUUID() };
        const r = remind ? reminder({ kind: "work", id: w.id }, w.uid, remind) : null;
        save(async () => {
          await db.createWorkTask(c, w);
          if (r) await db.createReminder(c, r);
        });
        const a = logged("created", `Work task: ${w.title}`, `Assigned to ${data.user(w.owner).name}, due ${w.due}`, null);
        setS((p) => ({ ...p, workTasks: [w, ...p.workTasks], reminders: r ? [...p.reminders, r] : p.reminders, audit: [a, ...p.audit] }));
      },
      addReminder: (task, input) => {
        const uid = uidOf(task);
        if (!uid) return;
        const r = reminder(task, uid, input);
        save(() => db.createReminder(c, r));
        const a = logged("created", `Reminder: ${taskTitle(task)}`, `${data.user(r.to).name} is reminded on ${r.on}`, null);
        setS((p) => ({ ...p, reminders: [...p.reminders, r], audit: [a, ...p.audit] }));
      },
      cancelReminder: (id) => {
        const r = s.reminders.find((x) => x.id === id);
        if (!r) return;
        save(() => db.cancelReminder(id));
        const a = logged("edited", `Reminder: ${taskTitle(r.task)}`, `Reminder for ${r.on} cancelled`, null);
        setS((p) => ({ ...p, reminders: p.reminders.map((x) => (x.id === id ? { ...x, status: "cancelled" } : x)), audit: [a, ...p.audit] }));
      },
      readAlert: (id) => {
        if (alerts.find((a) => a.id === id)?.read !== false) return;
        save(() => (isReminder(id) ? db.markRemindersRead(c, [id]) : db.markAlertsRead(c, [id])));
        setS((p) => ({
          ...p,
          alerts: p.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)),
          reminders: p.reminders.map((r) => (r.id === id ? { ...r, read: true } : r)),
        }));
      },
      readAllAlerts: () => {
        const ids = alerts.filter((a) => !a.read).map((a) => a.id);
        if (ids.length === 0) return;
        save(async () => {
          await db.markAlertsRead(c, ids.filter((id) => !isReminder(id)));
          await db.markRemindersRead(c, ids.filter(isReminder));
        });
        setS((p) => ({
          ...p,
          alerts: p.alerts.map((a) => ({ ...a, read: true })),
          reminders: p.reminders.map((r) => (ids.includes(r.id) ? { ...r, read: true } : r)),
        }));
      },
      addAlert: ({ task, ...a }) => {
        const alert = { ...a, id: crypto.randomUUID(), read: false, at: data.DEMO_TODAY, task: task ?? null, note: null, from: null };
        save(() => db.createAlert(c, alert, task ? uidOf(task) : null));
        setS((p) => ({ ...p, alerts: [alert, ...p.alerts] }));
      },
      patchLoan: (ref, patch) => {
        const l = s.loans.find((x) => x.ref === ref);
        if (!l) return;
        const next = { ...l, ...patch };
        save(() => db.tagLoan(c, next));
        setS((p) => ({
          ...p,
          loans: p.loans.map((x) => (x.ref === ref ? next : x)),
          audit: [entry("edited", `Loan ${ref}`, "Taxonomy tag updated", "E08"), ...p.audit],
        }));
      },
      moveEvent: (id, date) => {
        const e = s.events.find((x) => x.id === id);
        save(() => db.moveCalendarEvent(id, date));
        const a = logged("edited", `Calendar event: ${e?.title ?? id}`, `Moved to ${date}`, null);
        setS((p) => ({ ...p, events: p.events.map((x) => (x.id === id ? { ...x, date } : x)), audit: [a, ...p.audit] }));
      },
      addEvents: (list) => {
        const events = list.map((e) => ({ ...e, id: crypto.randomUUID() }));
        save(() => db.createEvents(c, events));
        setS((p) => ({ ...p, events: [...p.events, ...events] }));
      },
      signOff: (segmentId) => {
        const seg = s.segments.find((x) => x.id === segmentId);
        save(() => db.signOffSegment(c, segmentId));
        const a = logged("approved", `Segment: ${seg?.name ?? segmentId}`, `Segment signed off for ${data.CURRENT_PERIOD}`, null);
        setS((p) => ({ ...p, signoffs: [...p.signoffs, segmentId], audit: [a, ...p.audit] }));
      },
      patchSegment: (id, patch) => {
        const seg = s.segments.find((x) => x.id === id);
        if (!seg) return;
        save(() => db.saveSegment(c, seg, patch));
        setS((p) => ({ ...p, segments: p.segments.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      },
      addSegment: (seg) => {
        const next = { ...seg, id: crypto.randomUUID() };
        save(() => db.createSegment(c, next));
        const a = logged("created", `Segment: ${next.name}`, `Owner ${data.user(next.owner).name}`, null);
        setS((p) => ({ ...p, segments: [...p.segments, next], audit: [a, ...p.audit] }));
      },
      addTarget: (input) => {
        if (!canManageTargets(s.role)) return;
        const k = data.kpi(input.kpi);
        const next: Target = { ...input, id: crypto.randomUUID(), current: k.latest, unit: k.unit, onTrack: false };
        next.onTrack = targetOnTrack(next, data.DEMO_TODAY);
        save(() => db.createTarget(c, next));
        const a = logged("created", `Target: ${next.kpi}`, `${next.statement}; target ${next.target} ${next.unit} by ${next.targetYear}`, next.kpi);
        setS((p) => ({ ...p, targets: [...p.targets, next].sort((x, y) => x.kpi.localeCompare(y.kpi)), audit: [a, ...p.audit] }));
      },
      patchTarget: (id, patch) => {
        if (!canManageTargets(s.role)) return;
        const existing = s.targets.find((t) => t.id === id);
        if (!existing) return;
        const changedKpi = patch.kpi !== undefined && patch.kpi !== existing.kpi;
        const k = data.kpi(patch.kpi ?? existing.kpi);
        const next: Target = { ...existing, ...patch, ...(changedKpi ? { current: k.latest, unit: k.unit } : {}) };
        next.onTrack = targetOnTrack(next, data.DEMO_TODAY);
        save(() => db.saveTarget(c, next));
        const a = logged("edited", `Target: ${next.kpi}`, `${next.statement}; target ${next.target} ${next.unit} by ${next.targetYear}`, next.kpi);
        setS((p) => ({ ...p, targets: p.targets.map((t) => (t.id === id ? next : t)), audit: [a, ...p.audit] }));
      },
      setReportStatus: (id, status) => {
        save(() => db.saveReportStatus(c, id, status));
        setS((p) => ({
          ...p,
          reportStatus: { ...p.reportStatus, [id]: status },
          audit: [entry("edited", `Report ${id}`, `Status set to ${status}`, null), ...p.audit],
        }));
      },
      setThreshold: (threshold) => {
        if (thresholdTimer.current) clearTimeout(thresholdTimer.current);
        thresholdTimer.current = setTimeout(() => save(() => db.saveThreshold(c, threshold)), 600);
        setS((p) => ({ ...p, threshold }));
      },
      toggleMaterial: (id) => {
        const on = !s.material.includes(id);
        save(() => db.saveMaterial(id, on));
        setS((p) => ({ ...p, material: on ? [...p.material, id] : p.material.filter((x) => x !== id) }));
      },
      log: (action, entity, detail, kpi = null) => {
        const a = logged(action, entity, detail, kpi);
        setS((p) => ({ ...p, audit: [a, ...p.audit] }));
      },
    };
  }, [s, me, data, save]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
}
