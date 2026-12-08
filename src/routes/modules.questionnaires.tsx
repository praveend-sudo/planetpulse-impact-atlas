import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, PageHeader, Panel, Stat } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { useData } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/questionnaires")({
  head: () => pageHead("Borrower questionnaires", "Send ESG questionnaires to borrowers, track who has answered and see their basic ESG data."),
  component: Questionnaires,
});

function Questionnaires() {
  const { BORROWER_Q, DEMO_TODAY } = useData();
  const { loans, role } = useApp();
  const canAct = role === "credit_officer" || role === "esg_head";
  const [rows, setRows] = useState(BORROWER_Q);
  const unsent = loans.filter((l) => !rows.some((r) => r.loan === l.ref));
  const borrower = (ref: string) => loans.find((l) => l.ref === ref)?.borrower ?? ref;
  return (
    <>
      <PageHeader title="Borrower questionnaires" subtitle="A short ESG questionnaire for borrowers. Responses attach to the loan and support taxonomy tagging and screening." />
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Sent" value={rows.length} tone="info" />
        <Stat label="Responded" value={rows.filter((r) => r.status === "Responded").length} tone="good" />
        <Stat label="Waiting" value={rows.filter((r) => r.status !== "Responded").length} tone="warn" />
      </div>
      <Panel title="Tracking" className="mt-5" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-[11px] uppercase text-muted-foreground"><tr className="border-b border-border"><th className="px-4 py-2">Loan</th><th className="px-2 py-2">Borrower</th><th className="px-2 py-2">Sent</th><th className="px-2 py-2">Responded</th><th className="px-2 py-2">Status</th><th className="px-2 py-2">Basic ESG data</th><th className="px-4 py-2" /></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.loan} className="border-b border-border last:border-0">
                  <td className="px-4 py-2 font-semibold">{r.loan}</td><td className="px-2 py-2">{borrower(r.loan)}</td>
                  <td className="px-2 py-2 whitespace-nowrap">{fmtDate(r.sent)}</td><td className="px-2 py-2 whitespace-nowrap">{r.responded ? fmtDate(r.responded) : "Not yet"}</td>
                  <td className="px-2 py-2"><Chip tone={r.status === "Responded" ? "good" : "warn"}>{r.status}</Chip></td>
                  <td className="px-2 py-2">{r.summary}</td>
                  <td className="px-4 py-2">{r.status !== "Responded" ? <Button size="sm" variant="outline" disabled={!canAct} onClick={() => { setRows((p) => p.map((x) => (x.loan === r.loan ? { ...x, status: "Reminder sent" } : x))); toast("Reminder sent to the borrower"); }}>Remind</Button> : null}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <Panel title="Not yet sent" className="mt-5">
        {unsent.length === 0 ? <p className="text-sm text-muted-foreground">Every borrower has been sent a questionnaire.</p> : (
          <ul className="divide-y divide-border">
            {unsent.map((l) => (
              <li key={l.ref} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2 text-sm">
                <span className="min-w-0 truncate"><span className="font-semibold">{l.ref}</span> {l.borrower}</span>
                <Button size="sm" disabled={!canAct} onClick={() => { setRows((p) => [...p, { loan: l.ref, sent: DEMO_TODAY, responded: null, status: "Sent", summary: "No response yet." }]); toast.success(`Questionnaire sent to ${l.borrower}`, { description: "The shareable borrower form is added in step 7." }); }}>Send questionnaire</Button>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  );
}
