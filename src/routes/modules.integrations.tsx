import { createFileRoute } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { useState } from "react";

import { Chip, EmptyState, PageHeader, Panel, type ChipTone } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useData } from "@/lib/data";
import { num } from "@/lib/format";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/modules/integrations")({
  head: () => pageHead("Integrations", "Connectors to core banking, HR and payroll, ERP and facilities, with sync logs and field mapping."),
  component: Integrations,
});
const TONE: Record<string, ChipTone> = { Connected: "good", Error: "bad", "Not configured": "neutral" };

function Integrations() {
  const { CONNECTORS, kpi } = useData();
  const [open, setOpen] = useState<{ id: string; tab: "log" | "map" } | null>(null);
  const c = CONNECTORS.find((x) => x.id === open?.id);
  return (
    <>
      <PageHeader title="Integrations" subtitle="Connectors bring figures in automatically. Values from a connector pass the same checks as values typed by hand." />
      <div className="grid gap-4 md:grid-cols-2">
        {CONNECTORS.map((x) => (
          <Panel key={x.id} title={x.name} action={<Chip tone={TONE[x.status] ?? "neutral"}>{x.status}</Chip>}>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Method</dt><dd>{x.method}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Schedule</dt><dd>{x.schedule}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Last sync</dt><dd>{x.lastSync}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Records received</dt><dd className="tabular-nums">{num(x.records)}</dd></div>
            </dl>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => setOpen({ id: x.id, tab: "log" })}>View sync log</Button>
              <Button variant="outline" onClick={() => setOpen({ id: x.id, tab: "map" })}>Field mapping</Button>
            </div>
          </Panel>
        ))}
      </div>
      <Sheet open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-2xl">
          {c && open ? (
            <>
              <SheetHeader><SheetTitle>{c.name}: {open.tab === "log" ? "sync log" : "field mapping"}</SheetTitle><SheetDescription>{open.tab === "log" ? "Each sync with records received, accepted and rejected." : "How each source field becomes a KPI value."}</SheetDescription></SheetHeader>
              <div className="px-4 pb-6">
                {open.tab === "log" ? (
                  c.logs.length === 0 ? <EmptyState title="No syncs yet" hint="This connector is not configured. Once it is, every sync is listed here." /> : (
                    <table className="w-full text-sm">
                      <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr className="border-b border-border"><th className="py-2 pr-2">When</th><th className="py-2 pr-2 text-right">Received</th><th className="py-2 pr-2 text-right">Accepted</th><th className="py-2 pr-2 text-right">Rejected</th><th className="py-2">Result</th></tr></thead>
                      <tbody>{c.logs.map((l) => (
                        <tr key={l.at} className="border-b border-border align-top"><td className="py-2 pr-2">{l.at}</td><td className="py-2 pr-2 text-right tabular-nums">{num(l.received)}</td><td className="py-2 pr-2 text-right tabular-nums">{num(l.accepted)}</td><td className="py-2 pr-2 text-right tabular-nums">{num(l.rejected)}</td><td className="py-2"><Chip tone={l.status === "Success" ? "good" : "bad"}>{l.status}</Chip>{l.note ? <span className="mt-1 block text-xs text-rate-red">{l.note}</span> : null}</td></tr>
                      ))}</tbody>
                    </table>
                  )
                ) : (
                  <ul className="space-y-3">
                    {c.mappings.map((m) => (
                      <li key={m.source} className="rounded-lg border border-border p-3 text-sm">
                        <p className="flex flex-wrap items-center gap-2 font-semibold"><code className="rounded bg-muted px-2 py-0.5 text-xs">{m.source}</code><ArrowRight className="size-4 text-muted-foreground" />{m.kpi} {kpi(m.kpi).name}</p>
                        <p className="mt-1 text-xs text-muted-foreground">Transformation: {m.transform} · Unit: {m.unit}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          ) : null}
        </SheetContent>
      </Sheet>
    </>
  );
}
