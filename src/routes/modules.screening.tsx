import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, PageHeader, Panel, Tip } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { useData } from "@/lib/data";
import { SCREENING_QUESTIONS } from "@/lib/reference";
import { lkrMn } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { riskCategory } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/screening")({
  head: () => pageHead("E&S risk screening", "Check a new loan against the exclusion list, answer the risk questionnaire and get a risk category for the credit file."),
  component: Screening,
});
const CAT = { A: { label: "A, high risk", tone: "bad", text: "Needs a full environmental and social due diligence before approval." }, B: { label: "B, medium risk", tone: "warn", text: "Needs mitigation conditions in the facility letter." }, C: { label: "C, low risk", tone: "good", text: "Standard monitoring is enough." } } as const;

function Screening() {
  const { EXCLUSION_LIST } = useData();
  const { loans, role, log } = useApp();
  const canAct = role === "credit_officer" || role === "esg_head";
  const [ref, setRef] = useState("L-24008");
  const [hits, setHits] = useState<string[]>([]);
  const [yes, setYes] = useState<number[]>([]);
  const loan = loans.find((l) => l.ref === ref);
  const cat = riskCategory(yes.length, hits.length > 0);
  return (
    <>
      <PageHeader title="E&S risk screening" subtitle="Environmental and social (E&S) screening for new loans, as CBSL Direction 05/2022 expects.">
        <Select value={ref} onValueChange={(v) => { setRef(v); setHits([]); setYes([]); }}>
          <SelectTrigger className="w-72 bg-card" aria-label="Loan"><SelectValue /></SelectTrigger>
          <SelectContent>{loans.map((l) => <SelectItem key={l.ref} value={l.ref}>{l.ref} {l.borrower}</SelectItem>)}</SelectContent>
        </Select>
      </PageHeader>
      {loan ? <p className="mb-4 rounded-lg bg-muted p-3 text-sm"><span className="font-semibold">{loan.borrower}</span> · {loan.sector} · {loan.purpose} · {lkrMn(loan.amount)}</p> : null}
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel title="1. Exclusion list check">
          <p className="mb-3 text-sm text-muted-foreground">Tick anything the borrower or project is involved in. Any tick means the bank does not lend.</p>
          <ul className="space-y-2 text-sm">
            {EXCLUSION_LIST.map((e) => (
              <li key={e} className="flex items-start gap-2">
                <Checkbox id={e} className="mt-0.5" disabled={!canAct} checked={hits.includes(e)} onCheckedChange={(c) => setHits((p) => (c ? [...p, e] : p.filter((x) => x !== e)))} />
                <label htmlFor={e}>{e}</label>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-sm font-semibold">Exclusion list hit: {hits.length > 0 ? <Chip tone="bad">Yes</Chip> : <Chip tone="good">No</Chip>}</p>
        </Panel>
        <Panel title="2. Risk questionnaire">
          <ul className="space-y-3 text-sm">
            {SCREENING_QUESTIONS.map((q, i) => (
              <li key={q} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                <label htmlFor={`q${i}`}>{i + 1}. {q}</label>
                <span className="flex items-center gap-2 text-xs"><Switch id={`q${i}`} disabled={!canAct} checked={yes.includes(i)} onCheckedChange={(c) => setYes((p) => (c ? [...p, i] : p.filter((x) => x !== i)))} />{yes.includes(i) ? "Yes" : "No"}</span>
              </li>
            ))}
          </ul>
        </Panel>
        <Panel title="3. Result for the credit file">
          <p className="text-xs font-bold uppercase text-muted-foreground"><Tip tip="A is high risk, B is medium risk and C is low risk">E&S risk category</Tip></p>
          <p className="mt-1"><Chip tone={CAT[cat].tone} className="px-4 py-1 text-base">{CAT[cat].label}</Chip></p>
          <p className="mt-3 text-sm">{hits.length > 0 ? "The project is on the exclusion list, so the loan should be declined." : CAT[cat].text}</p>
          <dl className="mt-4 space-y-1 text-sm">
            <div className="flex justify-between"><dt>Loan</dt><dd className="font-semibold">{ref}</dd></div>
            <div className="flex justify-between"><dt>Exclusion list hit</dt><dd className="font-semibold">{hits.length > 0 ? "Yes" : "No"}</dd></div>
            <div className="flex justify-between"><dt>Questions answered "yes"</dt><dd className="font-semibold">{yes.length} of {SCREENING_QUESTIONS.length}</dd></div>
          </dl>
          <Button className="mt-4 w-full" disabled={!canAct} onClick={() => { log("created", `E&S screening, loan ${ref}`, `Category ${cat}, exclusion hit ${hits.length > 0 ? "yes" : "no"}`, "G09"); toast.success("Screening saved to the credit file", { description: "The printable screening note is added in step 7." }); }}>Save to credit file</Button>
          {!canAct ? <p className="mt-2 text-xs text-muted-foreground">Only a Credit Officer or the ESG Head can run a screening.</p> : null}
        </Panel>
      </div>
    </>
  );
}
