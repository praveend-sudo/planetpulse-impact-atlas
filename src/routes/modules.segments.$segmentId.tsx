import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";

import { Bar, Chip, EmptyState, OverdueChip, PageHeader, Panel, Ring, StatusChip, Who } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { PILLAR_NAME } from "@/lib/reference";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { isApproved, isOpen, ragOfProgress } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/segments/$segmentId")({
  head: () => pageHead("Segment", "Progress, KPIs, tasks, late items and targets for one ESG segment, with owner sign-off."),
  component: SegmentPage,
});

function SegmentPage() {
  const { KPIS, TARGETS, branchName, kpi, user, daysUntil } = useData();
  const { segmentId } = Route.useParams();
  const { segments, tasks, workTasks, role, me, signoffs, signOff, patchSegment, readOnly } = useApp();
  const s = segments.find((x) => x.id === segmentId);
  if (!s) return <EmptyState title="We could not find that segment" hint="Go back to Segments and owners to see every segment." />;
  const ts = tasks.filter((t) => s.kpis.includes(t.kpi));
  const pending = ts.filter((t) => !isApproved(t.status));
  const late = ts.filter((t) => isOpen(t.status) && daysUntil(t.due) < 0);
  const work = workTasks.filter((w) => w.segment === s.id);
  const targets = TARGETS.filter((t) => s.kpis.includes(t.kpi));
  const signed = signoffs.includes(s.id);
  const mayEdit = !readOnly && role === "esg_head";
  const maySign = !readOnly && (role === "esg_head" || (role === "segment_owner" && (s.owner === me.id || s.deputy === me.id)));
  const unmapped = KPIS.filter((k) => !segments.some((x) => x.kpis.includes(k.code)));
  return (
    <>
      <Link to="/modules/segments" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"><ArrowLeft className="size-4" /> Back to segments</Link>
      <PageHeader title={s.name} subtitle={`${PILLAR_NAME[s.pillar]} · ${s.dept} · ${s.description}`}>
        {signed ? <Chip tone="good">Signed off for Q4 2026</Chip> : null}
        <Button
          disabled={!maySign || signed || pending.length > 0 || ts.length === 0}
          onClick={() => { signOff(s.id); toast.success(`${s.name} signed off`, { description: "The ESG Head can now see this segment as ready." }); }}
        >
          Sign off segment
        </Button>
      </PageHeader>
      {!signed && pending.length > 0 ? (
        <p className="mb-4 rounded-lg bg-warn/20 p-3 text-sm">Sign-off opens when every value is approved. <span className="font-semibold">{pending.length} of {ts.length}</span> sample values are still to be approved.</p>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="Segment progress">
          <div className="flex items-center gap-5">
            <Ring value={s.pct} tone={ragOfProgress(s.pct)} size={110} label="Complete" />
            <div className="space-y-3">
              <Who id={s.owner} sub="Owner" />
              <Who id={s.deputy} sub="Deputy" />
            </div>
          </div>
        </Panel>
        <Panel title="KPIs in this segment" className="lg:col-span-2">
          {s.kpis.length === 0 ? <p className="text-sm text-muted-foreground">No KPIs are mapped yet.</p> : (
            <ul className="grid gap-2 sm:grid-cols-2">
              {s.kpis.map((c) => (
                <li key={c} className="flex items-center justify-between gap-2 rounded-lg border border-border p-2 text-sm">
                  <span className="min-w-0 truncate"><span className="font-bold">{c}</span> {kpi(c).name}</span>
                  {mayEdit ? <button type="button" className="shrink-0 text-xs font-semibold text-rate-red hover:underline" onClick={() => patchSegment(s.id, { kpis: s.kpis.filter((x) => x !== c) })}>Unmap</button> : null}
                </li>
              ))}
            </ul>
          )}
          {mayEdit && unmapped.length > 0 ? (
            <div className="mt-3 max-w-sm">
              <Select value="" onValueChange={(v) => patchSegment(s.id, { kpis: [...s.kpis, v] })}>
                <SelectTrigger aria-label="Map a KPI"><SelectValue placeholder="Map a KPI to this segment" /></SelectTrigger>
                <SelectContent>{unmapped.map((k) => <SelectItem key={k.code} value={k.code}>{k.code} {k.name}</SelectItem>)}</SelectContent>
              </Select>
            </div>
          ) : null}
        </Panel>
        <Panel title={`Data tasks (${ts.length})`} className="lg:col-span-2" bodyClassName="p-0">
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr className="border-b border-border"><th className="px-4 py-2">Task</th><th className="px-2 py-2">Owner</th><th className="px-2 py-2">Due</th><th className="px-4 py-2">Status</th></tr></thead>
              <tbody>
                {ts.map((t) => (
                  <tr key={t.id} className="border-b border-border last:border-0">
                    <td className="px-4 py-2"><Link to="/modules/data-collection/$taskId" params={{ taskId: t.id }} className="font-semibold hover:underline">{kpi(t.kpi).name}, {t.branch ? branchName(t.branch) : t.dept}</Link></td>
                    <td className="px-2 py-2">{user(t.owner).name}</td>
                    <td className="px-2 py-2 whitespace-nowrap">{fmtDate(t.due)}</td>
                    <td className="px-4 py-2"><span className="flex flex-wrap gap-1"><StatusChip status={t.status} /><OverdueChip due={t.due} status={t.status} /></span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <div className="space-y-5">
          <Panel title={`Late items (${late.length})`}>
            {late.length === 0 ? <p className="text-sm text-muted-foreground">Nothing is late in this segment.</p> : (
              <ul className="space-y-2 text-sm">{late.map((t) => <li key={t.id} className="flex flex-wrap items-center justify-between gap-2"><span>{kpi(t.kpi).name}, {branchName(t.branch)}</span><OverdueChip due={t.due} status={t.status} /></li>)}</ul>
            )}
          </Panel>
          <Panel title="Work tasks">
            {work.length === 0 ? <p className="text-sm text-muted-foreground">No work tasks for this segment.</p> : (
              <ul className="space-y-2 text-sm">{work.map((w) => <li key={w.id}><span className="font-semibold">{w.title}</span><span className="block text-xs text-muted-foreground">{user(w.owner).name} · due {fmtDate(w.due)}</span></li>)}</ul>
            )}
          </Panel>
          <Panel title="Performance vs targets">
            {targets.length === 0 ? <p className="text-sm text-muted-foreground">No targets are set for this segment's KPIs.</p> : (
              <div className="space-y-3">
                {targets.map((t) => {
                  const pct = Math.round(((t.current - t.baseline) / (t.target - t.baseline)) * 100);
                  return <div key={t.id}><Bar label={t.statement} value={pct} tone={t.onTrack ? "green" : "amber"} /><p className="mt-1 text-xs text-muted-foreground">{t.onTrack ? "On track" : "Off track"}</p></div>;
                })}
              </div>
            )}
          </Panel>
        </div>
      </div>
    </>
  );
}
