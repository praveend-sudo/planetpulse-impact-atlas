import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { Chip, EmptyState, PageHeader, Panel } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useData } from "@/lib/data";
import { PILLAR_NAME, type Pillar } from "@/lib/reference";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/modules/kpi-library")({
  head: () => pageHead("KPI library", "Every KPI the bank reports: code, pillar, unit, frequency, calculation, framework references, owner and validation rule."),
  component: KpiLibrary,
});

function KpiLibrary() {
  const { KPIS, segmentOfKpi } = useData();
  const [q, setQ] = useState("");
  const [pillar, setPillar] = useState<Pillar | "all">("all");
  const rows = KPIS.filter((k) => (pillar === "all" || k.pillar === pillar) && `${k.code} ${k.name} ${k.refs.join(" ")}`.toLowerCase().includes(q.toLowerCase()));
  return (
    <>
      <PageHeader title="KPI library" subtitle="The single list of figures the bank collects, and which standard asks for each one.">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter KPIs" aria-label="Filter KPIs" className="w-56 bg-card" />
        {(["all", "E", "S", "G"] as const).map((p) => <Button key={p} size="sm" variant={pillar === p ? "default" : "outline"} onClick={() => setPillar(p)}>{p === "all" ? "All" : PILLAR_NAME[p]}</Button>)}
      </PageHeader>
      <Panel title={`${rows.length} KPIs`} bodyClassName="p-0">
        {rows.length === 0 ? <div className="p-4"><EmptyState title="No KPI matches" hint="Try a shorter word, a KPI code such as E01, or a standard such as GRI." /></div> : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr className="border-b border-border"><th className="px-4 py-2">Code</th><th className="px-2 py-2">Name</th><th className="px-2 py-2">Pillar</th><th className="px-2 py-2">Unit</th><th className="px-2 py-2">Frequency</th><th className="px-2 py-2">Calculation</th><th className="px-2 py-2">Frameworks mapped</th><th className="px-2 py-2">Owner role</th><th className="px-4 py-2">Validation rule</th></tr></thead>
              <tbody>
                {rows.map((k) => (
                  <tr key={k.code} className="border-b border-border align-top last:border-0">
                    <td className="px-4 py-2 font-bold">{k.code}</td>
                    <td className="px-2 py-2"><span className="font-medium">{k.name}</span><span className="block text-xs text-muted-foreground">{segmentOfKpi(k.code)?.name ?? "Not mapped to a segment"}</span></td>
                    <td className="px-2 py-2">{PILLAR_NAME[k.pillar]}</td>
                    <td className="px-2 py-2 whitespace-nowrap">{k.unit}</td>
                    <td className="px-2 py-2 capitalize">{k.frequency}</td>
                    <td className="px-2 py-2">{k.calc}</td>
                    <td className="px-2 py-2"><span className="flex flex-wrap gap-1">{k.refs.map((r) => <Chip key={r} tone={r === "Voluntary" ? "neutral" : "info"}>{r}</Chip>)}</span></td>
                    <td className="px-2 py-2">{k.ownerRole}</td>
                    <td className="px-4 py-2 text-xs">Required; not negative; flag if more than {k.threshold}% different from last period</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>
    </>
  );
}
