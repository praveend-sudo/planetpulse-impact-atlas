import { createFileRoute } from "@tanstack/react-router";
import { Download, FileCog, Lock } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Bar, Chip, PageHeader, Panel, type ChipTone } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { type ReportId, type ReportStatus } from "@/lib/reference";
import { pageHead } from "@/lib/head";
import { canFinalise, isApproved, reportCompleteness } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/reports")({
  head: () => pageHead("Reports", "The CBSL quarterly return, SLFRS S1 and S2 pack, GRI content index and board ESG dashboard, filled from approved values."),
  component: Reports,
});
const TONE: Record<ReportStatus, ChipTone> = { Draft: "neutral", "In review": "warn", Final: "good" };

function Reports() {
  const { REPORTS, kpi } = useData();
  const { tasks, reportStatus, setReportStatus, role, log, readOnly } = useApp();
  const [period, setPeriod] = useState<Partial<Record<ReportId, string>>>({});
  return (
    <>
      <PageHeader title="Reports" subtitle="Each report fills itself from approved values. A report cannot be marked Final until every value that feeds it is approved." />
      <div className="grid gap-5 lg:grid-cols-2">
        {REPORTS.map((r) => {
          const feeding = tasks.filter((t) => r.feeds.includes(t.kpi));
          const statuses = feeding.map((t) => t.status);
          const pct = reportCompleteness(statuses);
          const ok = canFinalise(statuses);
          const status = reportStatus[r.id];
          const waiting = feeding.filter((t) => !isApproved(t.status)).length;
          const p = period[r.id] ?? r.periods[0] ?? "";
          return (
            <Panel key={r.id} title={r.title} action={<Chip tone={TONE[status]}>{status}</Chip>}>
              <p className="text-xs font-semibold text-primary">{r.basis}</p>
              <p className="mt-1 text-sm text-muted-foreground">{r.description}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                <Select value={p} onValueChange={(v) => setPeriod({ ...period, [r.id]: v })}>
                  <SelectTrigger className="w-36" aria-label={`Period for ${r.title}`}><SelectValue /></SelectTrigger>
                  <SelectContent>{r.periods.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                </Select>
                <div className="min-w-40 flex-1"><Bar label="Completeness" value={pct} tone={pct === 100 ? "green" : pct >= 60 ? "amber" : "red"} /></div>
              </div>
              <p className="mt-3 text-xs font-bold uppercase text-muted-foreground">KPIs that feed this report</p>
              <div className="mt-1 flex flex-wrap gap-1">{r.feeds.map((c) => <Chip key={c} tone="info" className="cursor-help"><span title={kpi(c).name}>{c}</span></Chip>)}</div>
              {!ok ? <p className="mt-3 flex items-start gap-2 rounded-lg bg-warn/20 p-2 text-xs"><Lock className="mt-0.5 size-3.5 shrink-0" /> Final is blocked: {waiting} of {feeding.length} sample values that feed this report are not approved yet.</p> : null}
              <div className="mt-4 flex flex-wrap gap-2">
                <Button variant="outline" disabled={readOnly} onClick={() => { setReportStatus(r.id, status === "Draft" ? "In review" : status); toast.success(`${r.title} generated for ${p}`, { description: `Filled from approved values, ${pct}% complete.` }); }}><FileCog className="size-4" /> Generate</Button>
                {r.exports.map((e) => (
                  <Button key={e} variant="outline" disabled={readOnly} onClick={() => { log("exported", `${r.title}, ${p}`, `Export to ${e} requested`); toast(`Export to ${e} is added in step 8`, { description: "The request is recorded in the audit trail." }); }}><Download className="size-4" /> Export to {e}</Button>
                ))}
                <Button disabled={readOnly || !ok || role !== "esg_head" || status === "Final"} onClick={() => { setReportStatus(r.id, "Final"); toast.success(`${r.title} marked Final`); }}>Mark as Final</Button>
              </div>
              {role !== "esg_head" ? <p className="mt-2 text-xs text-muted-foreground">Only the ESG Head can mark a report Final.</p> : null}
            </Panel>
          );
        })}
      </div>
    </>
  );
}
