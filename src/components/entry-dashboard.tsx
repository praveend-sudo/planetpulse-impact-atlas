import { Link } from "@tanstack/react-router";
import { BellRing } from "lucide-react";

import { Chip, EmptyState, OverdueChip, PageHeader, Panel, Ring, Stat, StatusChip } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { awaitsApproval, escalationLevel, isApproved, isOpen, reminderDue, reportCompleteness, taskHealth } from "@/lib/rules";
import { useApp } from "@/lib/store";

/** The home page of a data entry user: only their department's data requests, escalations and their own reminders. */
export function EntryDashboard() {
  const { DEMO_TODAY, ESCALATION, PERIODS, branchName, daysUntil, kpi } = useData();
  const { me, tasks, reminders, taskTitle } = useApp();
  const where = (branch: string | null, dept: string) => (branch ? branchName(branch) : dept);
  const open = tasks.filter((t) => isOpen(t.status)).sort((a, b) => a.due.localeCompare(b.due));
  const health = (due: string) => taskHealth(daysUntil(due), false);
  const dueSoon = open.filter((t) => health(t.due) === "due_soon");
  const late = open.filter((t) => health(t.due) === "late");
  const sentBack = open.filter((t) => t.status === "rejected");
  const waiting = tasks.filter((t) => awaitsApproval(t.status) || t.status === "extracted");
  const openPeriods = PERIODS.filter((p) => p.status === "Open").map((p) => p.label);
  const cycle = tasks.filter((t) => openPeriods.includes(t.period));
  const mine = reminders.filter((r) => r.to === me.id && r.status === "scheduled").sort((a, b) => b.on.localeCompare(a.on));
  return (
    <>
      <PageHeader title="My dashboard" subtitle={`Welcome, ${me.name}. You enter data for ${me.dept}. Today is ${fmtDate(DEMO_TODAY)}.`}>
        <Button asChild><Link to="/modules/data-collection">Open data entry</Link></Button>
      </PageHeader>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="To enter" value={open.length} hint="Data requests waiting for a value" tone="info" />
        <Stat label="Due in 7 days" value={dueSoon.length} hint="Not late yet" tone="warn" />
        <Stat label="Overdue" value={late.length} hint="Past the due date and escalating" tone={late.length > 0 ? "bad" : "good"} />
        <Stat label="Sent back" value={sentBack.length} hint="Returned by the checker to correct" tone={sentBack.length > 0 ? "rust" : "good"} />
      </div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title={`Data to enter (${open.length})`}>
          {open.length === 0 ? (
            <EmptyState title="You are all done" hint="Nothing is waiting for a value. New requests appear here when the next reporting period opens." />
          ) : (
            <ul className="max-h-[560px] divide-y divide-border overflow-y-auto">
              {open.map((t) => (
                <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{kpi(t.kpi).name}, {where(t.branch, t.dept)}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                      {t.id} · {t.period} · due {fmtDate(t.due)} <StatusChip status={t.status} /> <OverdueChip due={t.due} status={t.status} />
                    </p>
                    {t.rejection ? <p className="mt-1 text-sm text-rate-red">Sent back: {t.rejection}</p> : null}
                  </div>
                  <Button asChild className="shrink-0 px-6 font-bold">
                    <Link to="/modules/data-collection/$taskId" params={{ taskId: t.id }}>Enter</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-5">
          <Panel title={`${me.dept}: progress this period`}>
            <div className="grid items-center gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
              <Ring value={reportCompleteness(cycle.map((t) => t.status))} size={112} stroke={12} label="Approved" sub={`${cycle.filter((t) => isApproved(t.status)).length} of ${cycle.length}`} />
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-info/15 p-2"><p className="text-lg font-extrabold">{open.length}</p>To enter</div>
                <div className="rounded-lg bg-warn/20 p-2"><p className="text-lg font-extrabold">{waiting.length}</p>With the checker</div>
                <div className="rounded-lg bg-rate-green/15 p-2"><p className="text-lg font-extrabold">{cycle.filter((t) => isApproved(t.status)).length}</p>Approved</div>
              </div>
            </div>
          </Panel>

          <Panel title={`Escalations (${late.length})`}>
            {late.length === 0 ? (
              <p className="text-sm text-muted-foreground">Nothing of yours is overdue, so nothing has been escalated.</p>
            ) : (
              <ul className="max-h-72 space-y-3 overflow-y-auto text-sm">
                {late.map((t) => {
                  const level = escalationLevel(-daysUntil(t.due));
                  const told = ESCALATION.find((e) => e.level === level)?.who;
                  return (
                    <li key={t.id}>
                      <Link to="/modules/data-collection/$taskId" params={{ taskId: t.id }} className="font-semibold hover:underline">{kpi(t.kpi).name}, {where(t.branch, t.dept)}</Link>
                      <p className="mt-1 flex flex-wrap items-center gap-1">
                        <OverdueChip due={t.due} status={t.status} />
                        <Chip tone={level >= 2 ? "bad" : "rust"}>Level {level}{told ? `: ${told} told` : ""}</Chip>
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </Panel>

          <Panel title="My reminders">
            {mine.length === 0 ? (
              <p className="text-sm text-muted-foreground">No reminders. Open a data request to set one for yourself.</p>
            ) : (
              <ul className="space-y-2 text-sm">
                {mine.map((r) => (
                  <li key={r.id} className="rounded-lg bg-muted p-2.5">
                    <p className="flex flex-wrap items-center gap-2 font-semibold">
                      <BellRing className="size-4 shrink-0 text-primary" /> {fmtDate(r.on)}
                      <Chip tone={reminderDue(r, DEMO_TODAY) ? "good" : "info"}>{reminderDue(r, DEMO_TODAY) ? "Due now" : "Scheduled"}</Chip>
                    </p>
                    {r.task.kind === "data" ? (
                      <Link to="/modules/data-collection/$taskId" params={{ taskId: r.task.id }} className="mt-0.5 block hover:underline">{taskTitle(r.task)}</Link>
                    ) : <p className="mt-0.5">{taskTitle(r.task)}</p>}
                    {r.note ? <p className="text-xs text-muted-foreground">{r.note}</p> : null}
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
