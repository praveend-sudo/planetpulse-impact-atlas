import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft, Camera, CircleAlert, CircleCheck, Download, FileSpreadsheet, Lightbulb } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, EscalationLadder, OverdueChip, PageHeader, Panel, StatusChip, Who } from "@/components/pp";
import { ReminderBox } from "@/components/reminders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { snapshotQuery, useData } from "@/lib/data";
import { SOURCE_LABEL, type DataTask } from "@/lib/reference";
import { download, fmtDate, num } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { awaitsApproval, canEnterTask, isOpen, validateValue, variancePct } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/data-collection/$taskId")({
  loader: async ({ params, context }) => {
    const data = await context.queryClient.ensureQueryData(snapshotQuery);
    if (!data.DATA_TASKS.some((t) => t.id === params.taskId)) throw notFound();
    return null;
  },
  head: ({ params }) => pageHead(`Task ${params.taskId}`, "Enter one ESG figure with guidance on why it is needed and where to find it."),
  component: TaskDetail,
  notFoundComponent: () => (
    <EmptyState title="We could not find that task" hint="It may belong to another reporting period. Go back to Data collection to see every task." />
  ),
  errorComponent: () => <EmptyState title="This task did not load" hint="Please go back to Data collection and open it again." />,
});

const ALT_UNIT: Record<string, string> = { kWh: "MWh", litres: "gallons", m3: "litres", kg: "tonnes" };
const OTHER_PERIOD: Record<string, string> = { "Dec 2026": "Nov 2026", "Q4 2026": "Q3 2026", "FY 2026": "FY 2025" };

function ManualEntry({ t }: { t: DataTask }) {
  const { branchName, kpi } = useData();
  const { patchTask, addAlert, me } = useApp();
  const def = kpi(t.kpi);
  const [raw, setRaw] = useState(t.value === null ? "" : String(t.value));
  const [unit, setUnit] = useState(def.unit);
  const [period, setPeriod] = useState(t.period);
  const [touched, setTouched] = useState(false);
  const value = raw.trim() === "" ? null : Number(raw.replace(/,/g, ""));
  const max = t.branch ? def.max : Math.max(def.max, def.latest * 3);
  const checks = validateValue({
    value, min: def.min, max, prev: t.hasPrev ? t.prev : null, thresholdPct: def.threshold, unit, expectedUnit: def.unit, period, expectedPeriod: t.period,
  });
  const blocking = checks.filter((c) => c.rule === "missing" || c.rule === "unit" || c.rule === "period");
  const warnings = checks.filter((c) => c.rule === "range" || c.rule === "variance");
  const submit = () => {
    setTouched(true);
    if (blocking.length > 0 || value === null) return;
    const flagged = warnings.length > 0;
    patchTask(
      t.id,
      { value, status: flagged ? "submitted" : "checked", source: "manual", enteredBy: me.name, rejection: null, evidence: t.evidence ?? `${t.kpi}-${t.branch ?? "BANK"}-evidence.pdf` },
      "submitted",
      `${num(value, 1)} ${def.unit} entered by form${flagged ? ", flagged by rule checks" : ", passed all rule checks"}`,
    );
    if (flagged) {
      addAlert({ type: "outlier", message: `${def.name}, ${branchName(t.branch)}: ${warnings[0]?.message ?? "outside limits"}`, channel: "In-app", link: "/modules/approvals", task: { kind: "data", id: t.id } });
      toast.warning("Submitted with a flag", { description: "The checker will see that this value is outside the usual limits." });
    } else {
      toast.success("Submitted to the checker", { description: "The value passed every rule check." });
    }
  };
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-1">
          <Label htmlFor="value">{def.name}</Label>
          <Input id="value" inputMode="decimal" value={raw} onChange={(e) => { setRaw(e.target.value); setTouched(true); }} placeholder={`e.g. ${num(t.prev, 1)}`} className="mt-1 h-12 text-lg font-semibold" />
        </div>
        <div>
          <Label>Unit</Label>
          <Select value={unit} onValueChange={(v) => { setUnit(v); setTouched(true); }}>
            <SelectTrigger className="mt-1 h-12" aria-label="Unit"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={def.unit}>{def.unit}</SelectItem>
              {ALT_UNIT[def.unit] ? <SelectItem value={ALT_UNIT[def.unit] ?? ""}>{ALT_UNIT[def.unit]}</SelectItem> : null}
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Period on the document</Label>
          <Select value={period} onValueChange={(v) => { setPeriod(v); setTouched(true); }}>
            <SelectTrigger className="mt-1 h-12" aria-label="Period on the document"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value={t.period}>{t.period}</SelectItem>
              {OTHER_PERIOD[t.period] ? <SelectItem value={OTHER_PERIOD[t.period] ?? ""}>{OTHER_PERIOD[t.period]}</SelectItem> : null}
            </SelectContent>
          </Select>
        </div>
      </div>
      <p className="text-sm text-muted-foreground">
        Last period: <span className="font-semibold text-foreground">{num(t.prev, 1)} {def.unit}</span>
        {value !== null && !Number.isNaN(value) ? <> · change {Math.round(variancePct(value, t.prev))}%</> : null}
      </p>
      {touched ? (
        <ul className="space-y-1.5" aria-live="polite">
          {checks.length === 0 ? (
            <li className="flex items-center gap-2 text-sm font-medium text-primary"><CircleCheck className="size-4" /> This value passes every check.</li>
          ) : (
            checks.map((c) => (
              <li key={c.rule} className={`flex items-start gap-2 text-sm font-medium ${c.rule === "range" || c.rule === "variance" ? "text-rust" : "text-rate-red"}`}>
                <CircleAlert className="mt-0.5 size-4 shrink-0" /> {c.message}
                {c.rule === "range" || c.rule === "variance" ? " You can still submit, and the checker will be told." : ""}
              </li>
            ))
          )}
        </ul>
      ) : null}
      <Button size="lg" onClick={submit} disabled={touched && blocking.length > 0}>Submit to checker</Button>
    </div>
  );
}

