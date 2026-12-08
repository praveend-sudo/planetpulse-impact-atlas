import { createFileRoute, Link } from "@tanstack/react-router";
import { Check } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Bar, Chip, PageHeader, Panel, Who } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useData } from "@/lib/data";
import { READINESS } from "@/lib/reference";
import { pageHead } from "@/lib/head";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/modules/setup")({
  head: () => pageHead("Guided setup", "Five steps to set the bank up: profile, readiness check, frameworks, material topics, and owners and checkers."),
  component: Setup,
});
const STEPS = ["Organisation profile", "Readiness check", "Choose frameworks", "Confirm material topics", "Assign owners and checkers"];
const ANSWERS = ["Yes", "Partly", "No"] as const;

function Setup() {
  const { BANK, FRAMEWORKS, TOPICS } = useData();
  const { segments, material, toggleMaterial, role, readOnly } = useApp();
  const canEdit = !readOnly && role === "esg_head";
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([0, 0, 0, 0, 1, 0, 0, 0]);
  const [fw, setFw] = useState(FRAMEWORKS.map((f) => f.code));
  const score = Math.round((answers.reduce((s, a) => s + (a === 0 ? 1 : a === 1 ? 0.5 : 0), 0) / READINESS.length) * 100);
  const gaps = READINESS.filter((_, i) => (answers[i] ?? 0) > 0);
  return (
    <>
      <PageHeader title="Guided setup" subtitle="Five short steps. You can come back and change any of them later." />
      <ol className="mb-5 grid gap-2 sm:grid-cols-5">
        {STEPS.map((s, i) => (
          <li key={s}>
            <button type="button" onClick={() => setStep(i)} className={cn("flex w-full items-center gap-2 rounded-lg border p-3 text-left text-xs font-semibold outline-hidden focus-visible:ring-2 focus-visible:ring-ring", i === step ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card")}>
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full text-[11px]", i === step ? "bg-primary-foreground text-primary" : i < step ? "bg-rate-green text-primary-foreground" : "bg-muted")}>{i < step ? <Check className="size-3.5" /> : i + 1}</span>
              {s}
            </button>
          </li>
        ))}
      </ol>
      <Panel title={`Step ${step + 1} of 5: ${STEPS[step] ?? ""}`}>
        {step === 0 ? (
          <div className="grid max-w-2xl gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2"><Label htmlFor="org">Organisation name</Label><Input id="org" className="mt-1" defaultValue={BANK.name} disabled={!canEdit} /></div>
            <div><Label htmlFor="cur">Reporting currency</Label><Input id="cur" className="mt-1" defaultValue={BANK.currency} disabled /></div>
            <div><Label htmlFor="fy">Fiscal year starts</Label><Input id="fy" className="mt-1" defaultValue={BANK.fiscalYearStart} disabled={!canEdit} /></div>
            <div><Label htmlFor="tz">Time zone</Label><Input id="tz" className="mt-1" defaultValue={BANK.timezone} disabled /></div>
            <div><Label htmlFor="br">Branches</Label><Input id="br" className="mt-1" defaultValue="15, in 9 regions" disabled /></div>
          </div>
        ) : null}
        {step === 1 ? (
          <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
            <ul className="space-y-4">
              {READINESS.map((r, i) => (
                <li key={r.q} className="text-sm">
                  <p className="font-medium">{i + 1}. {r.q}</p>
                  <p className="text-xs text-muted-foreground">Asked by: {r.basis}</p>
                  <div className="mt-1.5 flex gap-2">
                    {ANSWERS.map((a, j) => <Button key={a} size="sm" disabled={!canEdit} variant={answers[i] === j ? "default" : "outline"} onClick={() => setAnswers((p) => p.map((x, k) => (k === i ? j : x)))}>{a}</Button>)}
                  </div>
                </li>
              ))}
            </ul>
            <div>
              <div className="rounded-lg bg-muted p-4">
                <Bar label="Readiness against SLFRS S1/S2 and CBSL rules" value={score} />
                <p className="mt-3 text-xs font-bold uppercase text-muted-foreground">Gap list ({gaps.length})</p>
                {gaps.length === 0 ? <p className="mt-1 text-sm">No gaps. The bank is ready on every point.</p> : <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">{gaps.map((g) => <li key={g.q}>{g.gap}</li>)}</ul>}
              </div>
            </div>
          </div>
        ) : null}
        {step === 2 ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {FRAMEWORKS.map((f) => (
              <li key={f.code} className="flex items-start gap-3 rounded-lg border border-border p-3">
                <Checkbox id={f.code} className="mt-0.5" disabled={!canEdit} checked={fw.includes(f.code)} onCheckedChange={(c) => setFw((p) => (c ? [...p, f.code] : p.filter((x) => x !== f.code)))} />
                <label htmlFor={f.code} className="text-sm"><span className="block font-semibold">{f.name}</span><span className="text-muted-foreground">{f.detail}</span></label>
              </li>
            ))}
          </ul>
        ) : null}
        {step === 3 ? (
          <ul className="grid gap-2 sm:grid-cols-2">
            {TOPICS.map((t) => (
              <li key={t.id} className="flex items-center justify-between gap-3 rounded-lg border border-border p-3 text-sm">
                <span>{t.name}</span><Switch aria-label={t.name} disabled={!canEdit} checked={material.includes(t.id)} onCheckedChange={() => toggleMaterial(t.id)} />
              </li>
            ))}
          </ul>
        ) : null}
        {step === 4 ? (
          <div>
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {segments.map((s) => (
                <li key={s.id} className="rounded-lg border border-border p-3">
                  <p className="mb-2 flex items-center justify-between gap-2 text-sm font-semibold">{s.name}<Chip tone="neutral">{s.dept}</Chip></p>
                  <Who id={s.owner} sub="Owner" />
                </li>
              ))}
            </ul>
            <p className="mt-3 text-sm">Checkers: <span className="font-semibold">Dilani Fernando</span> (Western region) and <span className="font-semibold">Nimal Abeysekera</span> (other regions). Change owners in <Link to="/modules/segments" className="font-semibold text-primary hover:underline">Segments and owners</Link>.</p>
          </div>
        ) : null}
        <div className="mt-6 flex justify-between border-t border-border pt-4">
          <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
          {step < 4 ? <Button onClick={() => setStep(step + 1)}>Next</Button> : <Button disabled={!canEdit} onClick={() => toast.success("Setup saved", { description: "The bank is ready to open its first reporting period." })}>Finish setup</Button>}
        </div>
        {!canEdit ? <p className="mt-2 text-xs text-muted-foreground">You can look through the steps. Only the ESG Head or an admin can change them.</p> : null}
      </Panel>
    </>
  );
}
