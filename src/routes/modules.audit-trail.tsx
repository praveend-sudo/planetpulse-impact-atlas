import { createFileRoute } from "@tanstack/react-router";
import { Lock } from "lucide-react";
import { useState } from "react";

import { Chip, EmptyState, PageHeader, Panel, type ChipTone } from "@/components/pp";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { type AuditAction } from "@/lib/reference";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/audit-trail")({
  head: () => pageHead("Audit trail", "A record that cannot be edited of who created, extracted, edited, submitted, approved, rejected, exported or synced each value."),
  component: AuditTrail,
});
const TONE: Record<AuditAction, ChipTone> = { created: "neutral", extracted: "warn", edited: "info", submitted: "info", approved: "good", rejected: "bad", exported: "mint", synced: "neutral" };

function AuditTrail() {
  const { KPIS } = useData();
  const { audit } = useApp();
  const [f, setF] = useState({ kpi: "all", actor: "all", action: "all", date: "" });
  const actors = [...new Set(audit.map((a) => a.actor))];
  const rows = audit.filter((a) => (f.kpi === "all" || a.kpi === f.kpi) && (f.actor === "all" || a.actor === f.actor) && (f.action === "all" || a.action === f.action) && (f.date === "" || a.at.startsWith(f.date)));
  return (
    <>
      <PageHeader title="Audit trail" subtitle="Every change to every number, newest first. Entries cannot be edited or removed.">
        <Chip tone="neutral"><Lock className="size-3" /> Read-only record</Chip>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2">
        <Select value={f.kpi} onValueChange={(v) => setF({ ...f, kpi: v })}><SelectTrigger className="w-56 bg-card" aria-label="KPI"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All KPIs</SelectItem>{KPIS.map((k) => <SelectItem key={k.code} value={k.code}>{k.code} {k.name}</SelectItem>)}</SelectContent></Select>
        <Select value={f.actor} onValueChange={(v) => setF({ ...f, actor: v })}><SelectTrigger className="w-52 bg-card" aria-label="User"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All users</SelectItem>{actors.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent></Select>
        <Select value={f.action} onValueChange={(v) => setF({ ...f, action: v })}><SelectTrigger className="w-44 bg-card" aria-label="Action"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">All actions</SelectItem>{(Object.keys(TONE) as AuditAction[]).map((a) => <SelectItem key={a} value={a} className="capitalize">{a}</SelectItem>)}</SelectContent></Select>
        <Input type="date" aria-label="Date" className="w-44 bg-card" value={f.date} onChange={(e) => setF({ ...f, date: e.target.value })} />
      </div>
      <Panel title={`${rows.length} entries`}>
        {rows.length === 0 ? <EmptyState title="No entries match" hint="Clear a filter to see more of the trail." /> : (
          <ol className="relative space-y-4 border-l-2 border-border pl-5">
            {rows.map((a) => (
              <li key={a.id} className="relative text-sm">
                <span className="absolute -left-[27px] top-1.5 size-3 rounded-full border-2 border-card bg-primary" />
                <p className="flex flex-wrap items-center gap-2"><Chip tone={TONE[a.action]} className="capitalize">{a.action}</Chip><span className="font-semibold">{a.entity}</span>{a.kpi ? <Chip tone="neutral">{a.kpi}</Chip> : null}</p>
                <p>{a.detail}</p>
                <p className="text-xs text-muted-foreground">{a.actor} · {fmtDate(a.at)}, {a.at.slice(11)} (Sri Lanka time)</p>
              </li>
            ))}
          </ol>
        )}
      </Panel>
    </>
  );
}
