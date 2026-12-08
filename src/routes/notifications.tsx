import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { Chip, EmptyState, EscalationLadder, OverdueChip, PageHeader, Panel, StatusChip, type ChipTone } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data";
import { ALERT_LABEL, type AlertType, type TaskStatus } from "@/lib/reference";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { escalationLevel, isOpen } from "@/lib/rules";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  head: () => pageHead("Alerts and notifications", "Deadlines, overdue tasks, values outside limits, report dates and failed syncs, with the escalation ladder."),
  component: NotificationsPage,
});

const TONE: Record<AlertType, ChipTone> = {
  deadline: "warn", overdue: "rust", outlier: "bad", report_due: "info", regulatory_update: "mint", sync_failed: "bad",
};
const CHIPS: TaskStatus[] = ["received", "in_progress", "submitted", "checked", "approved", "published"];

function NotificationsPage() {
  const { branchName, kpi, user, daysUntil } = useData();
  const { alerts, readAlert, readAllAlerts, tasks, readOnly } = useApp();
  const [type, setType] = useState<AlertType | "all">("all");
  const shown = alerts.filter((a) => type === "all" || a.type === type);
  const late = tasks
    .filter((t) => isOpen(t.status) && escalationLevel(-daysUntil(t.due)) >= 0)
    .sort((a, b) => a.due.localeCompare(b.due));
  const sample = late[0];
  return (
    <>
      <PageHeader title="Alerts and notifications" subtitle="Everything that needs attention, and who is told when a task runs late.">
        <Button variant="outline" disabled={readOnly} onClick={readAllAlerts}>Mark all as read</Button>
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
                    <p className="mt-1 text-sm font-medium">{a.message}</p>
                    <p className="text-xs text-muted-foreground">{fmtDate(a.at)} · {a.channel}</p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1 sm:flex-row">
                    <Button asChild size="sm" variant="outline"><Link to={a.link}>Open</Link></Button>
                    {!a.read ? <Button size="sm" variant="ghost" disabled={readOnly} onClick={() => readAlert(a.id)}>Mark read</Button> : null}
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
    </>
  );
}
