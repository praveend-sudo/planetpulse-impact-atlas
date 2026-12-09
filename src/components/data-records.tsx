import { useState } from "react";
import { toast } from "sonner";
import { Chip, Panel } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useData } from "@/lib/data";
import { num } from "@/lib/format";
import type { DataTask } from "@/lib/reference";
import { awaitsApproval, awaitsBranchHead, canEditEntered, isApproved, readNumber, validateValue } from "@/lib/rules";
import { useApp } from "@/lib/store";

/** One saved figure with its approval stage and a pending-edit action. */
export function EnteredRow({ t }: { t: DataTask }) {
  const { kpi, branchName } = useData();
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
      value, min: def.min, max: t.branch ? def.max : Math.max(def.max, def.latest * 3), prev: t.hasPrev ? t.prev : null, thresholdPct: def.threshold,
      unit: def.unit, expectedUnit: def.unit, period: t.period, expectedPeriod: t.period,
    }).length > 0;
    patchTask(
      t.id,
      { value, status: flagged ? "submitted" : "checked", source: "manual", enteredBy: me.name, rejection: null, branchApprovedBy: null },
      "edited",
      `Changed from ${num(t.value ?? 0, 1)} to ${num(value, 1)} ${def.unit} while waiting for approval${flagged ? ", flagged by rule checks" : ""}`,
    );
    toast.success(`${def.name} updated`, { description: t.branch ? "Sent to your branch head again." : "Sent to the checker again." });
    setRaw(null);
  };
  return (
    <li className="grid gap-2 py-2.5 md:grid-cols-[minmax(0,1fr)_auto] md:items-center">
      <div className="min-w-0">
        <p className="truncate"><span className="font-semibold">{def.name}</span> · {t.period}</p>
        <p className="text-xs text-muted-foreground">{t.id} · {t.branch ? branchName(t.branch) : t.dept} · Entered by {t.enteredBy ?? "unknown"}</p>
        {t.approvedBy ? <p className="text-xs text-muted-foreground">Approved by {t.approvedBy}</p> : t.branchApprovedBy ? <p className="text-xs text-muted-foreground">Branch-approved by {t.branchApprovedBy}</p> : null}
      </div>
      {raw === null ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-semibold">{num(t.value ?? 0, 1)} {def.unit}</span>
          {isApproved(t.status) ? <Chip tone="good">Approved</Chip> : awaitsBranchHead(t) ? <Chip tone="warn">With branch head</Chip> : <Chip tone="info">{t.branch ? "With head office" : "Waiting for review"}</Chip>}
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

/** Simple saved records shared by every data-entry role. */
export function DataRecords() {
  const { tasks } = useApp();
  const { kpi } = useData();
  return <div className="space-y-5">{[
    { title: "Submitted for approval", items: tasks.filter((t) => awaitsApproval(t.status)) },
    { title: "Approved data", items: tasks.filter((t) => isApproved(t.status)) },
    { title: "Sent back", items: tasks.filter((t) => t.status === "rejected" && t.value !== null) },
  ].map(({ title, items }) => <Panel key={title} title={`${title} (${items.length})`}>
    {title === "Submitted for approval" ? <p className="mb-2 text-sm text-muted-foreground">Edit a pending figure to start review again. Earlier versions stay on record.</p> : null}
    {items.length === 0 ? <p className="text-sm text-muted-foreground">No figures here yet.</p> : <ul className="max-h-[560px] divide-y divide-border overflow-y-auto text-sm">{items.map((t) => t.status === "rejected" ? <li key={t.id} className="py-3"><p className="font-semibold">{kpi(t.kpi).name} · {t.period}</p><p>{num(t.value ?? 0, 1)} {kpi(t.kpi).unit} · Entered by {t.enteredBy}</p><p className="text-rust">{t.rejection}</p></li> : <EnteredRow key={t.id} t={t} />)}</ul>}
  </Panel>)}</div>;
}
