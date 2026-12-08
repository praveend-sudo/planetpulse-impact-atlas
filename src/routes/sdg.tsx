import { createFileRoute } from "@tanstack/react-router";

import { Chip, PageHeader } from "@/components/pp";
import { useData } from "@/lib/data";
import { SDG_NAMES } from "@/lib/reference";
import { pageHead } from "@/lib/head";
import { cn } from "@/lib/utils";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/sdg")({
  head: () => pageHead("SDG", "The 17 UN Sustainable Development Goals, showing which ones the bank's KPIs and targets contribute to."),
  component: Sdg,
});

function Sdg() {
  const { SDG_KPIS, kpi } = useData();
  const { targets } = useApp();
  const mapped = Object.keys(SDG_KPIS).length;
  return (
    <>
      <PageHeader title="SDG" subtitle={`The bank's KPIs contribute to ${mapped} of the 17 UN Sustainable Development Goals. Highlighted goals list the KPIs behind them.`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {SDG_NAMES.map((name, i) => {
          const n = i + 1;
          const codes = SDG_KPIS[n] ?? [];
          const on = codes.length > 0;
          const hasTarget = targets.some((t) => t.sdgs.includes(n));
          return (
            <section key={name} className={cn("rounded-xl border p-4", on ? "border-primary bg-card" : "border-border bg-muted/60 text-muted-foreground")}>
              <div className="flex items-start gap-3">
                <span className={cn("grid size-11 shrink-0 place-items-center rounded-lg text-lg font-extrabold", on ? "bg-primary text-primary-foreground" : "bg-border text-muted-foreground")}>{n}</span>
                <div className="min-w-0"><h2 className="text-sm font-bold leading-tight">{name}</h2>{hasTarget ? <Chip tone="good" className="mt-1">Has a target</Chip> : null}</div>
              </div>
              {on ? (
                <ul className="mt-3 space-y-1 text-xs">{codes.map((c) => <li key={c}><span className="font-bold">{c}</span> {kpi(c).name}</li>)}</ul>
              ) : <p className="mt-3 text-xs">No KPI is mapped to this goal yet.</p>}
            </section>
          );
        })}
      </div>
    </>
  );
}
