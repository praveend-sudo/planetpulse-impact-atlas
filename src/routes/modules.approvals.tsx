import { createFileRoute, Link } from "@tanstack/react-router";
import { CircleAlert, CircleCheck, FileText } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, PageHeader, Panel, StatusChip } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useData } from "@/lib/data";
import { SOURCE_LABEL, type DataTask, type Kpi } from "@/lib/reference";
import { fmtDate, num } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { awaitsApproval, awaitsHeadOffice, canDecideAtHeadOffice, isApproved, validateValue, variancePct } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/approvals")({
  head: () => pageHead("Approvals", "The checker inbox: compare each value with last period and its evidence, then approve or send it back."),
  component: Approvals,
});

const checksOf = (t: DataTask, def: Kpi) => {
  return validateValue({
    value: t.value, min: def.min, max: Math.max(def.max, def.latest * 3), prev: t.hasPrev ? t.prev : null, thresholdPct: def.threshold,
    unit: def.unit, expectedUnit: def.unit, period: t.period, expectedPeriod: t.period,
  });
};

function Approvals() {
  const { branchName, kpi } = useData();
  const { tasks, role, me, patchTask } = useApp();
  const [reject, setReject] = useState<DataTask | null>(null);
  const [reason, setReason] = useState("");
  const [preview, setPreview] = useState<DataTask | null>(null);
  const canAct = role === "checker" || role === "esg_head" || role === "segment_owner";
  const records = tasks.filter((t) => role !== "checker" || t.checker === me.id);
  const queue = records.filter(awaitsHeadOffice);
  const clean = queue.filter((t) => t.status === "checked" && canDecideAtHeadOffice(role, me, t));
  const approve = (t: DataTask) => {
    if (canDecideAtHeadOffice(role, me, t)) patchTask(t.id, { status: "approved", approvedBy: me.name }, "approved", `${num(t.value ?? 0, 1)} ${kpi(t.kpi).unit} approved`);
  };
  return (
    <>
      <PageHeader
        title="Approvals"
        subtitle={role === "checker" ? "Values waiting for your review. The person who entered a value can never approve it. Branch figures arrive here after the branch head has approved them." : "Every value waiting for a checker. The person who entered a value can never approve it. Branch figures arrive here after the branch head has approved them."}
      >
        <Chip tone="info">{queue.length} waiting</Chip>
        <Button
          disabled={!canAct || clean.length === 0}
          onClick={() => {
            clean.forEach(approve);
            toast.success(`${clean.length} values approved`, { description: "Only values that passed every rule check were approved." });
          }}
        >
          Bulk approve {clean.length} that passed all rules
        </Button>
      </PageHeader>
      {!canAct ? <p className="mb-4 rounded-lg bg-muted p-3 text-sm">Your role can view the inbox but not approve or reject values.</p> : null}
      <h2 className="mb-3 text-lg font-extrabold">Waiting for review ({queue.length})</h2>
      {queue.length === 0 ? (
        <EmptyState title="Nothing to review" hint="When data owners submit values they appear here with last period's value and their evidence." />
      ) : (
        <div className="space-y-4" aria-label="Waiting for review">
          {queue.map((t) => {
            const def = kpi(t.kpi);
            const checks = checksOf(t, kpi(t.kpi));
            const v = t.value === null ? 0 : variancePct(t.value, t.prev);
            const self = t.enteredBy === me.name;
            return (
              <Panel key={t.id} title={`${t.id} · ${def.name}, ${t.branch ? branchName(t.branch) : t.dept}`} action={<StatusChip status={t.status} />}>
                <div className="grid gap-4 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
                  <div>
                    <div className="grid grid-cols-3 gap-3">
                      <div className="rounded-lg bg-muted p-3"><p className="text-[11px] font-bold uppercase text-muted-foreground">This period</p><p className="text-xl font-extrabold tabular-nums">{num(t.value ?? 0, 1)}</p><p className="text-xs text-muted-foreground">{def.unit} · {t.period}</p></div>
                      <div className="rounded-lg bg-muted p-3"><p className="text-[11px] font-bold uppercase text-muted-foreground">Previous period</p><p className="text-xl font-extrabold tabular-nums">{num(t.prev, 1)}</p><p className="text-xs text-muted-foreground">{def.unit}</p></div>
                      <div className={`rounded-lg p-3 ${Math.abs(v) > def.threshold ? "bg-rate-red/15" : "bg-rate-green/15"}`}><p className="text-[11px] font-bold uppercase text-muted-foreground">Variance</p><p className="text-xl font-extrabold tabular-nums">{v > 0 ? "+" : ""}{Math.round(v)}%</p><p className="text-xs text-muted-foreground">limit {def.threshold}%</p></div>
                    </div>
                    <ul className="mt-3 space-y-1 text-sm">
                      {checks.length === 0 ? (
                        <li className="flex items-center gap-2 text-primary"><CircleCheck className="size-4" /> Passed every rule check</li>
                      ) : checks.map((c) => <li key={c.rule} className="flex items-start gap-2 text-rate-red"><CircleAlert className="mt-0.5 size-4 shrink-0" /> {c.message}</li>)}
                    </ul>
                    <p className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                      Entered by {t.enteredBy}{t.branchApprovedBy ? ` · approved by branch head ${t.branchApprovedBy}` : ""} · due {fmtDate(t.due)}
                      {t.source ? <Chip>{SOURCE_LABEL[t.source]}</Chip> : null}
                      {t.confidence !== null ? <Chip tone="warn">AI confidence {Math.round(t.confidence * 100)}%</Chip> : null}
                      {t.evidenceRequested ? <Chip tone="rust">Evidence requested</Chip> : null}
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    <button type="button" onClick={() => setPreview(t)} className="flex items-center gap-3 rounded-lg border border-border p-3 text-left hover:bg-muted">
                      <FileText className="size-8 shrink-0 text-info" />
                      <span className="min-w-0"><span className="block text-[11px] font-bold uppercase text-muted-foreground">Evidence</span><span className="block truncate text-sm font-semibold">{t.evidence ?? "Sync log from connector"}</span></span>
                    </button>
                    <div className="flex flex-wrap gap-2">
                      <Button disabled={!canAct || self} onClick={() => { approve(t); toast.success("Value approved"); }}>Approve</Button>
                      <Button variant="outline" disabled={!canDecideAtHeadOffice(role, me, t)} onClick={() => { setReject(t); setReason(""); }}>Reject</Button>
                      <Button variant="ghost" disabled={!canAct || t.evidenceRequested} onClick={() => { patchTask(t.id, { evidenceRequested: true }, "edited", "Checker asked for evidence"); toast("Evidence requested from the data owner"); }}>Request evidence</Button>
                    </div>
                    {self ? <p className="text-xs text-rust">You entered this value, so someone else must approve it.</p> : null}
                  </div>
                </div>
              </Panel>
            );
          })}
        </div>
      )}

      <div className="mt-5 space-y-5">
        {[
          { title: "Submitted for approval", items: records.filter((t) => awaitsApproval(t.status) && !awaitsHeadOffice(t)), hint: "Branch figures waiting for the branch head before your review." },
          { title: "Fully approved data", items: records.filter((t) => isApproved(t.status)), hint: "Figures that completed the final check." },
          { title: "Sent back", items: records.filter((t) => t.status === "rejected"), hint: "Figures returned for correction." },
        ].map(({ title, items, hint }) => <Panel key={title} title={`${title} (${items.length})`}>
          <p className="mb-2 text-sm text-muted-foreground">{hint}</p>
          {items.length === 0 ? <p className="text-sm text-muted-foreground">No figures here yet.</p> : <ul className="max-h-[560px] divide-y divide-border overflow-y-auto text-sm">{items.map((t) => <li key={t.id} className="grid gap-2 py-3 sm:grid-cols-[minmax(0,1fr)_auto]">
            <div className="min-w-0"><Link to="/modules/data-collection/$taskId" params={{ taskId: t.id }} className="font-semibold hover:underline">{t.id} · {kpi(t.kpi).name}, {t.branch ? branchName(t.branch) : t.dept}</Link><p className="text-xs text-muted-foreground">{t.period} · Entered by {t.enteredBy ?? "Not entered yet"}{t.branchApprovedBy ? ` · Branch-approved by ${t.branchApprovedBy}` : ""}{t.approvedBy ? ` · Approved by ${t.approvedBy}` : ""}</p>{t.rejection ? <p className="text-rust">{t.rejection}</p> : null}</div>
            <div className="flex items-center gap-2"><span className="font-semibold">{num(t.value ?? 0, 1)} {kpi(t.kpi).unit}</span><StatusChip status={t.status} /></div>
          </li>)}</ul>}
        </Panel>)}
      </div>

      <Dialog open={reject !== null} onOpenChange={(o) => !o && setReject(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject this value</DialogTitle>
            <DialogDescription>The task goes back to the data owner with your reason.</DialogDescription>
          </DialogHeader>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Say what looks wrong and what to check" aria-label="Reason for rejecting" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setReject(null)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={reason.trim().length < 5}
              onClick={() => {
                if (reject && canDecideAtHeadOffice(role, me, reject)) patchTask(reject.id, { status: "rejected", rejection: reason.trim() }, "rejected", reason.trim());
                setReject(null);
                toast("Sent back to the data owner");
              }}
            >
              Send back
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{preview?.evidence ?? "Sync log from connector"}</DialogTitle>
            <DialogDescription>Sample evidence preview. Real files open here once file storage is added in step 2.</DialogDescription>
          </DialogHeader>
          {preview ? (
            <div className="rounded-lg border border-border bg-muted p-5 font-mono text-xs leading-6">
              <p className="font-bold">{preview.source === "api" ? "CONNECTOR SYNC RECORD" : "DOCUMENT"}</p>
              <p>{kpi(preview.kpi).name}</p>
              <p>{preview.branch ? branchName(preview.branch) : preview.dept} · {preview.period}</p>
              <p>Value shown: {num(preview.value ?? 0, 1)} {kpi(preview.kpi).unit}</p>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
