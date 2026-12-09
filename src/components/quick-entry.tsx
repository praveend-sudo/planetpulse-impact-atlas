import { Link } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EmptyState, OverdueChip, Panel } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useData } from "@/lib/data";
import { fmtDate, num } from "@/lib/format";
import type { DataTask } from "@/lib/reference";
import { canEnterTask, isBranchRole, isOpen, readNumber, validateValue } from "@/lib/rules";
import { useApp } from "@/lib/store";

function Row({ t }: { t: DataTask }) {
  const { branchName, kpi } = useData();
  const { patchTask, addAlert, me, role } = useApp();
  const approver = isBranchRole(role) ? "branch head" : "checker";
  const def = kpi(t.kpi);
  const [raw, setRaw] = useState("");
  const value = raw.trim() === "" ? null : readNumber(raw);
  const where = t.branch ? branchName(t.branch) : t.dept;
  // The same checks as the full form; the unit and period are the ones the request asks for.
  const checks = value === null ? [] : validateValue({
    value, min: def.min, max: t.branch ? def.max : Math.max(def.max, def.latest * 3), prev: t.hasPrev ? t.prev : null,
    thresholdPct: def.threshold, unit: def.unit, expectedUnit: def.unit, period: t.period, expectedPeriod: t.period,
  });
  const submit = () => {
    if (value === null) return;
    const flagged = checks.length > 0;
    patchTask(
      t.id,
      { value, status: flagged ? "submitted" : "checked", source: "manual", enteredBy: me.name, rejection: null },
      "submitted",
      `${num(value, 1)} ${def.unit} entered by quick entry${flagged ? ", flagged by rule checks" : ", passed all rule checks"}`,
    );
    if (flagged) {
      addAlert({ type: "outlier", message: `${def.name}, ${where}: ${checks[0]?.message ?? "outside limits"}`, channel: "In-app", link: "/modules/approvals", task: { kind: "data", id: t.id } });
      toast.warning(`${t.id} submitted with a flag`, { description: `The ${approver} will see that this value is outside the usual limits.` });
    } else {
      toast.success(`${t.id} sent to the ${approver}`);
    }
  };
  return (
    <li className="grid gap-3 py-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="min-w-0">
        <Link to="/modules/data-collection/$taskId" params={{ taskId: t.id }} className="font-semibold hover:underline">{def.name}, {where}</Link>
        <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {t.id} · {t.period} · due {fmtDate(t.due)}{t.hasPrev ? ` · last period ${num(t.prev, 1)} ${def.unit}` : ""} <OverdueChip due={t.due} status={t.status} />
        </p>
        {t.rejection ? <p className="mt-0.5 text-xs text-rate-red">Sent back: {t.rejection}</p> : null}
        {checks[0] ? <p className="mt-0.5 text-xs font-medium text-rust">{checks[0].message} You can still submit, and the {approver} will be told.</p> : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          inputMode="decimal" value={raw} onChange={(e) => setRaw(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") submit(); }}
          aria-label={`Value for ${t.id}`} placeholder={t.hasPrev ? num(t.prev, 1) : "Value"} className="h-10 w-32 text-base font-semibold"
        />
        <span className="w-16 text-sm text-muted-foreground">{def.unit}</span>
        <Button onClick={submit} disabled={value === null}>Submit</Button>
        <Button asChild variant="outline" size="icon" aria-label={`Scan a document for ${t.id}`} title="Scan a document instead">
          <Link to="/modules/extraction" search={{ task: t.id }}><ScanLine className="size-4" /></Link>
        </Button>
      </div>
    </li>
  );
}

/** Every open data request of the user as one simple list: type the number and submit. */
export function QuickEntry({ title = "Quick entry" }: { title?: string }) {
  const { tasks, role, me } = useApp();
  const branch = isBranchRole(role);
  const open = tasks.filter((t) => (isOpen(t.status) || t.status === "extracted") && canEnterTask(role, me, t)).sort((a, b) => a.due.localeCompare(b.due));
  return (
    <Panel title={`${title} (${open.length})`} className="mb-5">
      {open.length === 0 ? (
        <EmptyState title="Nothing to enter" hint={branch ? "Every data request of your branch has a value. New requests appear here when the next period opens." : "Every data request of your department has a value. New requests appear here when the next period opens."} />
      ) : (
        <>
          <p className="mb-1 text-sm text-muted-foreground">Type the figure and press Submit. It goes to the {branch ? "branch head" : "checker"}, who approves it. To read the figure from a bill or report instead, use the scan button.</p>
          <ul className="divide-y divide-border">{open.map((t) => <Row key={t.id} t={t} />)}</ul>
        </>
      )}
    </Panel>
  );
}
