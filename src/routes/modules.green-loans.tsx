import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, PageHeader, Panel, Stat, type ChipTone } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { TAG_LABEL, type Loan, type TagStatus } from "@/lib/reference";
import { lkrMn, num } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/green-loans")({
  head: () => pageHead("Green loan tagging", "Tag loans to the Sri Lanka Green Finance Taxonomy with an evidence checklist. Eligible loans feed the CBSL return."),
  component: GreenLoans,
});
const TONE: Record<TagStatus, ChipTone> = { eligible: "good", not_eligible: "neutral", needs_evidence: "warn" };

function GreenLoans() {
  const { TAXONOMY } = useData();
  const { loans, patchLoan, role, me, readOnly } = useApp();
  const canTag = !readOnly && (role === "credit_officer" || role === "esg_head");
  const [loan, setLoan] = useState<Loan | null>(null);
  const [cat, setCat] = useState("none");
  const [ticked, setTicked] = useState<string[]>([]);
  const eligible = loans.filter((l) => l.status === "eligible");
  const evidence = TAXONOMY.find((t) => t.name === cat)?.evidence ?? [];
  const open = (l: Loan) => {
    setLoan(l);
    setCat(l.category ?? "none");
    setTicked(l.status === "eligible" ? (TAXONOMY.find((t) => t.name === l.category)?.evidence ?? []) : []);
  };
  const save = () => {
    if (!loan) return;
    const status: TagStatus = cat === "none" ? "not_eligible" : ticked.length === evidence.length ? "eligible" : "needs_evidence";
    patchLoan(loan.ref, { category: cat === "none" ? null : cat, status, taggedBy: me.name });
    setLoan(null);
    toast.success(`${loan.ref} is now ${TAG_LABEL[status].toLowerCase()}`);
  };
  return (
    <>
      <PageHeader title="Green loan tagging" subtitle="Loans come from core banking. A credit officer tags each one to a taxonomy category and ticks the evidence held on file." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Eligible green loans" value={eligible.length} hint={`of ${loans.length} sample loans`} tone="good" />
        <Stat label="Outstanding, eligible" value={lkrMn(eligible.reduce((s, l) => s + l.outstanding, 0))} tone="info" />
        <Stat label="Needs evidence" value={loans.filter((l) => l.status === "needs_evidence").length} hint="Cannot count as green yet" tone="warn" />
      </div>
      <Panel title="Loans" className="mt-5" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase text-muted-foreground">
              <tr className="border-b border-border"><th className="px-4 py-2">Loan ID</th><th className="px-2 py-2">Borrower</th><th className="px-2 py-2">Sector</th><th className="px-2 py-2">Purpose</th><th className="px-2 py-2 text-right">Amount</th><th className="px-2 py-2 text-right">Outstanding</th><th className="px-2 py-2">Taxonomy category</th><th className="px-2 py-2">Eligibility</th><th className="px-2 py-2">Tagged by</th><th className="px-4 py-2" /></tr>
            </thead>
            <tbody>
              {loans.map((l) => (
                <tr key={l.ref} className="border-b border-border last:border-0">
                  <td className="px-4 py-2 font-semibold whitespace-nowrap">{l.ref}</td>
                  <td className="px-2 py-2">{l.borrower}</td>
                  <td className="px-2 py-2">{l.sector}</td>
                  <td className="px-2 py-2">{l.purpose}</td>
                  <td className="px-2 py-2 text-right tabular-nums whitespace-nowrap">{lkrMn(l.amount)}</td>
                  <td className="px-2 py-2 text-right tabular-nums whitespace-nowrap">{lkrMn(l.outstanding)}</td>
                  <td className="px-2 py-2">{l.category ?? "None"}</td>
                  <td className="px-2 py-2"><Chip tone={TONE[l.status]}>{TAG_LABEL[l.status]}</Chip></td>
                  <td className="px-2 py-2">{l.taggedBy ?? "Not tagged"}</td>
                  <td className="px-4 py-2"><Button size="sm" variant="outline" disabled={!canTag} onClick={() => open(l)}>Tag</Button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      {!canTag ? <p className="mt-2 text-xs text-muted-foreground">Only a Credit Officer or the ESG Head can tag loans.</p> : null}

      <Panel title="Eligible lending by taxonomy category, Q4 2026" className="mt-5" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr className="border-b border-border"><th className="px-4 py-2">Category</th><th className="px-2 py-2 text-right">Loans granted in quarter</th><th className="px-2 py-2 text-right">Value granted</th><th className="px-2 py-2 text-right">Loans outstanding</th><th className="px-4 py-2 text-right">Value outstanding</th></tr></thead>
            <tbody>
              {TAXONOMY.map((t) => {
                const ls = eligible.filter((l) => l.category === t.name);
                const g = ls.filter((l) => l.grantedThisQuarter);
                return (
                  <tr key={t.name} className="border-b border-border last:border-0">
                    <td className="px-4 py-2 font-medium">{t.name}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{g.length}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{num(g.reduce((s, l) => s + l.amount, 0))}</td>
                    <td className="px-2 py-2 text-right tabular-nums">{ls.length}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{num(ls.reduce((s, l) => s + l.outstanding, 0))}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <p className="px-4 py-2 text-xs text-muted-foreground">Values in LKR mn. Category names should be aligned with the official Sri Lanka Green Finance Taxonomy before real use.</p>
      </Panel>

      <Dialog open={loan !== null} onOpenChange={(o) => !o && setLoan(null)}>
        <DialogContent>
          {loan ? (
            <>
              <DialogHeader><DialogTitle>Tag {loan.ref}</DialogTitle><DialogDescription>{loan.borrower}: {loan.purpose}</DialogDescription></DialogHeader>
              <Select value={cat} onValueChange={(v) => { setCat(v); setTicked([]); }}>
                <SelectTrigger aria-label="Taxonomy category"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not eligible (no category)</SelectItem>
                  {TAXONOMY.map((t) => <SelectItem key={t.name} value={t.name}>{t.name}</SelectItem>)}
                </SelectContent>
              </Select>
              {evidence.length > 0 ? (
                <div>
                  <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Evidence held on file</p>
                  <ul className="space-y-2 text-sm">
                    {evidence.map((e) => (
                      <li key={e} className="flex items-start gap-2">
                        <Checkbox id={e} className="mt-0.5" checked={ticked.includes(e)} onCheckedChange={(c) => setTicked((p) => (c ? [...p, e] : p.filter((x) => x !== e)))} />
                        <label htmlFor={e}>{e}</label>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-muted-foreground">The loan counts as eligible only when every item is ticked. Otherwise it is marked "Needs evidence".</p>
                </div>
              ) : null}
              <DialogFooter><Button variant="outline" onClick={() => setLoan(null)}>Cancel</Button><Button onClick={save}>Save tag</Button></DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}
