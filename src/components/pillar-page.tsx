import { useState } from "react";
import { toast } from "sonner";

import { SeriesChart, type SeriesDef } from "@/components/charts";
import { Bar, Chip, EmptyState, PageHeader, Panel, Ring } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useData, type Data } from "@/lib/data";
import { PILLAR_NAME, type Pillar } from "@/lib/reference";
import { num } from "@/lib/format";

type ChartDef = {
  id: string;
  title: string;
  unit: string;
  series: SeriesDef[];
  additive: boolean;
  dept: string;
  source: "API" | "Manual";
  enteredBy: string;
  approvedBy: string;
};
const c = (
  id: string, title: string, unit: string, series: SeriesDef[], additive: boolean, dept: string,
  source: ChartDef["source"], enteredBy: string, approvedBy = "Dilani Fernando",
): ChartDef => ({ id, title, unit, series, additive, dept, source, enteredBy, approvedBy });
const G = "var(--primary)";
const B = "var(--info)";
const A = "var(--warn)";

const CHARTS: Record<Pillar, ChartDef[]> = {
  E: [
    c("electricity", "Electricity by quarter", "kWh", [{ key: "electricity", name: "Electricity", color: G, kind: "bar" }], true, "Premises and Facilities", "Manual", "Branch data owners"),
    c("fuel", "Fuel", "litres", [{ key: "fuel", name: "Generator and fleet fuel", color: A, kind: "bar" }], true, "Premises and Facilities", "Manual", "Branch data owners"),
    c("scope", "Scope 1 and Scope 2 emissions", "tCO2e", [{ key: "scope1", name: "Scope 1", color: A }, { key: "scope2", name: "Scope 2", color: B }], true, "Premises and Facilities", "Manual", "Calculated from approved activity data"),
    c("water", "Water", "m3", [{ key: "water", name: "Water", color: B, kind: "area" }], true, "Procurement", "Manual", "Branch data owners"),
    c("paper", "Paper", "kg", [{ key: "paper", name: "Paper", color: G, kind: "bar" }], true, "Procurement", "Manual", "Chathura Wickramasinghe"),
    c("greenLoans", "Green loans outstanding", "LKR mn", [{ key: "greenLoans", name: "Green loans outstanding", color: G, kind: "area" }], true, "Credit", "API", "API sync, core banking"),
  ],
  S: [
    c("S", "Social rating trend", "%", [{ key: "S", name: "Social rating", color: G }], false, "Human Resources", "Manual", "Calculated from approved values"),
    c("salary", "Average salary", "LKR '000", [{ key: "salary", name: "Average salary", color: B, kind: "bar" }], false, "Human Resources", "API", "API sync, HR and payroll"),
    c("training", "Training hours per employee", "hours", [{ key: "training", name: "Training hours", color: G, kind: "area" }], false, "Human Resources", "API", "API sync, HR and payroll"),
    c("joiners", "Joiners vs leavers", "people", [{ key: "joiners", name: "Joiners", color: G, kind: "bar", stack: "a" }, { key: "leavers", name: "Leavers", color: A, kind: "bar", stack: "a" }], true, "Human Resources", "API", "API sync, HR and payroll"),
    c("incidents", "Workplace incidents", "count", [{ key: "incidents", name: "Incidents", color: A, kind: "bar" }], true, "Human Resources", "Manual", "Shalini Rajapaksha"),
    c("community", "Community investment", "LKR mn", [{ key: "community", name: "Community investment", color: G, kind: "area" }], true, "CSR", "Manual", "Sajith Bandara"),
    c("gender", "Male and female representation", "%", [{ key: "male", name: "Male", color: B, kind: "bar", stack: "a" }, { key: "female", name: "Female", color: G, kind: "bar", stack: "a" }], false, "Human Resources", "API", "API sync, HR and payroll"),
  ],
  G: [
    c("G", "Governance rating trend", "%", [{ key: "G", name: "Governance rating", color: G }], false, "Compliance", "Manual", "Calculated from approved values"),
    c("womenMgmt", "Women in management", "%", [{ key: "womenMgmt", name: "Women in management", color: G, kind: "area" }], false, "Human Resources", "API", "API sync, HR and payroll"),
    c("ethics", "Ethics training sessions", "count", [{ key: "ethics", name: "Sessions", color: B, kind: "bar" }], true, "Compliance", "Manual", "Iresha De Silva"),
    c("audit", "Internal audit findings", "count", [{ key: "audit", name: "Findings", color: A, kind: "bar" }], true, "Compliance", "Manual", "Iresha De Silva"),
    c("board", "Board meetings", "count", [{ key: "board", name: "Meetings", color: G, kind: "bar" }], true, "Compliance", "Manual", "Iresha De Silva"),
    c("transparency", "Transparency reports", "count", [{ key: "transparency", name: "Reports", color: B, kind: "bar" }], true, "Compliance", "Manual", "Iresha De Silva"),
  ],
};

