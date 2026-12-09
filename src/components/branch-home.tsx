import { useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, PageHeader, Panel, Stat, StatusChip } from "@/components/pp";
import { QuickEntry } from "@/components/quick-entry";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useData } from "@/lib/data";
import { fmtDate, num } from "@/lib/format";
import type { DataTask } from "@/lib/reference";
import { awaitsApproval, awaitsBranchHead, canDecideForBranch, isApproved, isOpen, validateValue, variancePct } from "@/lib/rules";
import { useApp } from "@/lib/store";

function useBranch() {
  const { branchName } = useData();
  const { me, tasks } = useApp();
  return {
    name: `${branchName(me.branch)} branch`,
    open: tasks.filter((t) => isOpen(t.status)),
    /** Entered and not yet fully approved: with the branch head first, then with head office. */
    waiting: tasks.filter((t) => awaitsApproval(t.status)).sort((a, b) => a.due.localeCompare(b.due)),
    approved: tasks.filter((t) => isApproved(t.status)),
  };
}

/** Home of a branch data entry officer: type the branch's figures and see what the branch head decided. */
export function BranchEntryHome() {
  const { kpi } = useData();
  const { me } = useApp();
  const { name, open, waiting, approved } = useBranch();
  const declined = open.filter((t) => t.status === "rejected");
  return (
    <>
      <PageHeader title={name} subtitle={`Welcome, ${me.name}. Enter your branch's figures below. Your branch head approves them, then head office.`} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat label="To enter" value={open.length} hint={declined.length > 0 ? `${declined.length} declined, to correct` : "Waiting for a figure"} tone={declined.length > 0 ? "rust" : "info"} />
        <Stat label="Waiting for approval" value={waiting.length} hint="Branch head first, then head office" tone="warn" />
        <Stat label="Approved" value={approved.length} hint="Done" tone="good" />
      </div>
      <QuickEntry title="Figures to enter" />
      <Panel title={`Waiting for approval (${waiting.length})`}>
        {waiting.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing is waiting for approval.</p>
        ) : (
          <ul className="divide-y divide-border text-sm">
            {waiting.map((t) => (
              <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                <span className="min-w-0 truncate"><span className="font-semibold">{kpi(t.kpi).name}</span> · {t.period}</span>
                <span className="flex items-center gap-2 font-semibold">{num(t.value ?? 0, 1)} {kpi(t.kpi).unit} {awaitsBranchHead(t) ? <Chip tone="warn">With branch head</Chip> : <Chip tone="info">With head office</Chip>}</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}

/** Home of a branch head: one list of the figures entered for the branch, each with Approve and Decline. */
export function BranchHeadHome() {
  const { kpi } = useData();
  const { me, role, patchTask } = useApp();
  const { name, open, waiting: sent, approved } = useBranch();
  const waiting = sent.filter(awaitsBranchHead);
  const [declining, setDeclining] = useState<DataTask | null>(null);
  const [reason, setReason] = useState("");
  const approve = (t: DataTask) => {
    patchTask(t.id, { branchApprovedBy: me.name }, "approved", `${num(t.value ?? 0, 1)} ${kpi(t.kpi).unit} approved by the branch head, sent to head office`);
    toast.success(`${kpi(t.kpi).name} approved`, { description: "Sent to head office for the final check." });
  };
  return (
    <>
      <PageHeader title={name} subtitle={`Welcome, ${me.name}. Approve or decline the figures entered for your branch. Approved figures go to head office for the final check.`} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat label="Waiting for you" value={waiting.length} hint="Entered, not yet approved" tone={waiting.length > 0 ? "warn" : "good"} />
        <Stat label="With head office" value={sent.length - waiting.length} hint="Approved by you, final check pending" tone="info" />
        <Stat label="Fully approved" value={approved.length} hint="Done" tone="good" />
      </div>
      <Panel title={`To approve (${waiting.length})`}>
        {waiting.length === 0 ? (
          <EmptyState title="Nothing to approve" hint="Figures appear here as soon as your branch enters them." />
        ) : (
          <ul className="divide-y divide-border">
            {waiting.map((t) => {
              const def = kpi(t.kpi);
              const flag = validateValue({
                value: t.value, min: def.min, max: def.max, prev: t.hasPrev ? t.prev : null, thresholdPct: def.threshold,
                unit: def.unit, expectedUnit: def.unit, period: t.period, expectedPeriod: t.period,
              })[0];
              const change = t.hasPrev && t.value !== null ? Math.round(variancePct(t.value, t.prev)) : null;
              const can = canDecideForBranch(role, me, t);
              return (
                <li key={t.id} className="grid gap-3 py-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                  <div className="min-w-0">
                    <p className="font-semibold">{def.name} <span className="font-normal text-muted-foreground">· {t.period}</span></p>
                    <p className="mt-1 text-2xl font-extrabold">{num(t.value ?? 0, 1)} <span className="text-sm font-semibold text-muted-foreground">{def.unit}</span></p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {t.hasPrev ? `Last period ${num(t.prev, 1)} ${def.unit}${change === null ? "" : ` (${change > 0 ? "+" : ""}${change}%)`} · ` : ""}
                      Entered by {t.enteredBy ?? "unknown"} · due {fmtDate(t.due)}
                    </p>
                    {flag ? <p className="mt-1 text-sm font-medium text-rust">Check this one: {flag.message}</p> : null}
                    {!can ? <p className="mt-1 text-sm text-muted-foreground">You entered this figure, so someone else must approve it.</p> : null}
                  </div>
                  <div className="flex gap-2">
                    <Button className="px-6 font-bold" disabled={!can} onClick={() => approve(t)}>Approve</Button>
                    <Button variant="outline" disabled={!can} onClick={() => { setDeclining(t); setReason(""); }}>Decline</Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Panel>
      {open.length > 0 ? (
        <Panel title={`Still to be entered (${open.length})`} className="mt-5">
          <ul className="divide-y divide-border text-sm">
            {open.map((t) => (
              <li key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2.5">
                <span className="min-w-0 truncate"><span className="font-semibold">{kpi(t.kpi).name}</span> · {t.period} · due {fmtDate(t.due)}</span>
                <StatusChip status={t.status} />
              </li>
            ))}
          </ul>
        </Panel>
      ) : null}
      <Dialog open={declining !== null} onOpenChange={(o) => !o && setDeclining(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Decline this figure</DialogTitle>
            <DialogDescription>It goes back to your data entry officer with your reason, to be entered again.</DialogDescription>
          </DialogHeader>
          <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Say what looks wrong" aria-label="Reason for declining" />
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeclining(null)}>Cancel</Button>
            <Button
              variant="destructive"
              disabled={reason.trim().length < 5}
              onClick={() => {
                if (declining && canDecideForBranch(role, me, declining)) {
                  patchTask(declining.id, { status: "rejected", rejection: reason.trim() }, "rejected", reason.trim());
                  toast.success(`${kpi(declining.kpi).name} declined`, { description: "Sent back to be entered again." });
                }
                setDeclining(null);
              }}
            >
              Decline
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
