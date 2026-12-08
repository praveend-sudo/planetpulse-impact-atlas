import { useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { snapshotQuery, useData, type Data } from "./data";
import * as db from "./persist";
import {
  READ_ONLY_ROLES,
  type Alert, type AuditAction, type AuditEntry, type CalEvent, type DataTask, type Loan, type ReportId,
  type ReportStatus, type Role, type Segment, type User, type WorkTask,
} from "./reference";
import { canChangeDemoData } from "./rules";
import { localTime } from "./snapshot";

// Temporary step 2 lock: role switching still changes the view, but nothing is saved before sign-in.
function changesLocked(): boolean {
  if (canChangeDemoData()) return false;
  toast.info("This demo is view-only", { description: "Changes stay locked until sign-in and role permissions are added." });
  return true;
}

type State = {
  role: Role;
  tasks: DataTask[];
  workTasks: WorkTask[];
  alerts: Alert[];
  loans: Loan[];
  events: CalEvent[];
  segments: Segment[];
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
  patchTask: (id: string, patch: Partial<DataTask>, action: AuditAction, detail: string) => void;
  patchWorkTask: (id: string, patch: Partial<WorkTask>) => void;
  addWorkTask: (t: WorkTask) => void;
  readAlert: (id: string) => void;
  readAllAlerts: () => void;
  addAlert: (a: Omit<Alert, "id" | "read" | "at">) => void;
  patchLoan: (ref: string, patch: Partial<Loan>) => void;
  moveEvent: (id: string, date: string) => void;
  addEvents: (e: CalEvent[]) => void;
  signOff: (segmentId: string) => void;
  patchSegment: (id: string, patch: Partial<Segment>) => void;
  addSegment: (seg: Segment) => void;
  setReportStatus: (id: ReportId, s: ReportStatus) => void;
  setThreshold: (n: number) => void;
  toggleMaterial: (id: string) => void;
  log: (action: AuditAction, entity: string, detail: string, kpi?: string | null) => void;
};

const AppContext = createContext<Ctx | null>(null);

const fromData = (d: Data, role: Role): State => ({
  role,
  tasks: d.DATA_TASKS,
  workTasks: d.WORK_TASKS,
  alerts: d.ALERTS,
  loans: d.LOANS,
  events: d.EVENTS,
  segments: d.SEGMENTS,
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
  const [s, setS] = useState<State>(() => fromData(data, "esg_head"));
  const me = data.user(data.ROLE_USER[s.role]);

  // When fresh data arrives from the database it replaces the working copy; the chosen demo role stays.
  const first = useRef(true);
  useEffect(() => {
    if (first.current) { first.current = false; return; }
    setS((p) => fromData(data, p.role));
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
    return {
      ...s,
      me,
      readOnly: !canChangeDemoData() || READ_ONLY_ROLES.includes(s.role),
      setRole: (role) => setS((p) => ({ ...p, role })),
      patchTask: (id, patch, action, detail) => {
        if (changesLocked()) return;
        const t = s.tasks.find((x) => x.id === id);
        if (!t) return;
        save(() => db.saveTask(c, t, patch, data.kpi(t.kpi).unit));
        setS((p) => ({
          ...p,
          tasks: p.tasks.map((x) => (x.id === id ? { ...x, ...patch } : x)),
          audit: [entry(action, `Task ${id}`, detail, t.kpi), ...p.audit],
        }));
      },
      patchWorkTask: (id, patch) => {
        if (changesLocked()) return;
        const w = s.workTasks.find((x) => x.id === id);
        if (!w) return;
        save(() => db.saveWorkTask(c, w, patch));
        setS((p) => ({ ...p, workTasks: p.workTasks.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      },
      addWorkTask: (t) => {
        if (changesLocked()) return;
        const w = { ...t, uid: crypto.randomUUID() };
        save(() => db.createWorkTask(c, w));
        const a = logged("created", `Work task: ${w.title}`, `Assigned to ${data.user(w.owner).name}, due ${w.due}`, null);
        setS((p) => ({ ...p, workTasks: [w, ...p.workTasks], audit: [a, ...p.audit] }));
      },
      readAlert: (id) => {
        if (changesLocked()) return;
        save(() => db.markAlertsRead(c, [id]));
        setS((p) => ({ ...p, alerts: p.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)) }));
      },
      readAllAlerts: () => {
        if (changesLocked()) return;
        const ids = s.alerts.filter((a) => !a.read).map((a) => a.id);
        save(() => db.markAlertsRead(c, ids));
        setS((p) => ({ ...p, alerts: p.alerts.map((a) => ({ ...a, read: true })) }));
      },
      addAlert: (a) => {
        if (changesLocked()) return;
        const alert: Alert = { ...a, id: crypto.randomUUID(), read: false, at: data.DEMO_TODAY };
        save(() => db.createAlert(c, alert));
        setS((p) => ({ ...p, alerts: [alert, ...p.alerts] }));
      },
      patchLoan: (ref, patch) => {
        if (changesLocked()) return;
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
        if (changesLocked()) return;
        const e = s.events.find((x) => x.id === id);
        save(() => db.moveCalendarEvent(id, date));
        const a = logged("edited", `Calendar event: ${e?.title ?? id}`, `Moved to ${date}`, null);
        setS((p) => ({ ...p, events: p.events.map((x) => (x.id === id ? { ...x, date } : x)), audit: [a, ...p.audit] }));
      },
      addEvents: (list) => {
        if (changesLocked()) return;
        const events = list.map((e) => ({ ...e, id: crypto.randomUUID() }));
        save(() => db.createEvents(c, events));
        setS((p) => ({ ...p, events: [...p.events, ...events] }));
      },
      signOff: (segmentId) => {
        if (changesLocked()) return;
        const seg = s.segments.find((x) => x.id === segmentId);
        save(() => db.signOffSegment(c, segmentId));
        const a = logged("approved", `Segment: ${seg?.name ?? segmentId}`, `Segment signed off for ${data.CURRENT_PERIOD}`, null);
        setS((p) => ({ ...p, signoffs: [...p.signoffs, segmentId], audit: [a, ...p.audit] }));
      },
      patchSegment: (id, patch) => {
        if (changesLocked()) return;
        const seg = s.segments.find((x) => x.id === id);
        if (!seg) return;
        save(() => db.saveSegment(c, seg, patch));
        setS((p) => ({ ...p, segments: p.segments.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
      },
      addSegment: (seg) => {
        if (changesLocked()) return;
        const next = { ...seg, id: crypto.randomUUID() };
        save(() => db.createSegment(c, next));
        const a = logged("created", `Segment: ${next.name}`, `Owner ${data.user(next.owner).name}`, null);
        setS((p) => ({ ...p, segments: [...p.segments, next], audit: [a, ...p.audit] }));
      },
      setReportStatus: (id, status) => {
        if (changesLocked()) return;
        save(() => db.saveReportStatus(c, id, status));
        setS((p) => ({
          ...p,
          reportStatus: { ...p.reportStatus, [id]: status },
          audit: [entry("edited", `Report ${id}`, `Status set to ${status}`, null), ...p.audit],
        }));
      },
      setThreshold: (threshold) => {
        if (changesLocked()) return;
        if (thresholdTimer.current) clearTimeout(thresholdTimer.current);
        thresholdTimer.current = setTimeout(() => save(() => db.saveThreshold(c, threshold)), 600);
        setS((p) => ({ ...p, threshold }));
      },
      toggleMaterial: (id) => {
        if (changesLocked()) return;
        const on = !s.material.includes(id);
        save(() => db.saveMaterial(id, on));
        setS((p) => ({ ...p, material: on ? [...p.material, id] : p.material.filter((x) => x !== id) }));
      },
      log: (action, entity, detail, kpi = null) => {
        if (changesLocked()) return;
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