function ExcelUpload({ t }: { t: DataTask }) {
  const { branchName, kpi } = useData();
  const { tasks } = useApp();
  const [file, setFile] = useState<string | null>(null);
  const mine = tasks.filter((x) => x.owner === t.owner && isOpen(x.status));
  const template = () => {
    const lines = ["Task ID,KPI code,KPI,Branch or department,Period,Unit,Value"];
    for (const x of mine) lines.push([x.id, x.kpi, `"${kpi(x.kpi).name}"`, x.branch ? branchName(x.branch) : x.dept, x.period, kpi(x.kpi).unit, ""].join(","));
    download(`planetpulse-template-${t.period.replace(" ", "-")}.csv`, lines.join("\n"), "text/csv");
    toast.success("Template downloaded", { description: `${mine.length} open tasks are pre-filled.` });
  };
  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">Download the template, fill in the Value column in Excel, then upload it. You see every row before anything is saved.</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={template}><Download className="size-4" /> Download template</Button>
        <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90">
          <FileSpreadsheet className="size-4" /> Upload filled template
          <input type="file" accept=".csv,.xlsx,.xls" className="sr-only" onChange={(e) => setFile(e.target.files?.[0]?.name ?? null)} />
        </label>
      </div>
      {file ? (
        <div>
          <p className="mb-2 text-sm"><span className="font-semibold">{file}</span> · preview with sample values (reading real files is added in step 6)</p>
          <div className="overflow-x-auto rounded-lg border border-border">
            <table className="w-full text-sm">
              <thead className="bg-muted text-left text-[11px] uppercase text-muted-foreground">
                <tr><th className="px-3 py-2">Task</th><th className="px-3 py-2">KPI</th><th className="px-3 py-2">Where</th><th className="px-3 py-2">Value</th><th className="px-3 py-2">Check</th></tr>
              </thead>
              <tbody>
                {mine.slice(0, 5).map((x, i) => {
                  const bad = i === 1;
                  const v = bad ? x.prev * 1.6 : x.prev * 0.98;
                  return (
                    <tr key={x.id} className={`border-t border-border ${bad ? "bg-rate-red/10" : ""}`}>
                      <td className="px-3 py-2 font-semibold">{x.id}</td>
                      <td className="px-3 py-2">{kpi(x.kpi).name}</td>
                      <td className="px-3 py-2">{x.branch ? branchName(x.branch) : x.dept}</td>
                      <td className="px-3 py-2 tabular-nums">{num(v, 1)} {kpi(x.kpi).unit}</td>
                      <td className="px-3 py-2">{bad ? <span className="font-medium text-rate-red">60% above last period (limit is 25%)</span> : <span className="text-primary">Passes every check</span>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TaskDetail() {
  const { branchName, kpi } = useData();
  const { taskId } = Route.useParams();
  const { tasks, readOnly, role, me } = useApp();
  const t = tasks.find((x) => x.id === taskId);
  if (!t) return <EmptyState title="We could not find that task" hint="Go back to Data collection to see every task." />;
  const def = kpi(t.kpi);
  const where = t.branch ? `${branchName(t.branch)} branch` : t.dept;
  const editable = canEnterTask(role, me, t);
  const isApiKpi = t.source === "api";
  return (
    <>
      <Link to="/modules/data-collection" className="mb-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline">
        <ArrowLeft className="size-4" /> Back to data collection
      </Link>
      <PageHeader title={`${def.name}, ${where}`} subtitle={`Task ${t.id} · ${t.period} · due ${fmtDate(t.due)}`}>
        <StatusChip status={t.status} />
        <OverdueChip due={t.due} status={t.status} />
      </PageHeader>
      {t.rejection ? (
        <div className="mb-4 rounded-lg border border-rate-red bg-rate-red/10 p-3 text-sm"><span className="font-bold">Sent back by the checker:</span> {t.rejection}</div>
      ) : null}
      {t.evidenceRequested ? (
        <div className="mb-4 rounded-lg border border-warn bg-warn/20 p-3 text-sm"><span className="font-bold">The checker asked for evidence.</span> Please upload the bill or document for this value.</div>
      ) : null}
      <div className="grid gap-5 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="space-y-5">
          <Panel title={`${awaitsApproval(t.status) ? "Edit the value" : "Enter the value"} (${def.unit})`}>
            {editable && awaitsApproval(t.status) ? <p className="mb-4 text-sm text-muted-foreground">This figure is waiting for approval. Saving a change starts review again{t.branch ? " with the branch head" : " with the checker"}. The previous version stays on record.</p> : null}
            {editable ? (
              <Tabs defaultValue="manual">
                <TabsList className="mb-4 h-auto flex-wrap">
                  <TabsTrigger value="manual">Manual entry</TabsTrigger>
                  <TabsTrigger value="excel">Upload Excel</TabsTrigger>
                  <TabsTrigger value="doc">Upload bill or document</TabsTrigger>
                  <TabsTrigger value="api">API</TabsTrigger>
                </TabsList>
                <TabsContent value="manual"><ManualEntry t={t} /></TabsContent>
                <TabsContent value="excel"><ExcelUpload t={t} /></TabsContent>
                <TabsContent value="doc">
                  <div className="flex flex-col items-start gap-3">
                    <p className="text-sm text-muted-foreground">Take a photo of the bill or upload the PDF. The AI reads the figures and you confirm them before they go to the checker.</p>
                    <Button asChild size="lg"><Link to="/modules/extraction" search={{ task: t.id }}><Camera className="size-4" /> Photograph or upload the bill</Link></Button>
                  </div>
                </TabsContent>
                <TabsContent value="api">
                  <EmptyState title="No connector feeds this task yet" hint="When a connector is mapped to this KPI, the last synced value appears here and cannot be edited by hand." />
                </TabsContent>
              </Tabs>
            ) : (
              <div className="space-y-3">
                <p className="text-4xl font-extrabold tabular-nums">{t.value === null ? "No value yet" : `${num(t.value, 1)} ${def.unit}`}</p>
                <p className="text-sm text-muted-foreground">
                  {readOnly || !canEnterTask(role, me, { ...t, status: "received" }) ? "Your role can view this task but not enter values." : isApiKpi ? "This value came from a connector and is read-only." : "This value is approved and cannot be edited."}
                </p>
              </div>
            )}
          </Panel>
          <Panel title="Where this number came from">
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Source</dt><dd>{t.source ? SOURCE_LABEL[t.source] : "Not entered yet"}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">AI confidence</dt><dd>{t.confidence === null ? "Not applicable" : `${Math.round(t.confidence * 100)}%`}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Entered by</dt><dd>{t.enteredBy ?? "Not entered yet"}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Approved by</dt><dd>{t.approvedBy ?? "Not approved yet"}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Evidence</dt><dd>{t.evidence ?? "None attached"}</dd></div>
              <div><dt className="text-xs font-bold uppercase text-muted-foreground">Last period</dt><dd>{num(t.prev, 1)} {def.unit}</dd></div>
            </dl>
          </Panel>
          <Panel title="Escalation ladder"><EscalationLadder due={t.due} status={t.status} /></Panel>
        </div>
        <div className="space-y-5">
          <Panel title="Help with this data point">
            <div className="space-y-4 text-sm">
              <div><p className="text-xs font-bold uppercase text-primary">Why</p><p>Feeds {def.refs.join(" and ")}.</p></div>
              <div><p className="text-xs font-bold uppercase text-primary">Where to find it</p><p className="first-letter:uppercase">{def.where}.</p></div>
              <div>
                <p className="text-xs font-bold uppercase text-primary">Worked example</p>
                <p>{def.code === "E01" ? "Kandy branch, September 2026, 4,820 kWh." : `${where}, ${t.period}, ${num(t.prev, 1)} ${def.unit}.`}</p>
              </div>
              <div className="flex gap-2 rounded-lg bg-accent/60 p-3">
                <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" />
                <p><span className="font-bold">Quicker option:</span> photograph the bill and AI fills the field.</p>
              </div>
              <div className="flex flex-wrap gap-1">{def.refs.map((r) => <Chip key={r} tone="info">{r}</Chip>)}</div>
            </div>
          </Panel>
          <Panel title="Reminders"><ReminderBox task={{ kind: "data", id: t.id }} owner={t.owner} due={t.due} /></Panel>
          <Panel title="People">
            <div className="space-y-3">
              <Who id={t.owner} sub="Data owner" />
              <Who id={t.checker} sub="Checker" />
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
