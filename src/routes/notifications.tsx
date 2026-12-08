import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type ReactNode } from "react";

import { Chip, EmptyState, EscalationLadder, OverdueChip, PageHeader, Panel, StatusChip, type ChipTone } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useData } from "@/lib/data";
import { ALERT_HELP, ALERT_LABEL, WORK_STATUS_LABEL, type Alert, type AlertLink, type AlertType, type TaskStatus } from "@/lib/reference";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { escalationLevel, isOpen } from "@/lib/rules";
import { alertSearch } from "@/lib/search";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  validateSearch: alertSearch,
  head: () => pageHead("Alerts and notifications", "Deadlines, overdue tasks, values outside limits, report dates and failed syncs, with the escalation ladder."),
  component: NotificationsPage,
});

const TONE: Record<AlertType, ChipTone> = {
  deadline: "warn", overdue: "rust", outlier: "bad", report_due: "info", regulatory_update: "mint", sync_failed: "bad", reminder: "info",
};
const PAGE_NAME: Record<AlertLink, string> = {
  "/reports": "Reports", "/modules/tasks": "Tasks", "/modules/approvals": "Approvals", "/modules/integrations": "Integrations",
  "/modules/kpi-library": "KPI library", "/modules/data-collection": "Data collection",
};
const CHIPS: TaskStatus[] = ["received", "in_progress", "submitted", "checked", "approved", "published"];

