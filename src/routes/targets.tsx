import { createFileRoute, Link } from "@tanstack/react-router";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Bar, Chip, EmptyState, PageHeader, Panel, Stat } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useData } from "@/lib/data";
import { SDG_NAMES, type Target, type TargetInput } from "@/lib/reference";
import { num } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { canManageTargets, targetError, targetProgress } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/targets")({
  head: () => pageHead("Targets", "Set and edit KPI targets with baselines, target years, progress, on-track status and linked SDGs."),
  component: Targets,
});

type Draft = { kpi: string; statement: string; baselineYear: string; baseline: string; targetYear: string; target: string; sdgs: number[] };
const blankDraft: Draft = { kpi: "", statement: "", baselineYear: "", baseline: "", targetYear: "", target: "", sdgs: [] };
const asNumber = (value: string) => value.trim() === "" ? Number.NaN : Number(value);

function Targets() {
  const { KPIS, kpi } = useData();
  const { targets, role, addTarget, patchTarget } = useApp();
  const canManage = canManageTargets(role);
  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Draft>(blankDraft);
  const [error, setError] = useState<string | null>(null);
  const availableKpis = KPIS.filter((k) => !targets.some((t) => t.kpi === k.code));
  const unit = kpi(draft.kpi).unit;

  const startAdd = () => {
    setEditingId(null);
    setDraft({ ...blankDraft, kpi: availableKpis[0]?.code ?? "" });
    setError(null);
    setOpen(true);
  };
  const startEdit = (t: Target) => {
    setEditingId(t.id);
    setDraft({
      kpi: t.kpi, statement: t.statement, baselineYear: String(t.baselineYear), baseline: String(t.baseline),
      targetYear: String(t.targetYear), target: String(t.target), sdgs: t.sdgs,
    });
    setError(null);
    setOpen(true);
  };
  const save = () => {
    const input: TargetInput = {
      kpi: draft.kpi,
      statement: draft.statement.trim(),
      baselineYear: asNumber(draft.baselineYear),
      baseline: asNumber(draft.baseline),
      targetYear: asNumber(draft.targetYear),
      target: asNumber(draft.target),
      sdgs: draft.sdgs,
    };
    const problem = !input.kpi
      ? "Choose a KPI for this target."
      : input.statement.length < 3
        ? "Write a short target statement."
        : targetError(input);
    if (problem) {
      setError(problem);
      return;
    }
    if (editingId) patchTarget(editingId, input);
    else addTarget(input);
    toast.success(editingId ? "Target updated" : "Target added", { description: input.statement });
    setOpen(false);
  };

  return (
    <>
      <PageHeader title="Targets" subtitle="Set a baseline and target for each KPI. Progress follows the latest KPI value, with linked Sustainable Development Goals.">
        <Button disabled={!canManage || availableKpis.length === 0} onClick={startAdd}><Plus className="size-4" /> New target</Button>
      </PageHeader>
      {!canManage ? <p className="mb-4 rounded-lg bg-muted p-3 text-sm">Only the ESG Head can create or edit targets. You can view all targets and their progress.</p> : null}
      {canManage && availableKpis.length === 0 ? <p className="mb-4 rounded-lg bg-muted p-3 text-sm">Every KPI already has a target. Use Edit on a card to change one.</p> : null}
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Targets on track" value={`${targets.filter((t) => t.onTrack).length} of ${targets.length}`} hint="Across all targets" tone="good" />
        <Stat label="Targets set" value={targets.length} hint="One target per KPI" tone="info" />
        <Stat label="Off track" value={targets.filter((t) => !t.onTrack).length} tone="warn" />
      </div>
      {targets.length === 0 ? <div className="mt-5"><EmptyState title="No targets have been set" hint={canManage ? "Choose New target to set the first KPI target." : "The ESG Head has not set any targets yet."} /></div> : null}
      <div className="mt-5 grid gap-5 lg:grid-cols-2">
        {targets.map((t) => (
          <Panel
            key={t.id}
            title={`${t.kpi} ${kpi(t.kpi).name}`}
            action={
              <>
                <Chip tone={t.onTrack ? "good" : "warn"}>{t.onTrack ? "On track" : "Off track"}</Chip>
                <Button variant="ghost" size="icon" disabled={!canManage} aria-label={`Edit target for ${t.kpi}`} onClick={() => startEdit(t)}><Pencil className="size-4" /></Button>
              </>
            }
          >
            <p className="text-base font-bold">{t.statement}</p>
            <dl className="mt-3 grid grid-cols-3 gap-3 text-sm">
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Baseline {t.baselineYear}</dt><dd className="tabular-nums">{num(t.baseline, 1)}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Now</dt><dd className="font-semibold tabular-nums">{num(t.current, 1)}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Target {t.targetYear}</dt><dd className="tabular-nums">{num(t.target, 1)}</dd></div>
            </dl>
            <p className="mt-1 text-xs text-muted-foreground">Unit: {t.unit}</p>
            <div className="mt-3"><Bar label="Progress to target" value={targetProgress(t)} tone={t.onTrack ? "green" : "amber"} /></div>
            <p className="mt-3 flex flex-wrap items-center gap-1 text-xs">Linked SDG: {t.sdgs.length === 0 ? <span className="text-muted-foreground">None</span> : t.sdgs.map((n) => <Link key={n} to="/sdg"><Chip tone="info">SDG {n} {SDG_NAMES[n - 1]}</Chip></Link>)}</p>
          </Panel>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{editingId ? "Edit target" : "Set a new target"}</DialogTitle>
            <DialogDescription>Choose the starting point and the value to reach. The target year must be after the baseline year.</DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>KPI</Label>
              <Select value={draft.kpi} disabled={Boolean(editingId)} onValueChange={(kpiCode) => setDraft({ ...draft, kpi: kpiCode })}>
                <SelectTrigger className="mt-1" aria-label="Target KPI"><SelectValue placeholder="Choose a KPI" /></SelectTrigger>
                <SelectContent>{(editingId ? KPIS.filter((k) => k.code === draft.kpi) : availableKpis).map((k) => <SelectItem key={k.code} value={k.code}>{k.code} {k.name}</SelectItem>)}</SelectContent>
              </Select>
              {unit ? <p className="mt-1 text-xs text-muted-foreground">Baseline and target values are measured in {unit}. Current progress uses the latest KPI value.</p> : null}
            </div>
            <div>
              <Label htmlFor="target-statement">Target statement</Label>
              <Textarea id="target-statement" className="mt-1" value={draft.statement} onChange={(e) => setDraft({ ...draft, statement: e.target.value })} placeholder="For example: reduce electricity use by 20% by 2030" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label htmlFor="baseline-year">Baseline year</Label><Input id="baseline-year" className="mt-1" type="number" value={draft.baselineYear} onChange={(e) => setDraft({ ...draft, baselineYear: e.target.value })} /></div>
              <div><Label htmlFor="baseline-value">Baseline value{unit ? ` (${unit})` : ""}</Label><Input id="baseline-value" className="mt-1" type="number" step="any" value={draft.baseline} onChange={(e) => setDraft({ ...draft, baseline: e.target.value })} /></div>
              <div><Label htmlFor="target-year">Target year</Label><Input id="target-year" className="mt-1" type="number" value={draft.targetYear} onChange={(e) => setDraft({ ...draft, targetYear: e.target.value })} /></div>
              <div><Label htmlFor="target-value">Target value{unit ? ` (${unit})` : ""}</Label><Input id="target-value" className="mt-1" type="number" step="any" value={draft.target} onChange={(e) => setDraft({ ...draft, target: e.target.value })} /></div>
            </div>
            <fieldset>
              <legend className="text-sm font-medium">Linked SDGs <span className="font-normal text-muted-foreground">(optional)</span></legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {SDG_NAMES.map((name, i) => {
                  const n = i + 1;
                  return (
                    <Label key={name} htmlFor={`target-sdg-${n}`} className="flex items-start gap-2 rounded-lg border border-border p-2 text-xs font-normal">
                      <Checkbox
                        id={`target-sdg-${n}`}
                        checked={draft.sdgs.includes(n)}
                        onCheckedChange={(checked) => setDraft({ ...draft, sdgs: checked === true ? [...draft.sdgs, n].sort((a, b) => a - b) : draft.sdgs.filter((x) => x !== n) })}
                      />
                      <span>SDG {n}: {name}</span>
                    </Label>
                  );
                })}
              </div>
            </fieldset>
            {error ? <p role="alert" className="rounded-lg bg-rate-red/10 p-3 text-sm text-rate-red">{error}</p> : null}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
            <Button onClick={save}>{editingId ? "Save changes" : "Add target"}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
