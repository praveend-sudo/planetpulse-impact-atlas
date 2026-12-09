import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { DataRecords } from "@/components/data-records";
import { QuickEntry } from "@/components/quick-entry";
import { Chip, OverdueChip, PageHeader, Panel, StatusChip } from "@/components/pp";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { canEnterData, isLimited } from "@/lib/rules";
import { SOURCE_LABEL, type DataTask, type TaskStatus } from "@/lib/reference";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/data-collection/")({
  head: () => pageHead("Data collection", "Reporting periods, deadlines and the board of every data request by status."),
  component: DataCollection,
});

const COLUMNS: { title: string; hint: string; statuses: TaskStatus[] }[] = [
  { title: "Received", hint: "Waiting for the data owner", statuses: ["received", "in_progress", "rejected"] },
  { title: "Extracted", hint: "AI has read a document", statuses: ["extracted"] },
  { title: "Checked", hint: "Submitted and rule-checked", statuses: ["submitted", "checked"] },
  { title: "Approved", hint: "Approved by a checker", statuses: ["approved"] },
  { title: "Published", hint: "Locked in a final report", statuses: ["published"] },
];

function TaskCard({ t }: { t: DataTask }) {
  const { branchName, kpi, user } = useData();
  return (
    <Link
      to="/modules/data-collection/$taskId"
      params={{ taskId: t.id }}
      className="block rounded-lg border border-border bg-card p-3 text-sm outline-hidden hover:border-primary focus-visible:ring-2 focus-visible:ring-ring"
    >
      <p className="flex items-center justify-between gap-2 text-[11px] font-bold text-muted-foreground">
        <span>{t.id} · {t.kpi}</span>
        <span>{t.period}</span>
      </p>
      <p className="mt-0.5 font-semibold leading-snug">{kpi(t.kpi).name}</p>
      <p className="text-xs text-muted-foreground">{t.branch ? branchName(t.branch) : t.dept}</p>
      <p className="mt-2 text-xs">Owner: {user(t.owner).name}</p>
      <p className="text-xs">Checker: {user(t.checker).name}</p>
      <p className="text-xs text-muted-foreground">Due {fmtDate(t.due)}</p>
      <div className="mt-2 flex flex-wrap gap-1">
        <StatusChip status={t.status} />
        <OverdueChip due={t.due} status={t.status} />
        {t.source ? <Chip tone="neutral">{SOURCE_LABEL[t.source]}</Chip> : null}
      </div>
    </Link>
  );
}

function DataCollection() {
  const { PERIODS, branchName, countdown } = useData();
  const { tasks, segments, role, me } = useApp();
  const entry = isLimited(role);
  const place = me.branch ? `${branchName(me.branch)} branch` : me.dept;
  const mySegments = segments.filter((s) => !entry || tasks.some((t) => t.segment === s.id));
  const [seg, setSeg] = useState("all");
  const shown = tasks.filter((t) => seg === "all" || t.segment === seg);
  return (
    <>
      <PageHeader title={entry ? "Data entry" : "Data collection"} subtitle={entry ? `Every data request for ${place}. Open a card under Received to enter its value.` : "Each card is one data request: a KPI for a branch or department in a period, with an owner, a checker and a due date."} />
      {canEnterData(role) ? <><QuickEntry /><DataRecords /></> : null}
      <Panel title="Reporting calendar" className="mb-5" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase text-muted-foreground">
              <tr className="border-b border-border">
                <th className="px-4 py-2">Period</th><th className="px-2 py-2">From</th><th className="px-2 py-2">To</th>
                <th className="px-2 py-2">Deadline</th><th className="px-2 py-2">Countdown</th><th className="px-4 py-2">Status</th>
              </tr>
            </thead>
            <tbody>
              {PERIODS.map((p) => (
                <tr key={p.label} className="border-b border-border last:border-0">
                  <td className="px-4 py-2 font-semibold">{p.label}</td>
                  <td className="px-2 py-2">{fmtDate(p.start)}</td>
                  <td className="px-2 py-2">{fmtDate(p.end)}</td>
                  <td className="px-2 py-2">{fmtDate(p.due)}</td>
                  <td className="px-2 py-2">{p.status === "Open" ? countdown(p.due) : "Closed"}</td>
                  <td className="px-4 py-2"><Chip tone={p.status === "Open" ? "good" : "neutral"}>{p.status}</Chip></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-lg font-extrabold">Task board</h2>
        <Select value={seg} onValueChange={setSeg}>
          <SelectTrigger className="w-60 bg-card" aria-label="Segment"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All segments</SelectItem>
            {mySegments.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid gap-4 md:grid-cols-3 xl:grid-cols-5">
        {COLUMNS.map((c) => {
          const items = shown.filter((t) => c.statuses.includes(t.status));
          return (
            <section key={c.title} className="rounded-xl border border-border bg-muted/50">
              <header className="flex items-center justify-between rounded-t-xl bg-strip px-3 py-2">
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider">{c.title}</h3>
                  <p className="text-[11px] text-muted-foreground">{c.hint}</p>
                </div>
                <span className="grid size-6 place-items-center rounded-full bg-card text-xs font-bold">{items.length}</span>
              </header>
              <div className="max-h-[640px] space-y-2 overflow-y-auto p-2">
                {items.length === 0 ? <p className="p-3 text-center text-xs text-muted-foreground">Nothing here right now.</p> : items.map((t) => <TaskCard key={t.id} t={t} />)}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