function NotificationsPage() {
  const { branchName, kpi, user, daysUntil } = useData();
  const { alerts, readAlert, readAllAlerts, tasks } = useApp();
  const [type, setType] = useState<AlertType | "all">("all");
  const { alert: openId } = Route.useSearch();
  const navigate = Route.useNavigate();
  const opened = alerts.find((a) => a.id === openId) ?? null;
  const openAlert = (a: Alert) => { readAlert(a.id); void navigate({ to: ".", search: { alert: a.id } }); };
  const shown = alerts.filter((a) => type === "all" || a.type === type);
  const late = tasks
    .filter((t) => isOpen(t.status) && escalationLevel(-daysUntil(t.due)) >= 0)
    .sort((a, b) => a.due.localeCompare(b.due));
  const sample = late[0];
  return (
    <>
      <PageHeader title="Alerts and notifications" subtitle="Everything that needs attention, and who is told when a task runs late.">
        <Button variant="outline" onClick={readAllAlerts}>Mark all as read</Button>
      </PageHeader>
      <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title="Notification centre">
          <div className="mb-3 flex flex-wrap gap-2">
            <Button size="sm" variant={type === "all" ? "default" : "outline"} onClick={() => setType("all")}>All</Button>
            {(Object.keys(ALERT_LABEL) as AlertType[]).map((k) => (
              <Button key={k} size="sm" variant={type === k ? "default" : "outline"} onClick={() => setType(k)}>{ALERT_LABEL[k]}</Button>
            ))}
          </div>
          {shown.length === 0 ? (
            <EmptyState title="No alerts of this type" hint="You are up to date. New alerts appear here and on the bell at the top." />
          ) : (
            <ul className="divide-y divide-border">
              {shown.map((a) => (
                <li key={a.id} className={cn("grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3", !a.read && "bg-accent/30 px-2")}>
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2"><Chip tone={TONE[a.type]}>{ALERT_LABEL[a.type]}</Chip>{!a.read ? <Chip tone="bad">Unread</Chip> : null}</p>
                    <button type="button" className="mt-1 block text-left text-sm font-medium hover:underline" onClick={() => openAlert(a)}>{a.message}</button>
                    <p className="text-xs text-muted-foreground">{fmtDate(a.at)} · {a.channel}</p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <Button size="sm" variant="outline" onClick={() => openAlert(a)}>Details</Button>
                    {!a.read ? <Button size="sm" variant="ghost" onClick={() => readAlert(a.id)}>Mark read</Button> : null}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
        <div className="space-y-5">
          <Panel title="Escalation ladder">
            {sample ? (
              <>
                <p className="mb-3 text-sm">Example: <span className="font-semibold">{kpi(sample.kpi).name}, {branchName(sample.branch)}</span>, owned by {user(sample.owner).name}. <OverdueChip due={sample.due} status={sample.status} /></p>
                <EscalationLadder due={sample.due} status={sample.status} />
              </>
            ) : <p className="text-sm text-muted-foreground">No task is overdue.</p>}
          </Panel>
          <Panel title={`Overdue tasks (${late.length})`}>
            <ul className="max-h-72 space-y-2 overflow-y-auto text-sm">
              {late.map((t) => (
                <li key={t.id} className="flex flex-wrap items-center justify-between gap-2">
                  <Link to="/modules/data-collection/$taskId" params={{ taskId: t.id }} className="font-medium hover:underline">{kpi(t.kpi).name}, {t.branch ? branchName(t.branch) : t.dept}</Link>
                  <span className="flex gap-1"><OverdueChip due={t.due} status={t.status} /><Chip tone="neutral">Level {escalationLevel(-daysUntil(t.due))}</Chip></span>
                </li>
              ))}
            </ul>
          </Panel>
          <Panel title="Live status chips">
            <p className="mb-2 text-sm text-muted-foreground">The same chips show the state of every value across the platform.</p>
            <div className="flex flex-wrap gap-2">{CHIPS.map((s) => <StatusChip key={s} status={s} />)}</div>
          </Panel>
        </div>
      </div>
      <Dialog open={opened !== null} onOpenChange={(o) => { if (!o) void navigate({ to: ".", search: {} }); }}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          {opened ? <AlertDetail a={opened} /> : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <div><dt className="text-xs font-bold uppercase text-muted-foreground">{label}</dt><dd className="mt-0.5">{children}</dd></div>;
}

function AlertDetail({ a }: { a: Alert }) {
  const { user, daysUntil } = useData();
  const { tasks, workTasks, taskTitle, segments } = useApp();
  const data = a.task?.kind === "data" ? tasks.find((t) => t.id === a.task?.id) : undefined;
  const work = a.task?.kind === "work" ? workTasks.find((w) => w.id === a.task?.id) : undefined;
  const segName = (id: string | null) => segments.find((s) => s.id === id)?.name ?? "No segment";
  return (
    <>
      <DialogHeader>
        <p><Chip tone={TONE[a.type]}>{ALERT_LABEL[a.type]}</Chip></p>
        <DialogTitle className="text-left leading-snug">{a.message}</DialogTitle>
        <DialogDescription className="text-left">{ALERT_HELP[a.type]}</DialogDescription>
      </DialogHeader>
      <div className="space-y-4 text-sm">
        <dl className="grid grid-cols-2 gap-3">
          <Field label="Raised on">{fmtDate(a.at)}</Field>
          <Field label="Sent by">{a.channel}</Field>
          {a.from ? <Field label="Set by">{user(a.from).name}</Field> : null}
        </dl>
        {a.note ? <div className="rounded-lg bg-accent/60 p-3"><p className="text-xs font-bold uppercase text-primary">Note</p><p>{a.note}</p></div> : null}
        {a.task && (data || work) ? (
          <div className="rounded-lg border border-border p-3">
            <p className="text-xs font-bold uppercase text-muted-foreground">Task {a.task.id}</p>
            <p className="mt-0.5 font-semibold">{taskTitle(a.task)}</p>
            <dl className="mt-3 grid grid-cols-2 gap-3">
              <Field label="Owner">{user(data?.owner ?? work?.owner ?? null).name}</Field>
              <Field label="Due">{fmtDate(data?.due ?? work?.due ?? a.at)}</Field>
              <Field label="Status">
                {data ? <span className="flex flex-wrap gap-1"><StatusChip status={data.status} /><OverdueChip due={data.due} status={data.status} /></span> : null}
                {work ? <span className="flex flex-wrap gap-1"><Chip tone={work.status === "done" ? "good" : "info"}>{WORK_STATUS_LABEL[work.status]}</Chip>{work.status !== "done" && daysUntil(work.due) < 0 ? <Chip tone="rust">Late</Chip> : null}</span> : null}
              </Field>
              <Field label={data ? "Period" : "Segment"}>{data ? data.period : segName(work?.segment ?? null)}</Field>
            </dl>
            {data && isOpen(data.status) && daysUntil(data.due) < 0 ? <div className="mt-3"><EscalationLadder due={data.due} status={data.status} /></div> : null}
          </div>
        ) : null}
      </div>
      <DialogFooter>
        {data ? (
          <Button asChild><Link to="/modules/data-collection/$taskId" params={{ taskId: data.id }}>Open task</Link></Button>
        ) : work ? (
          <Button asChild><Link to="/modules/tasks" search={{ view: "list", task: work.id }}>Open task</Link></Button>
        ) : (
          <Button asChild><Link to={a.link}>Open {PAGE_NAME[a.link]}</Link></Button>
        )}
      </DialogFooter>
    </>
  );
}