export type PillarSearch = { view: string; region: string; dept: string };

function rows(def: ChartDef, s: PillarSearch, { BRANCHES, QUARTERS, SERIES }: Pick<Data, "BRANCHES" | "QUARTERS" | "SERIES">) {
  const weight = s.region === "all" || !def.additive ? 1 : BRANCHES.filter((b) => b.region === s.region).reduce((a, b) => a + b.weight, 0);
  const quarterly = QUARTERS.map((q, i) => {
    const row: Record<string, string | number> = { q };
    for (const sr of def.series) row[sr.key] = Math.round((SERIES[sr.key]?.[i] ?? 0) * weight * 10) / 10;
    return row;
  });
  if (s.view !== "year") return quarterly;
  const years = [...new Set(QUARTERS.map((q) => q.slice(0, 2)))].map((yy) => {
    const idx = QUARTERS.map((q, i) => (q.startsWith(yy) ? i : -1)).filter((i) => i >= 0);
    const from = idx[0] ?? 0;
    return { label: idx.length < 4 ? `20${yy} (${idx.length} quarter${idx.length === 1 ? "" : "s"})` : `20${yy}`, from, to: from + idx.length };
  });
  return years.map((y) => {
    const row: Record<string, string | number> = { q: y.label };
    for (const sr of def.series) {
      const vals = quarterly.slice(y.from, y.to).map((r) => Number(r[sr.key] ?? 0));
      const sum = vals.reduce((a, b) => a + b, 0);
      row[sr.key] = Math.round((def.additive ? sum : sum / vals.length) * 10) / 10;
    }
    return row;
  });
}

