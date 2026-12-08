import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Bell, CalendarDays, CheckSquare, ClipboardList, Factory, FileSearch, History, Inbox, Library, ListChecks, Network, Plug, ScanLine,
  Send, ShieldAlert, Sprout, Wand2,
} from "lucide-react";

import { PageHeader, Panel } from "@/components/pp";
import { pageHead } from "@/lib/head";

export const Route = createFileRoute("/modules/")({
  head: () => pageHead("Modules", "Data collection, approvals, calendar, tasks, carbon, green finance, setup and integrations."),
  component: Modules,
});

const GROUPS = [
  {
    title: "Collect and approve data",
    items: [
      { to: "/modules/data-collection", icon: ClipboardList, name: "Data collection", text: "Reporting periods and the task board for every data request." },
      { to: "/modules/tasks", icon: ListChecks, name: "Tasks", text: "Data tasks and work tasks: mine, my team's, board, list and timeline." },
      { to: "/modules/approvals", icon: CheckSquare, name: "Approvals", text: "The checker inbox: approve, reject or ask for evidence." },
      { to: "/modules/extraction", icon: ScanLine, name: "AI extraction review", text: "Upload a bill and confirm what the AI read from it." },
      { to: "/modules/calendar", icon: CalendarDays, name: "Calendar", text: "The ESG reporting calendar with milestones and templates." },
      { to: "/notifications", icon: Bell, name: "Alerts and notifications", text: "Deadlines, overdue tasks, outliers and escalations." },
    ],
  },
  {
    title: "Carbon and green finance",
    items: [
      { to: "/modules/carbon", icon: Factory, name: "Carbon accounting", text: "Scope 1, 2 and basic Scope 3 emissions with the factor library." },
      { to: "/modules/green-loans", icon: Sprout, name: "Green loan tagging", text: "Tag loans to the Sri Lanka Green Finance Taxonomy." },
      { to: "/modules/screening", icon: ShieldAlert, name: "E&S risk screening", text: "Exclusion list check and risk category for new loans." },
      { to: "/modules/questionnaires", icon: Send, name: "Borrower questionnaires", text: "Send ESG questionnaires to borrowers and track responses." },
      { to: "/modules/materiality", icon: FileSearch, name: "Materiality", text: "Survey results and the matrix of material topics." },
    ],
  },
  {
    title: "Setup",
    items: [
      { to: "/modules/setup", icon: Wand2, name: "Guided setup", text: "Five steps: profile, readiness, frameworks, topics, owners." },
      { to: "/modules/segments", icon: Network, name: "Segments and owners", text: "ESG segments, their owners and the ownership matrix." },
      { to: "/modules/kpi-library", icon: Library, name: "KPI library", text: "Every KPI with its unit, frequency, frameworks and rule." },
      { to: "/modules/integrations", icon: Plug, name: "Integrations", text: "Connectors to core banking, HR, ERP and facilities." },
      { to: "/modules/audit-trail", icon: History, name: "Audit trail", text: "Who did what and when, for every number." },
    ],
  },
] as const;

function Modules() {
  return (
    <>
      <PageHeader title="Modules" subtitle="Everything behind the dashboards: how data comes in, who approves it and how the platform is set up." />
      <div className="space-y-5">
        {GROUPS.map((g) => (
          <Panel key={g.title} title={g.title}>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {g.items.map((m) => (
                <Link key={m.to} to={m.to} className="group flex gap-3 rounded-lg border border-border p-4 outline-hidden transition-colors hover:border-primary hover:bg-muted/50 focus-visible:ring-2 focus-visible:ring-ring">
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                    <m.icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-bold group-hover:text-primary">{m.name}</span>
                    <span className="block text-sm text-muted-foreground">{m.text}</span>
                  </span>
                </Link>
              ))}
            </div>
          </Panel>
        ))}
      </div>
      <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground"><Inbox className="size-4" /> This prototype runs on sample data. Changes you make stay until the page is reloaded.</p>
    </>
  );
}
