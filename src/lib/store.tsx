import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";

import {
  ALERTS, AUDIT, DATA_TASKS, EVENTS, LOANS, READ_ONLY_ROLES, REPORTS, ROLE_USER, SEGMENTS, TOPICS, WORK_TASKS, user,
  type Alert, type AuditAction, type AuditEntry, type CalEvent, type DataTask, type Loan, type ReportId,
  type ReportStatus, type Role, type Segment, type User, type WorkTask,
} from "./fixtures";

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

const initial: State = {
  role: "esg_head",
  tasks: DATA_TASKS,
  workTasks: WORK_TASKS,
  alerts: ALERTS,
  loans: LOANS,
  events: EVENTS,
  segments: SEGMENTS,
  audit: AUDIT,
  signoffs: [],
  reportStatus: Object.fromEntries(REPORTS.map((r) => [r.id, r.status])) as Record<ReportId, ReportStatus>,
  threshold: 0.9,
  material: TOPICS.filter((t) => t.material).map((t) => t.id),
};

let seq = 0;
const nextId = (p: string) => `${p}-s${++seq}`;

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const me = user(ROLE_USER[s.role]);

  const entry = useCallback(
    (actor: string, action: AuditAction, entity: string, detail: string, kpi: string | null): AuditEntry => ({
      id: nextId("au"),
      at: "2027-01-18 09:30",
      actor,
      action,
      kpi,
      entity,
      detail,
    }),
    [],
  );

  const value = useMemo<Ctx>(() => {
    const actor = me.name;
    return {
      ...s,
      me,
      readOnly: READ_ONLY_ROLES.includes(s.role),
      setRole: (role) => setS((p) => ({ ...p, role })),
      patchTask: (id, patch, action, detail) =>
        setS((p) => {
          const t = p.tasks.find((x) => x.id === id);
          return {
            ...p,
            tasks: p.tasks.map((x) => (x.id === id ? { ...x, ...patch } : x)),
            audit: [entry(actor, action, `Task ${id}`, detail, t?.kpi ?? null), ...p.audit],
          };
        }),
      patchWorkTask: (id, patch) =>
        setS((p) => ({ ...p, workTasks: p.workTasks.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      addWorkTask: (t) =>
        setS((p) => ({
          ...p,
          workTasks: [t, ...p.workTasks],
          audit: [entry(actor, "created", `Work task ${t.id}`, t.title, null), ...p.audit],
        })),
      readAlert: (id) => setS((p) => ({ ...p, alerts: p.alerts.map((a) => (a.id === id ? { ...a, read: true } : a)) })),
      readAllAlerts: () => setS((p) => ({ ...p, alerts: p.alerts.map((a) => ({ ...a, read: true })) })),
      addAlert: (a) =>
        setS((p) => ({ ...p, alerts: [{ ...a, id: nextId("a"), read: false, at: "2027-01-18" }, ...p.alerts] })),
      patchLoan: (ref, patch) =>
        setS((p) => ({
          ...p,
          loans: p.loans.map((l) => (l.ref === ref ? { ...l, ...patch } : l)),
          audit: [entry(actor, "edited", `Loan ${ref}`, "Taxonomy tag updated", "E08"), ...p.audit],
        })),
      moveEvent: (id, date) =>
        setS((p) => ({
          ...p,
          events: p.events.map((e) => (e.id === id ? { ...e, date } : e)),
          audit: [entry(actor, "edited", `Calendar event ${id}`, `Moved to ${date}`, null), ...p.audit],
        })),
      addEvents: (e) => setS((p) => ({ ...p, events: [...p.events, ...e] })),
      signOff: (segmentId) =>
        setS((p) => ({
          ...p,
          signoffs: [...p.signoffs, segmentId],
          audit: [entry(actor, "approved", `Segment ${segmentId}`, "Segment signed off for Q4 2026", null), ...p.audit],
        })),
      patchSegment: (id, patch) =>
        setS((p) => ({ ...p, segments: p.segments.map((x) => (x.id === id ? { ...x, ...patch } : x)) })),
      addSegment: (seg) => setS((p) => ({ ...p, segments: [...p.segments, seg] })),
      setReportStatus: (id, status) =>
        setS((p) => ({
          ...p,
          reportStatus: { ...p.reportStatus, [id]: status },
          audit: [entry(actor, "edited", `Report ${id}`, `Status set to ${status}`, null), ...p.audit],
        })),
      setThreshold: (threshold) => setS((p) => ({ ...p, threshold })),
      toggleMaterial: (id) =>
        setS((p) => ({
          ...p,
          material: p.material.includes(id) ? p.material.filter((x) => x !== id) : [...p.material, id],
        })),
      log: (action, entity, detail, kpi = null) =>
        setS((p) => ({ ...p, audit: [entry(actor, action, entity, detail, kpi), ...p.audit] })),
    };
  }, [s, me, entry]);

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): Ctx {
  const c = useContext(AppContext);
  if (!c) throw new Error("useApp must be used inside AppProvider");
  return c;
}