export function PillarPage({ pillar, search, onSearch }: { pillar: Pillar; search: PillarSearch; onSearch: (patch: Partial<PillarSearch>) => void }) {
  const data = useData();
  const { DEPARTMENTS, PILLAR_BARS, QUARTERS, REGIONS, SERIES } = useData();
  const [open, setOpen] = useState<ChartDef | null>(null);
  const value = SERIES[pillar]?.at(-1) ?? 0;
  const charts = CHARTS[pillar].filter((d) => search.dept === "all" || d.dept === search.dept);
  const depts = DEPARTMENTS.filter((d) => CHARTS[pillar].some((x) => x.dept === d));
  return (
    <>
      <PageHeader title={PILLAR_NAME[pillar]} subtitle={`${PILLAR_NAME[pillar]} rating and the figures behind it. Every chart opens the underlying values and where they came from.`}>
        <Select value={search.view} onValueChange={(v) => onSearch({ view: v })}>
          <SelectTrigger className="w-36 bg-card" aria-label="Period"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="quarter">By quarter</SelectItem>
            <SelectItem value="year">By year</SelectItem>
          </SelectContent>
        </Select>
        <Select value={search.region} onValueChange={(v) => onSearch({ region: v })}>
          <SelectTrigger className="w-44 bg-card" aria-label="Region"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All regions</SelectItem>
            {REGIONS.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={search.dept} onValueChange={(v) => onSearch({ dept: v })}>
          <SelectTrigger className="w-52 bg-card" aria-label="Department"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All departments</SelectItem>
            {depts.map((d) => <SelectItem key={d} value={d}>{d}</SelectItem>)}
          </SelectContent>
        </Select>
      </PageHeader>

      <Panel title={`${PILLAR_NAME[pillar]} rating`} className="mb-5">
        <div className="grid items-center gap-6 md:grid-cols-[auto_minmax(0,1fr)]">
          <Ring value={value} size={140} stroke={14} label={`${PILLAR_NAME[pillar]} rating`} sub={`Latest quarter: ${QUARTERS.at(-1)}`} />
          <div className="grid gap-x-8 gap-y-3 sm:grid-cols-2">
            {PILLAR_BARS[pillar].map((b) => <Bar key={b.label} label={b.label} value={b.value} tip={b.tip} />)}
          </div>
        </div>
      </Panel>

      {charts.length === 0 ? (
        <EmptyState title="No charts for this department" hint="This department does not supply figures for this pillar. Choose All departments to see every chart." />
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {charts.map((d) => (
            <Panel
              key={d.id}
              title={d.title}
              action={<Button size="sm" variant="outline" className="h-7 bg-card text-xs" onClick={() => setOpen(d)}>View data</Button>}
            >
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                <span>Unit: {d.unit}</span>
                {search.region !== "all" ? <Chip tone={d.additive ? "info" : "neutral"}>{d.additive ? search.region : "Bank-wide figure"}</Chip> : null}
              </div>
              <SeriesChart data={rows(d, search, data)} series={d.series} legend={d.series.length > 1} />
            </Panel>
          ))}
        </div>
      )}

      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          {open ? (
            <>
              <SheetHeader>
                <SheetTitle>{open.title}</SheetTitle>
                <SheetDescription>The values behind this chart, where each came from and who approved it.</SheetDescription>
              </SheetHeader>
              <div className="overflow-x-auto px-4 pb-6">
                <table className="w-full text-sm">
                  <thead className="text-left text-[11px] uppercase text-muted-foreground">
                    <tr className="border-b border-border">
                      <th className="py-2 pr-3">Period</th>
                      {open.series.map((s) => <th key={s.key} className="py-2 pr-3">{s.name} ({open.unit})</th>)}
                      <th className="py-2 pr-3">Source</th>
                      <th className="py-2 pr-3">Status</th>
                      <th className="py-2 pr-3">Entered by</th>
                      <th className="py-2 pr-3">Approved by</th>
                      <th className="py-2">Evidence</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows(open, { ...search, view: "quarter" }, data).map((r, i) => (
                      <tr key={String(r["q"])} className="border-b border-border">
                        <td className="py-2 pr-3 font-semibold">{r["q"]}</td>
                        {open.series.map((s) => <td key={s.key} className="py-2 pr-3 tabular-nums">{num(Number(r[s.key] ?? 0), 1)}</td>)}
                        <td className="py-2 pr-3"><Chip tone={open.source === "API" ? "info" : "neutral"}>{open.source}</Chip></td>
                        <td className="py-2 pr-3"><Chip tone={i === QUARTERS.length - 1 ? "good" : "neutral"}>{i === QUARTERS.length - 1 ? "Approved" : "Locked"}</Chip></td>
                        <td className="py-2 pr-3">{open.enteredBy}</td>
                        <td className="py-2 pr-3">{open.approvedBy}</td>
                        <td className="py-2">
                          <button
                            type="button"
                            className="font-semibold text-primary hover:underline"
                            onClick={() => toast("Sample evidence file", { description: "Real evidence files open here once file storage is added in step 2." })}
                          >
                            {open.source === "API" ? "sync-log.json" : `${open.id}-${String(r["q"]).replace(" ", "")}.pdf`}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
