import { createFileRoute } from "@tanstack/react-router";

import { SeriesChart } from "@/components/charts";
import { Chip, PageHeader, Panel, Stat, Tip } from "@/components/pp";
import { useData } from "@/lib/data";
import { num } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { tco2e } from "@/lib/rules";

export const Route = createFileRoute("/modules/carbon")({
  head: () => pageHead("Carbon accounting", "Scope 1, Scope 2 and basic Scope 3 emissions from activity data and emission factors, by branch, region and quarter."),
  component: Carbon,
});

const SCOPE_TIP: Record<number, string> = {
  1: "Emissions from fuel the bank burns itself: generators, vehicles and refrigerants",
  2: "Emissions from electricity the bank buys",
  3: "Other indirect emissions. Phase 1 covers travel, paper, waste and a commuting estimate",
};

function Carbon() {
  const { BRANCHES, FACTORS, QUARTERS, REGIONS, SERIES, ACTIVITY } = useData();
  const factorOf = (key: string | null) => FACTORS.find((f) => f.key === key);
  const rows = ACTIVITY.map((a) => {
    const f = factorOf(a.factor);
    return { ...a, f, t: f ? tco2e(a.quantity, f.factor) : null };
  });
  const scopeTotal = (s: 1 | 2 | 3) => rows.filter((r) => r.scope === s).reduce((sum, r) => sum + (r.t ?? 0), 0);
  const total = scopeTotal(1) + scopeTotal(2) + scopeTotal(3);
  const own = scopeTotal(1) + scopeTotal(2);
  return (
    <>
      <PageHeader title="Carbon accounting" subtitle="Activity data multiplied by an emission factor gives tonnes of CO2 equivalent (tCO2e). Figures are for Q4 2026.">
        <Chip tone="warn">Emission factors are indicative</Chip>
      </PageHeader>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total" value={`${num(total, 1)} tCO2e`} hint="Scope 1, 2 and basic Scope 3" tone="good" />
        {([1, 2, 3] as const).map((s) => (
          <Stat key={s} label={`Scope ${s}`} value={`${num(scopeTotal(s), 1)} tCO2e`} hint={SCOPE_TIP[s] ?? ""} tone={s === 1 ? "warn" : s === 2 ? "info" : "mint"} />
        ))}
      </div>

      <Panel title="Activity data x emission factor = tCO2e" className="mt-5" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase text-muted-foreground">
              <tr className="border-b border-border"><th className="px-4 py-2">Scope</th><th className="px-2 py-2">Activity</th><th className="px-2 py-2 text-right">Quantity</th><th className="px-2 py-2">Unit</th><th className="px-2 py-2 text-right">Factor (kgCO2e)</th><th className="px-4 py-2 text-right">tCO2e</th></tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.activity} className="border-b border-border last:border-0">
                  <td className="px-4 py-2"><Tip tip={SCOPE_TIP[r.scope] ?? ""}>Scope {r.scope}</Tip></td>
                  <td className="px-2 py-2 font-medium">{r.activity}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{num(r.quantity)}</td>
                  <td className="px-2 py-2">{r.unit}</td>
                  <td className="px-2 py-2 text-right tabular-nums">{r.f ? <Tip tip={`${r.f.source} (${r.f.year})`}>{r.f.factor}</Tip> : <Chip tone="warn">Factor needed</Chip>}</td>
                  <td className="px-4 py-2 text-right font-semibold tabular-nums">{r.t === null ? "Not counted" : num(r.t, 1)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-4 py-2 text-xs text-muted-foreground">Rows marked "Factor needed" are collected but left out of the totals until a factor is added to the library.</p>
      </Panel>

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title="Scope 1 and Scope 2 by quarter (tCO2e)">
          <SeriesChart
            legend data={QUARTERS.map((q, i) => ({ q, scope1: SERIES["scope1"]?.[i] ?? 0, scope2: SERIES["scope2"]?.[i] ?? 0 }))}
            series={[{ key: "scope1", name: "Scope 1", color: "var(--warn)", kind: "bar", stack: "a" }, { key: "scope2", name: "Scope 2", color: "var(--info)", kind: "bar", stack: "a" }]}
          />
        </Panel>
        <Panel title="Scope 1 and 2 by region (tCO2e)">
          <SeriesChart
            xKey="region" data={REGIONS.map((region) => ({ region: region.replace("North ", "N. "), value: Math.round(own * BRANCHES.filter((b) => b.region === region).reduce((a, b) => a + b.weight, 0) * 10) / 10 }))}
            series={[{ key: "value", name: "Scope 1 and 2", color: "var(--primary)", kind: "bar" }]}
          />
        </Panel>
        <Panel title="Scope 1 and 2 by branch" bodyClassName="p-0">
          <div className="max-h-80 overflow-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr className="border-b border-border"><th className="px-4 py-2">Branch</th><th className="px-2 py-2">Region</th><th className="px-4 py-2 text-right">tCO2e</th></tr></thead>
              <tbody>
                {BRANCHES.map((b) => (
                  <tr key={b.code} className="border-b border-border last:border-0"><td className="px-4 py-2 font-medium">{b.code} {b.name}</td><td className="px-2 py-2">{b.region}</td><td className="px-4 py-2 text-right tabular-nums">{num(own * b.weight, 1)}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
        <Panel title="Emission factor library" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr className="border-b border-border"><th className="px-4 py-2">Activity</th><th className="px-2 py-2">Unit</th><th className="px-2 py-2 text-right">kgCO2e</th><th className="px-2 py-2">Scope</th><th className="px-4 py-2">Source and year</th></tr></thead>
              <tbody>
                {FACTORS.map((f) => (
                  <tr key={f.key} className="border-b border-border last:border-0"><td className="px-4 py-2 font-medium">{f.activity}</td><td className="px-2 py-2">{f.unit}</td><td className="px-2 py-2 text-right tabular-nums">{f.factor}</td><td className="px-2 py-2">Scope {f.scope}</td><td className="px-4 py-2 text-xs">{f.source}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </>
  );
}
