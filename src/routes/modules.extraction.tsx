import { useMutation } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { CircleAlert, ScanLine, Upload } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, PageHeader, Panel, Tip } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Slider } from "@/components/ui/slider";
import { useData } from "@/lib/data";
import { pageHead } from "@/lib/head";
import { readDocumentFn } from "@/lib/ocr.functions";
import { optionalStrings } from "@/lib/search";
import { canSubmitExtraction, fieldStatus, canEnterTask, ocrFileError, readNumber, validateValue } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/extraction")({
  validateSearch: optionalStrings(["task"] as const),
  head: () => pageHead("AI extraction review", "Upload a bill, check what the AI read from it and confirm anything it was unsure about."),
  component: Extraction,
});

type Field = { key: "value" | "period" | "unit" | "other"; name: string; value: string; confidence: number; confirmed: boolean };
const SAMPLE: Field[] = [
  { key: "value", name: "Units consumed", value: "4,820 kWh", confidence: 0.98, confirmed: false },
  { key: "period", name: "Billing period", value: "Sep 2026", confidence: 0.99, confirmed: false },
  { key: "other", name: "Meter reading", value: "[unclear]", confidence: 0.71, confirmed: false },
];

function Extraction() {
  const { branchName, kpi } = useData();
  const { task } = Route.useSearch();
  const { tasks, threshold, setThreshold, role, patchTask, addAlert, me, readOnly } = useApp();
  const [picked, setPicked] = useState<string | null>(null);
  const target = tasks.find((t) => t.id === (picked ?? task)) ?? (picked === null && !task ? tasks.find((t) => t.kpi === "E01" && t.branch === "CP01") : undefined);
  const choices = tasks.filter((t) => canEnterTask(role, me, t)).sort((x, y) => x.due.localeCompare(y.due));
  const [doc, setDoc] = useState<{ name: string; url: string | null; sample: boolean; kind: string | null; summary: string | null } | null>(null);
  const [sampleReading, setSampleReading] = useState(false);
  const [fields, setFields] = useState<Field[]>([]);
  const [done, setDone] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const read = useServerFn(readDocumentFn);
  const reader = useMutation({ mutationFn: read });
  const reading = sampleReading || reader.isPending;

  useEffect(() => {
    if (!sampleReading) return;
    const id = window.setTimeout(() => {
      setFields(SAMPLE);
      setSampleReading(false);
    }, 1200);
    return () => window.clearTimeout(id);
  }, [sampleReading]);

  const clear = () => { setDoc(null); setFields([]); setDone(false); setProblem(null); reader.reset(); };
  const startSample = () => {
    clear();
    setDoc({ name: "ceb-bill-kandy-sep-2026.jpg", url: null, sample: true, kind: null, summary: null });
    setSampleReading(true);
  };
  /** Sends the photo or PDF to the reader and shows what it found for a person to confirm. */
  const start = (file: File) => {
    clear();
    const bad = !target ? "Choose the data request this document is for first." : ocrFileError(file);
    if (bad || !target) { setProblem(bad); return; }
    const def = kpi(target.kpi);
    const fr = new FileReader();
    fr.onerror = () => setProblem("The file could not be opened. Please choose it again.");
    fr.onload = () => {
      const dataUrl = String(fr.result);
      const shown = { name: file.name, url: file.type.startsWith("image/") ? dataUrl : null, sample: false };
      setDoc({ ...shown, kind: null, summary: null });
      reader.mutate(
        { data: { dataUrl, fileName: file.name, kpiName: def.name, unit: def.unit, period: target.period, where: target.branch ? `${branchName(target.branch)} branch` : target.dept } },
        {
          onSuccess: (r) => {
            if (!r.ok) { setProblem(r.error); return; }
            setDoc({ ...shown, kind: r.documentType, summary: r.summary });
            setFields([
              { key: "value", name: `${def.name} (${def.unit})`, value: r.value.value, confidence: r.value.confidence, confirmed: false },
              { key: "period", name: "Period on the document", value: r.period.value, confidence: r.period.confidence, confirmed: false },
              { key: "unit", name: "Unit on the document", value: r.unit.value, confidence: r.unit.confidence, confirmed: false },
            ]);
          },
          onError: () => setProblem("The document could not be read. Check your connection and upload it again, or type the value in by hand."),
        },
      );
    };
    fr.readAsDataURL(file);
  };
  const edit = (i: number, patch: Partial<Field>) => setFields((f) => f.map((x, j) => (j === i ? { ...x, ...patch } : x)));
  const ready = fields.length > 0 && canSubmitExtraction(fields, threshold);

  const submit = () => {
    if (!target || !canEnterTask(role, me, target)) return;
    const def = kpi(target.kpi);
    const got = (k: Field["key"]) => (fields.find((f) => f.key === k)?.value ?? "").trim();
    const units = readNumber(got("value"));
    const period = got("period");
    const unit = fields.some((f) => f.key === "unit") ? got("unit") : def.unit;
    const checks = validateValue({
      value: units, min: def.min, max: def.max, prev: target.hasPrev ? target.prev : null, thresholdPct: def.threshold,
      unit, expectedUnit: def.unit, period, expectedPeriod: target.period,
    });
    const stop = checks.find((c) => c.rule === "missing" || c.rule === "unit" || c.rule === "period");
    if (stop || units === null) { setProblem(stop?.message ?? "A value is needed before you can submit."); return; }
    setProblem(null);
    const lowest = Math.min(...fields.map((f) => f.confidence));
    patchTask(
      target.id,
      { value: units, status: checks.length === 0 ? "checked" : "submitted", source: "ai_extraction", confidence: lowest, evidence: doc?.name ?? "bill.jpg", enteredBy: me.name, rejection: null },
      "extracted",
      `AI read ${fields.length} fields from ${doc?.name ?? "the document"}, confirmed by ${me.name}`,
    );
    setDone(true);
    if (checks.length > 0) {
      addAlert({ type: "outlier", message: `${def.name}, ${branchName(target.branch)}: ${checks[0]?.message ?? "flagged"}`, channel: "In-app", link: "/modules/approvals", task: { kind: "data", id: target.id } });
      toast.warning("Submitted with a flag", { description: checks[0]?.message ?? "" });
    } else {
      toast.success("Submitted to the checker", { description: "AI-read values are never approved automatically." });
    }
  };

  return (
    <>
      <PageHeader title="AI extraction review" subtitle="The AI reads figures from a bill, invoice or PDF. Anything below the confidence threshold must be confirmed or corrected by a person, and a checker always approves.">
        <Chip tone="info">Threshold {Math.round(threshold * 100)}%</Chip>
      </PageHeader>
      <div className="mb-4 grid gap-2 rounded-lg bg-muted p-3 text-sm sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
        <span className="font-semibold">This document is for</span>
        <Select value={target?.id ?? ""} disabled={reading} onValueChange={(v) => { setPicked(v); clear(); }}>
          <SelectTrigger className="bg-card" aria-label="Data request"><SelectValue placeholder="Choose a data request" /></SelectTrigger>
          <SelectContent>
            {choices.map((t) => <SelectItem key={t.id} value={t.id}>{t.id} · {kpi(t.kpi).name}, {t.branch ? branchName(t.branch) : t.dept}, {t.period}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      {problem ? <p className="mb-4 flex items-start gap-2 rounded-lg border border-rate-red bg-rate-red/10 p-3 text-sm" role="alert"><CircleAlert className="mt-0.5 size-4 shrink-0 text-rate-red" /> {problem}</p> : null}
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="Document">
          {doc ? (
            <div>
              <p className="mb-2 text-sm font-semibold">{doc.name}</p>
              {doc.url ? (
                <img src={doc.url} alt="Uploaded document" className="max-h-[420px] w-full rounded-lg border border-border object-contain" />
              ) : !doc.sample ? (
                <p className="rounded-lg border border-border bg-muted p-6 text-sm text-muted-foreground">PDF document. The figures read from it are on the right.</p>
              ) : (
                <div className="rounded-lg border border-border bg-muted p-6 font-mono text-xs leading-6">
                  <p className="text-sm font-bold">CEYLON ELECTRICITY BOARD</p>
                  <p>Monthly electricity bill (sample)</p>
                  <p className="mt-3">Account: Kandy branch premises</p>
                  <p>Billing period: Sep 2026</p>
                  <p>Meter reading: 0▒▒41▒</p>
                  <p className="font-bold">Units consumed: 4,820 kWh</p>
                </div>
              )}
              {doc.summary ? <p className="mt-3 rounded-lg bg-accent/60 p-3 text-sm">{doc.summary}</p> : null}
              <Button variant="outline" className="mt-3" disabled={reading} onClick={clear}>Choose another document</Button>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3 rounded-lg border-2 border-dashed border-border p-8 text-center">
              <Upload className="size-8 text-muted-foreground" />
              <p className="font-semibold">Upload a bill, invoice or PDF report</p>
              <p className="max-w-sm text-sm text-muted-foreground">A phone photo is fine: JPG, PNG, WebP or PDF, up to 6 MB. For example CEB or LECO electricity bills, water bills, fuel and travel invoices.</p>
              <div className="flex flex-wrap justify-center gap-2">
                <label className={`inline-flex h-9 items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground ${readOnly ? "pointer-events-none opacity-50" : "cursor-pointer hover:bg-primary/90"}`}>
                  Choose a file
                  <input
                    type="file" accept="image/jpeg,image/png,image/webp,application/pdf" className="sr-only" disabled={readOnly}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) start(f);
                      e.target.value = "";
                    }}
                  />
                </label>
                <Button variant="outline" disabled={readOnly} onClick={startSample}>Use the sample CEB bill</Button>
              </div>
            </div>
          )}
        </Panel>

        <Panel title="Extracted fields" action={doc?.sample ? <Chip tone="warn">Sample result</Chip> : doc?.kind ? <Chip tone="info">{doc.kind}</Chip> : null}>
          {reading ? (
            <div className="space-y-3" aria-label="Reading the document">
              <p className="flex items-center gap-2 text-sm font-medium"><ScanLine className="size-4 animate-pulse text-primary" /> Reading the document…</p>
              <Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" /><Skeleton className="h-10 w-full" />
            </div>
          ) : fields.length === 0 ? (
            <EmptyState title="No document yet" hint={problem && doc ? "Nothing was read from this document. Choose another document, or type the value in by hand." : "Upload a document on the left. The fields the AI finds appear here for you to confirm."} />
          ) : (
            <>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-[11px] uppercase text-muted-foreground">
                    <tr className="border-b border-border"><th className="py-2 pr-2">Field</th><th className="py-2 pr-2">Value</th><th className="py-2 pr-2">Confidence</th><th className="py-2 pr-2">Status</th><th className="py-2" /></tr>
                  </thead>
                  <tbody>
                    {fields.map((f, i) => {
                      const st = fieldStatus(f.confidence, threshold);
                      return (
                        <tr key={f.name} className="border-b border-border">
                          <td className="py-2 pr-2 font-semibold">{f.name}</td>
                          <td className="py-2 pr-2"><Input value={f.value} aria-label={f.name} disabled={done} onChange={(e) => edit(i, { value: e.target.value, confirmed: false })} className="h-9 min-w-28" /></td>
                          <td className="py-2 pr-2 tabular-nums">{Math.round(f.confidence * 100)}%</td>
                          <td className="py-2 pr-2">{st === "clear" ? <Chip tone="good">Clear</Chip> : f.confirmed ? <Chip tone="mint">Confirmed</Chip> : <Chip tone="bad">Review</Chip>}</td>
                          <td className="py-2 text-right">
                            {st === "review" && !f.confirmed && !done ? (
                              <Button size="sm" variant="outline" disabled={f.value.trim() === "" || f.value.includes("[unclear]")} onClick={() => edit(i, { confirmed: true })}>Confirm</Button>
                            ) : null}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {!ready ? (
                <p className="mt-3 flex items-start gap-2 text-sm text-rust"><CircleAlert className="mt-0.5 size-4 shrink-0" /> Type the correct value for each field marked Review, then confirm it. You cannot submit until every one is confirmed.</p>
              ) : null}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <Button size="lg" disabled={!ready || done || readOnly || !target || !canEnterTask(role, me, target)} onClick={submit}>{done ? "Submitted" : "Submit to checker"}</Button>
                {done ? <Link to="/modules/approvals" className="text-sm font-semibold text-primary hover:underline">See it in the checker inbox</Link> : null}
              </div>
            </>
          )}
        </Panel>
      </div>

      <Panel title="Confidence threshold" className="mt-5">
        <div className="grid items-center gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
          <div>
            <p className="text-sm">
              Fields at or above <span className="font-bold">{Math.round(threshold * 100)}%</span> are marked <Tip tip="The AI is confident enough that no confirmation is needed">Clear</Tip>. Anything lower is marked <Tip tip="A person must confirm or correct the value before it can be submitted">Review</Tip>. The bank sets this level (default 90%).
            </p>
            <Slider className="mt-3 max-w-md" min={50} max={99} step={1} value={[Math.round(threshold * 100)]} disabled={role !== "esg_head"} onValueChange={(v) => setThreshold((v[0] ?? 90) / 100)} aria-label="Confidence threshold" />
          </div>
          <p className="text-xs text-muted-foreground">{role === "esg_head" ? "You can change this as ESG Head." : "Only the ESG Head or an admin can change this."}</p>
        </div>
      </Panel>
    </>
  );
}
