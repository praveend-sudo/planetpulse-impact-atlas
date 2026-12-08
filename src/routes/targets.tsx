import { createFileRoute, Link } from "@tanstack/react-router";

import { Bar, Chip, PageHeader, Panel, Stat } from "@/components/pp";
import { useData } from "@/lib/data";
import { SDG_NAMES } from "@/lib/reference";
import { num } from "@/lib/format";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/targets")({
  head: () => pageHead("Targets", "Targets for each KPI with baseline, target year, progress and whether the bank is on track."),
  component: Targets,
});

function Targets() {
  const { PROGRESS, TARGETS, kpi } = useData();
  return (
    <>
      <PageHeader title="Targets" subtitle="Each target has a baseline year, a target year and a target value. Progress is measured from the baseline towards the target." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Targets on track" value={`${PROGRESS.targetsOnTrack} of ${PROGRESS.targetsTotal}`} hint="Across all targets" tone="good" />
        <Stat label="Shown below" value={TARGETS.length} hint="Headline targets" tone="info" />
        <Stat label="Off track, headline" value={TARGETS.filter((t) => !t.onTrack).length} tone="warn" />
      </div>
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {TARGETS.map((t) => {
          const pct = Math.round(((t.current - t.baseline) / (t.target - t.baseline)) * 100);
          return (
            <Panel key={t.id} title={`${t.kpi} ${kpi(t.kpi).name}`} action={<Chip tone={t.onTrack ? "good" : "warn"}>{t.onTrack ? "On track" : "Off track"}</Chip>}>
              <p className="text-base font-bold">{t.statement}</p>
              <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
                <div><dt className="text-xs font-bold uppercase text-muted-foreground">Baseline {t.baselineYear}</dt><dd className="tabular-nums">{num(t.baseline, 1)}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-muted-foreground">Now</dt><dd className="font-semibold tabular-nums">{num(t.current, 1)}</dd></div>
                <div><dt className="text-xs font-bold uppercase text-muted-foreground">Target {t.targetYear}</dt><dd className="tabular-nums">{num(t.target, 1)}</dd></div>
              </dl>
              <p className="mt-1 text-xs text-muted-foreground">Unit: {t.unit}</p>
              <div className="mt-3"><Bar label="Progress to target" value={pct} tone={t.onTrack ? "green" : "amber"} /></div>
              <p className="mt-3 flex flex-wrap items-center gap-1 text-xs">Linked SDG: {t.sdgs.map((n) => <Link key={n} to="/sdg"><Chip tone="info">SDG {n} {SDG_NAMES[n - 1]}</Chip></Link>)}</p>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
