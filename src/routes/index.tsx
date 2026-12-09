import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowDownRight, ArrowRight, ArrowUpRight, TrendingDown } from "lucide-react";

import { GradientTrend, SeriesChart } from "@/components/charts";
import { BranchEntryHome, BranchHeadHome } from "@/components/branch-home";
import { EntryDashboard } from "@/components/entry-dashboard";
import { EventLegend, MonthGrid } from "@/components/month-grid";
import { Bar, Chip, EmptyState, Gauge, OverdueChip, PageHeader, Panel, Rag, Ring, Stat, StatusChip, Tip, Who } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data";
import { EVENT_META, PILLAR_NAME, ROLE_LABEL, type Pillar } from "@/lib/reference";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { awaitsApproval, escalationLevel, isOpen, ragOfProgress } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/")({
  head: () => pageHead("Overview", "ESG score, reporting progress, deadlines and alerts for the bank at a glance."),
  component: Overview,
});

function useSeries() {
  const { SERIES } = useData();
  return { last: (key: string) => SERIES[key]?.at(-1) ?? 0, prev: (key: string) => SERIES[key]?.at(-2) ?? 0 };
}

function MyTasks() {
  const { branchName, kpi } = useData();
  const { tasks, me } = useApp();
  const mine = tasks.filter((t) => t.owner === me.id && isOpen(t.status)).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <Panel title="My tasks" className="mb-5">
      {mine.length === 0 ? (
        <EmptyState title="You are all done" hint="There is nothing waiting for you. New tasks appear here when the next reporting period opens." />
      ) : (
        <ul className="divide-y divide-border">
          {mine.map((t) => (
            <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
              <div className="min-w-0">
                <p className="truncate text-base font-semibold">{kpi(t.kpi).name}, {branchName(t.branch)}</p>
                <p className="mt-1 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
                  {t.period} · due {fmtDate(t.due)} <StatusChip status={t.status} /> <OverdueChip due={t.due} status={t.status} />
                </p>
                {t.rejection ? <p className="mt-1 text-sm text-rate-red">Sent back: {t.rejection}</p> : null}
              </div>
              <Button asChild size="lg" className="shrink-0 px-8 text-base font-bold">
                <Link to="/modules/data-collection/$taskId" params={{ taskId: t.id }}>Start</Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );
}

function PillarCard({ pillar }: { pillar: Pillar }) {
  const { last, prev } = useSeries();
  const { PILLAR_BARS, QUARTERS } = useData();
  const value = last(pillar);
  const delta = value - prev(pillar);
  const to = pillar === "E" ? "/environmental" : pillar === "S" ? "/social" : "/governance";
  return (
    <Panel
      title={`${PILLAR_NAME[pillar]} rating`}
      action={<Link to={to} className="text-xs font-semibold text-primary hover:underline">Open</Link>}
    >
      <div className="flex items-center gap-4">
        <Ring value={value} size={104} />
        <div>
          <p className="flex items-center gap-1 text-sm font-semibold">
            {delta > 0 ? <ArrowUpRight className="size-4 text-primary" /> : delta < 0 ? <ArrowDownRight className="size-4 text-rate-red" /> : <ArrowRight className="size-4 text-muted-foreground" />}
            {delta === 0 ? "No change" : `${delta > 0 ? "+" : ""}${delta} pts`} vs last quarter
          </p>
          <p className="text-xs text-muted-foreground">Latest quarter: {QUARTERS.at(-1)}</p>
        </div>
      </div>
      <div className="mt-4 space-y-2.5">
        {PILLAR_BARS[pillar].map((b) => <Bar key={b.label} label={b.label} value={b.value} tip={b.tip} />)}
      </div>
    </Panel>
  );
}

function CommandCentre() {
  const { last, prev } = useSeries();
  const { PROGRESS, branchName, kpi, user, countdown, daysUntil, DEMO_TODAY } = useData();
  const { events, tasks, segments } = useApp();
  const upcoming = events.filter((e) => daysUntil(e.date) >= 0).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);
  const escalated = tasks.filter((t) => isOpen(t.status) && escalationLevel(-daysUntil(t.due)) === 2);
  return (
    <section aria-label="Reporting command centre" className="mt-6">
      <h2 className="mb-3 text-lg font-extrabold">Reporting command centre</h2>
      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="ESG reporting calendar" action={<Link to="/modules/calendar" className="text-xs font-semibold text-primary hover:underline">Full calendar</Link>}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="mb-1 text-sm font-bold">January 2027</p>
              <MonthGrid month={`${DEMO_TODAY.slice(0, 7)}-01`} events={events} compact />
              <div className="mt-2"><EventLegend /></div>
            </div>
            <div>
              <p className="mb-1 text-sm font-bold">Next 5 milestones</p>
              <ul className="space-y-2">
                {upcoming.map((e) => (
                  <li key={e.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 text-sm">
                    <span className="size-2.5 rounded-full" style={{ background: EVENT_META[e.type].color }} />
                    <span className="min-w-0">
                      <span className="block truncate font-medium">{e.title}</span>
                      <span className="block text-xs text-muted-foreground">{fmtDate(e.date)} · {e.cycle}</span>
                    </span>
                    <Chip tone={daysUntil(e.date) <= 4 ? "warn" : "neutral"}>{countdown(e.date)}</Chip>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Panel>

        <Panel title="Overall reporting progress, Q4 2026">
          <div className="grid gap-4 sm:grid-cols-[auto_minmax(0,1fr)]">
            <div className="flex flex-col items-center gap-3">
              <Ring value={PROGRESS.pct} size={120} stroke={12} tone="amber" label="Data points approved" sub={`${PROGRESS.approved} of ${PROGRESS.total}`} />
              <div className="grid w-full grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-rate-green/15 p-2"><p className="text-lg font-extrabold">{PROGRESS.approved}</p>Done</div>
                <div className="rounded-lg bg-info/15 p-2"><p className="text-lg font-extrabold">{PROGRESS.open}</p>Open</div>
                <div className="rounded-lg bg-rust/15 p-2"><p className="text-lg font-extrabold">{PROGRESS.late}</p>Late</div>
              </div>
            </div>
            <div className="min-w-0">
              <p className="mb-1 text-xs font-semibold text-muted-foreground">
                <Tip tip="Approvals so far compared with the plan needed to reach the deadline">Approvals vs plan</Tip> to segment sign-off on 25 Jan
              </p>
              <SeriesChart
                data={PROGRESS.burnUp} xKey="day" height={200} legend
                series={[
                  { key: "plan", name: "Plan", color: "var(--info)", dashed: true },
                  { key: "actual", name: "Approved", color: "var(--primary)" },
                ]}
              />
            </div>
          </div>
        </Panel>

        <Panel title="Progress by segment" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase text-muted-foreground">
                <tr className="border-b border-border">
                  <th className="px-4 py-2 font-bold">Segment</th>
                  <th className="px-2 py-2 font-bold">Owner</th>
                  <th className="px-2 py-2 font-bold">Complete</th>
                  <th className="px-2 py-2 font-bold">Late</th>
                  <th className="px-4 py-2 font-bold">Status</th>
                </tr>
              </thead>
              <tbody>
                {segments.map((s) => (
                  <tr key={s.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-2">
                      <Link to="/modules/segments/$segmentId" params={{ segmentId: s.id }} className="font-semibold hover:underline">{s.name}</Link>
                    </td>
                    <td className="px-2 py-2"><Who id={s.owner} sub={s.dept} /></td>
                    <td className="w-36 px-2 py-2"><Bar label="" value={s.pct} tone={ragOfProgress(s.pct)} /></td>
                    <td className="px-2 py-2 tabular-nums">{s.late > 0 ? <Chip tone="rust">{s.late}</Chip> : "0"}</td>
                    <td className="px-4 py-2"><Rag tone={ragOfProgress(s.pct)} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>

        <Panel title="Performance summary">
          <div className="grid gap-3 sm:grid-cols-2">
            <Stat label="Overall ESG score" value={`${last("overall")}%`} hint={`+${PROGRESS.scoreChange} pts vs last quarter`} tone="good" />
            <Stat label="Targets on track" value={`${PROGRESS.targetsOnTrack} of ${PROGRESS.targetsTotal}`} hint="See Targets for detail" tone="info" />
          </div>
          <p className="mb-2 mt-4 text-xs font-bold uppercase text-muted-foreground">Top 3 KPIs moving the wrong way</p>
          <ul className="space-y-2">
            {PROGRESS.wrongWay.map((w) => (
              <li key={w.name} className="flex items-start gap-2 text-sm">
                <TrendingDown className="mt-0.5 size-4 shrink-0 text-rate-red" aria-hidden />
                <span><span className="font-semibold">{w.name}:</span> {w.detail}</span>
              </li>
            ))}
          </ul>
          <p className="mb-2 mt-4 text-xs font-bold uppercase text-muted-foreground">
            <Tip tip="Tasks more than 5 days overdue are escalated to the ESG Head and shown to the board">Escalated to ESG Head</Tip>
          </p>
          {escalated.length === 0 ? (
            <p className="text-sm text-muted-foreground">No tasks are escalated right now.</p>
          ) : (
            <ul className="space-y-1.5 text-sm">
              {escalated.slice(0, 4).map((t) => (
                <li key={t.id} className="flex flex-wrap items-center gap-2">
                  <span className="font-medium">{kpi(t.kpi).name}, {branchName(t.branch)}</span>
                  <span className="text-muted-foreground">{user(t.owner).name}</span>
                  <OverdueChip due={t.due} status={t.status} />
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </section>
  );
}

function Overview() {
  const { DEMO_TODAY } = useData();
  const { last, prev } = useSeries();
  const { BRANCHES, CBSL_DEADLINE, QUARTERS, SERIES, daysUntil } = useData();
  const { role, tasks, alerts, me } = useApp();
  const overall = last("overall");
  const trend = QUARTERS.map((q, i) => ({ q, value: SERIES["overall"]?.[i] ?? 0 }));
  const completion = Math.round(BRANCHES.reduce((s, b) => s + b.completion, 0) / BRANCHES.length);
  const awaiting = tasks.filter((t) => awaitsApproval(t.status)).length;
  const openAlerts = alerts.filter((a) => !a.read).length;
  if (role === "data_entry") return <EntryDashboard />;
  if (role === "branch_entry") return <BranchEntryHome />;
  if (role === "branch_head") return <BranchHeadHome />;
  const showCentre = role === "esg_head" || role === "segment_owner" || role === "board_viewer";
  return (
    <>
      <PageHeader title="Overview" subtitle={`Welcome, ${me.name}. You are viewing as ${ROLE_LABEL[role]}. Today is ${fmtDate(DEMO_TODAY)}.`} />
      {role === "data_owner" ? <MyTasks /> : null}

      <div className="grid gap-5 xl:grid-cols-2">
        <Panel title="Overall ESG rate">
          <div className="grid items-center gap-5 sm:grid-cols-2">
            <div>
              <Gauge value={overall} />
              <p className="text-center text-4xl font-extrabold tabular-nums">{overall}%</p>
              <p className="text-center text-xs text-muted-foreground">
                <Tip tip="A weighted score of the Environmental, Social and Governance ratings">Overall ESG rate</Tip>, {QUARTERS.at(-1)}
              </p>
            </div>
            <div className="space-y-2.5">
              {(["E", "S", "G"] as Pillar[]).map((p) => <Bar key={p} label={PILLAR_NAME[p]} value={last(p)} />)}
            </div>
          </div>
          <div className="mt-5 grid grid-cols-3 gap-2 border-t border-border pt-4">
            {(["E", "S", "G"] as Pillar[]).map((p) => <Ring key={p} value={last(p)} size={88} label={PILLAR_NAME[p]} />)}
          </div>
        </Panel>
        <Panel title="Overall ESG trend line">
          <GradientTrend data={trend} height={260} />
          <p className="mt-3 rounded-lg bg-muted p-3 text-sm">
            The overall ESG score has more than doubled in six quarters, from 21% to 48%, with the fastest gain in the latest quarter (+8 points).
          </p>
        </Panel>
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-3">
        {(["E", "S", "G"] as Pillar[]).map((p) => <PillarCard key={p} pillar={p} />)}
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="CBSL return Q4" value={`Due in ${daysUntil(CBSL_DEADLINE)} days`} hint={`Deadline ${fmtDate(CBSL_DEADLINE)}`} tone="warn" />
        <Stat label="Data completion by branch" value={`${completion}%`} hint={`${BRANCHES.length} branches reporting`} tone="good" />
        <Stat label="Open alerts" value={openAlerts} hint="Unread in the notification centre" tone="bad" />
        <Stat label="Values awaiting approval" value={awaiting} hint="In the checker inbox" tone="info" />
      </div>

      {showCentre ? <CommandCentre /> : null}
    </>
  );
}
