import { useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, PageHeader, Panel, Stat, StatusChip } from "@/components/pp";
import { QuickEntry } from "@/components/quick-entry";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { useData } from "@/lib/data";
import { fmtDate, num } from "@/lib/format";
import type { DataTask } from "@/lib/reference";
import { awaitsApproval, awaitsBranchHead, awaitsHeadOffice, canDecideForBranch, canEditEntered, isApproved, isOpen, readNumber, validateValue, variancePct } from "@/lib/rules";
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

/** One figure already entered for the branch: shown with where it is, and editable until it is approved. */
function EnteredRow({ t }: { t: DataTask }) {
  const { kpi } = useData();
  const { me, role, patchTask } = useApp();
  const def = kpi(t.kpi);
  const [raw, setRaw] = useState<string | null>(null);
  const value = raw === null || raw.trim() === "" ? null : readNumber(raw);
  const editable = canEditEntered(role, me, t);
  const save = () => {
    if (value === null || !editable) return;
    if (value === t.value) { setRaw(null); return; }
    // The same checks as a first entry; an edited figure starts the approval again.
    const flagged = validateValue({
      value, min: def.min, max: def.max, prev: t.hasPrev ? t.prev : null, thresholdPct: def.threshold,
      unit: def.unit, expectedUnit: def.unit, period: t.period, expectedPeriod: t.period,
    }).length > 0;
    patchTask(
      t.id,
      { value, status: flagged ? "submitted" : "checked", source: "manual", enteredBy: me.name, rejection: null, branchApprovedBy: null },
      "edited",
      `Changed from ${num(t.value ?? 0, 1)} to ${num(value, 1)} ${def.unit} while waiting for approval${flagged ? ", flagged by rule checks" : ""}`,
    );
    toast.success(`${def.name} updated`, { description: "Sent to your branch head again." });
    setRaw(null);
  };
  return (
    <li className="grid gap-2 py-2.5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="min-w-0">
        <p className="truncate"><span className="font-semibold">{def.name}</span> · {t.period}</p>
        <p className="text-xs text-muted-foreground">Entered by {t.enteredBy ?? "unknown"}</p>
      </div>
      {raw === null ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{num(t.value ?? 0, 1)} {def.unit}</span>
          {isApproved(t.status) ? <Chip tone="good">Approved</Chip> : awaitsBranchHead(t) ? <Chip tone="warn">With branch head</Chip> : <Chip tone="info">With head office</Chip>}
          {editable ? <Button variant="outline" size="sm" aria-label={`Edit ${def.name}, ${t.period}`} onClick={() => setRaw(String(t.value ?? ""))}>Edit</Button> : null}
        </div>
      ) : (
        <div className="flex flex-wrap items-center gap-2">
          <Input
            autoFocus inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter") save(); if (e.key === "Escape") setRaw(null); }}
            aria-label={`New value for ${def.name}, ${t.period}`} className="h-9 w-32 font-semibold"
          />
          <span className="text-muted-foreground">{def.unit}</span>
          <Button size="sm" onClick={save} disabled={value === null}>Save</Button>
          <Button size="sm" variant="ghost" onClick={() => setRaw(null)}>Cancel</Button>
        </div>
      )}
    </li>
  );
}

/** Home of a branch data entry officer: type the branch's figures and see what the branch head decided. */
export function BranchEntryHome() {
  const { me } = useApp();
  const { name, open, waiting, approved } = useBranch();
  const declined = open.filter((t) => t.status === "rejected");
  const entered = [...waiting, ...approved];
  return (
    <>
      <PageHeader title={name} subtitle={`Welcome, ${me.name}. Enter your branch's figures below. Your branch head approves them, then head office.`} />
      <div className="mb-5 grid gap-4 sm:grid-cols-3">
        <Stat label="To enter" value={open.length} hint={declined.length > 0 ? `${declined.length} declined, to correct` : "Waiting for a figure"} tone={declined.length > 0 ? "rust" : "info"} />
        <Stat label="Waiting for approval" value={waiting.length} hint="Branch head first, then head office" tone="warn" />
        <Stat label="Approved" value={approved.length} hint="Done" tone="good" />
      </div>
      <QuickEntry title="Figures to enter" />
      <Panel title={`Figures entered (${entered.length})`}>
        {entered.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing has been entered yet.</p>
        ) : (
          <>
            <p className="mb-1 text-sm text-muted-foreground">You can edit a figure until it is approved. An edited figure goes back to your branch head.</p>
            <ul className="max-h-[560px] divide-y divide-border overflow-y-auto text-sm">{entered.map((t) => <EnteredRow key={t.id} t={t} />)}</ul>
          </>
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
  const withHeadOffice = sent.filter(awaitsHeadOffice);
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
        <Stat label="Waiting for review" value={waiting.length} hint="Entered, not yet approved" tone={waiting.length > 0 ? "warn" : "good"} />
        <Stat label="With head office" value={withHeadOffice.length} hint="Branch-approved, final check pending" tone="info" />
        <Stat label="Fully approved" value={approved.length} hint="Done" tone="good" />
      </div>
      <Panel title={`Waiting for review (${waiting.length})`}>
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
      {[
        { title: "With head office", items: withHeadOffice, empty: "No figures are waiting for the head office check.", tone: "info" as const },
        { title: "Fully approved", items: approved, empty: "No figures have completed the final head office check yet.", tone: "good" as const },
      ].map(({ title, items, empty, tone }) => (
        <Panel key={title} title={`${title} (${items.length})`} className="mt-5">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">{empty}</p>
          ) : (
            <ul className="divide-y divide-border text-sm">
              {items.map((t) => (
                <li key={t.id} className="grid gap-2 py-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
                  <div className="min-w-0">
                    <p className="font-semibold">{kpi(t.kpi).name} <span className="font-normal text-muted-foreground">· {t.period}</span></p>
                    <p className="mt-1 text-xs text-muted-foreground">Entered by {t.enteredBy ?? "unknown"} · due {fmtDate(t.due)}</p>
                    {t.branchApprovedBy ? <p className="mt-1 text-xs text-muted-foreground">Branch-approved by {t.branchApprovedBy}</p> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-semibold">{num(t.value ?? 0, 1)} {kpi(t.kpi).unit}</span>
                    <Chip tone={tone}>{title}</Chip>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      ))}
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
