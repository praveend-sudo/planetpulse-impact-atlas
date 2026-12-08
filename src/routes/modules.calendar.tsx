import { createFileRoute, Link } from "@tanstack/react-router";
import { addDays, addMonths, format, parseISO } from "date-fns";
import { ChevronLeft, ChevronRight, Download, Mail, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { EventLegend, MonthGrid } from "@/components/month-grid";
import { Chip, PageHeader, Panel } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { EVENT_META, type CalEvent, type EventType } from "@/lib/reference";
import { download, fmtDate } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { isApproved } from "@/lib/rules";
import { viewSearch } from "@/lib/search";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/calendar")({
  validateSearch: viewSearch,
  head: () => pageHead("ESG reporting calendar", "Milestones for every reporting cycle: cut-offs, submissions, reviews, sign-offs, board dates and filings."),
  component: CalendarPage,
});

const APPLY_TO = [
  { label: "Q1 2027", end: "2027-03-31", template: "quarterly" },
  { label: "Q2 2027", end: "2027-06-30", template: "quarterly" },
  { label: "FY 2027", end: "2027-12-31", template: "annual" },
];

function CalendarPage() {
  const { CAL_TEMPLATES, REPORTS, countdown, DEMO_TODAY } = useData();
  const { view = "month" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { events, moveEvent, addEvents, role, tasks, log, readOnly } = useApp();
  const [month, setMonth] = useState(`${DEMO_TODAY.slice(0, 7)}-01`);
  const [selected, setSelected] = useState<CalEvent | null>(null);
  const [pending, setPending] = useState<{ id: string; date: string } | null>(null);
  const [adding, setAdding] = useState(false);
  const [draft, setDraft] = useState({ title: "", date: "2027-02-10" });
  const [tpl, setTpl] = useState("quarterly");
  const [period, setPeriod] = useState("Q1 2027");
  const canEdit = !readOnly && role === "esg_head";
  const shift = (n: number) => setMonth(format(addMonths(parseISO(month), n), "yyyy-MM-dd"));
  const sorted = [...events].sort((a, b) => a.date.localeCompare(b.date));
  const linked = (e: CalEvent) => tasks.filter((t) => t.due <= e.date && !isApproved(t.status)).length;
  const pendingEvent = events.find((e) => e.id === pending?.id);

  const ical = () => {
    const lines = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//PlanetPulse//ESG reporting calendar//EN"];
    for (const e of sorted) {
      const d = e.date.replace(/-/g, "");
      lines.push("BEGIN:VEVENT", `UID:${e.id}@planetpulse`, `DTSTART;VALUE=DATE:${d}`, `SUMMARY:${e.title} (${e.cycle})`, `CATEGORIES:${EVENT_META[e.type].label}`, "END:VEVENT");
    }
    lines.push("END:VCALENDAR");
    download("planetpulse-esg-calendar.ics", lines.join("\r\n"), "text/calendar");
    log("exported", "ESG reporting calendar", `${sorted.length} events exported to iCal`);
    toast.success("Calendar exported", { description: "Open the file to add the milestones to Outlook or Google Calendar." });
  };
  const apply = () => {
    const t = CAL_TEMPLATES.find((x) => x.id === tpl);
    const p = APPLY_TO.find((x) => x.label === period);
    if (!t || !p) return;
    if (events.some((e) => e.cycle === p.label && e.type !== "custom")) {
      toast("This period already has its milestones");
      return;
    }
    addEvents(t.milestones.map((m, i) => ({
      id: `ev-${p.label}-${i}`, title: m.label, type: m.type, date: format(addDays(parseISO(p.end), m.offset), "yyyy-MM-dd"), cycle: p.label, report: null,
    })));
    setMonth(format(addDays(parseISO(p.end), 1), "yyyy-MM-01"));
    toast.success(`${t.name} applied to ${p.label}`, { description: `${t.milestones.length} milestones created. Drag any of them to adjust the date.` });
  };

  const months = view === "quarter" ? [0, 1, 2].map((n) => format(addMonths(parseISO(month), n), "yyyy-MM-dd")) : [month];
  return (
    <>
      <PageHeader title="ESG reporting calendar" subtitle="The calendar drives every task. Apply a template to a period, then drag a milestone to another day to adjust it.">
        <Button variant="outline" onClick={ical}><Download className="size-4" /> Export to iCal</Button>
        <Button variant="outline" onClick={() => toast("Email reminders are switched on in step 4", { description: "Owners will be reminded 7 days and 1 day before each milestone." })}><Mail className="size-4" /> Sync reminders to email</Button>
        <Button disabled={!canEdit} onClick={() => setAdding(true)}><Plus className="size-4" /> Custom event</Button>
      </PageHeader>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,1fr)]">
        <Panel
          title={view === "list" ? "All milestones" : view === "quarter" ? `Quarter from ${format(parseISO(month), "MMMM yyyy")}` : format(parseISO(month), "MMMM yyyy")}
          action={
            <div className="flex items-center gap-1">
              {(["month", "quarter", "list"] as const).map((v) => (
                <Button key={v} size="sm" variant={view === v ? "default" : "outline"} className="h-7 capitalize" onClick={() => void navigate({ to: ".", search: { view: v } })}>{v}</Button>
              ))}
              {view !== "list" ? (
                <>
                  <Button size="icon" variant="outline" className="size-7" aria-label="Previous" onClick={() => shift(view === "quarter" ? -3 : -1)}><ChevronLeft className="size-4" /></Button>
                  <Button size="icon" variant="outline" className="size-7" aria-label="Next" onClick={() => shift(view === "quarter" ? 3 : 1)}><ChevronRight className="size-4" /></Button>
                </>
              ) : null}
            </div>
          }
        >
          {view === "list" ? (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-[11px] uppercase text-muted-foreground">
                  <tr className="border-b border-border"><th className="py-2 pr-3">Date</th><th className="py-2 pr-3">Milestone</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Cycle</th><th className="py-2">When</th></tr>
                </thead>
                <tbody>
                  {sorted.map((e) => (
                    <tr key={e.id} className="cursor-pointer border-b border-border hover:bg-muted" onClick={() => setSelected(e)}>
                      <td className="py-2 pr-3 font-semibold">{fmtDate(e.date)}</td>
                      <td className="py-2 pr-3">{e.title}</td>
                      <td className="py-2 pr-3"><span className="inline-flex items-center gap-1.5"><span className="size-2 rounded-full" style={{ background: EVENT_META[e.type].color }} />{EVENT_META[e.type].label}</span></td>
                      <td className="py-2 pr-3">{e.cycle}</td>
                      <td className="py-2">{countdown(e.date)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={view === "quarter" ? "grid gap-4 lg:grid-cols-3" : ""}>
              {months.map((m) => (
                <div key={m}>
                  {view === "quarter" ? <p className="mb-1 text-sm font-bold">{format(parseISO(m), "MMMM yyyy")}</p> : null}
                  <MonthGrid
                    month={m} events={events} onSelect={setSelected}
                    {...(canEdit ? { onMove: (id: string, date: string) => setPending({ id, date }) } : {})}
                  />
                </div>
              ))}
            </div>
          )}
          <div className="mt-3"><EventLegend /></div>
          {!canEdit && view !== "list" ? <p className="mt-2 text-xs text-muted-foreground">Only the ESG Head can move milestones or add events.</p> : null}
        </Panel>

        <div className="space-y-5">
          <Panel title="Recurring templates">
            <div className="space-y-3">
              <div>
                <Label>Template</Label>
                <Select value={tpl} onValueChange={(v) => { setTpl(v); setPeriod(v === "annual" ? "FY 2027" : "Q1 2027"); }}>
                  <SelectTrigger className="mt-1" aria-label="Template"><SelectValue /></SelectTrigger>
                  <SelectContent>{CAL_TEMPLATES.map((t) => <SelectItem key={t.id} value={t.id}>{t.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label>Apply to period</Label>
                <Select value={period} onValueChange={setPeriod}>
                  <SelectTrigger className="mt-1" aria-label="Apply to period"><SelectValue /></SelectTrigger>
                  <SelectContent>{APPLY_TO.filter((p) => p.template === tpl).map((p) => <SelectItem key={p.label} value={p.label}>{p.label}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <ul className="space-y-1 rounded-lg bg-muted p-3 text-xs">
                {CAL_TEMPLATES.find((t) => t.id === tpl)?.milestones.map((m) => (
                  <li key={m.label} className="flex justify-between gap-2"><span>{m.label}</span><span className="font-semibold">+{m.offset} days</span></li>
                ))}
              </ul>
              <Button className="w-full" disabled={!canEdit} onClick={apply}>Apply template</Button>
            </div>
          </Panel>
        </div>
      </div>

      <Dialog open={selected !== null} onOpenChange={(o) => !o && setSelected(null)}>
        <DialogContent>
          {selected ? (
            <>
              <DialogHeader>
                <DialogTitle>{selected.title}</DialogTitle>
                <DialogDescription>{fmtDate(selected.date)} · {selected.cycle} · {countdown(selected.date)}</DialogDescription>
              </DialogHeader>
              <div className="space-y-3 text-sm">
                <Chip tone="neutral"><span className="size-2 rounded-full" style={{ background: EVENT_META[selected.type].color }} />{EVENT_META[selected.type].label}</Chip>
                <p><span className="font-semibold">{linked(selected)}</span> open tasks are due on or before this milestone.</p>
                {selected.report ? <p>Drives the report: <span className="font-semibold">{REPORTS.find((r) => r.id === selected.report)?.title}</span></p> : null}
              </div>
              <DialogFooter>
                <Button asChild variant="outline"><Link to="/modules/tasks">Open tasks</Link></Button>
                {selected.report ? <Button asChild><Link to="/reports">Open report</Link></Button> : null}
              </DialogFooter>
            </>
          ) : null}
        </DialogContent>
      </Dialog>

      <Dialog open={pending !== null} onOpenChange={(o) => !o && setPending(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Move this milestone?</DialogTitle>
            <DialogDescription>
              {pendingEvent ? `"${pendingEvent.title}" moves from ${fmtDate(pendingEvent.date)} to ${pending ? fmtDate(pending.date) : ""}. Owners of linked tasks will see the new date.` : ""}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPending(null)}>Cancel</Button>
            <Button onClick={() => { if (pending) moveEvent(pending.id, pending.date); setPending(null); toast.success("Milestone moved"); }}>Move milestone</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add a custom event</DialogTitle><DialogDescription>For dates outside the standard cycle, such as a workshop or an audit visit.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label htmlFor="ev-title">Title</Label><Input id="ev-title" className="mt-1" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
            <div><Label htmlFor="ev-date">Date</Label><Input id="ev-date" type="date" className="mt-1" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} /></div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button
              disabled={draft.title.trim().length < 3 || draft.date === ""}
              onClick={() => {
                addEvents([{ id: `ev-c-${events.length}`, title: draft.title.trim(), type: "custom" as EventType, date: draft.date, cycle: "Custom", report: null }]);
                setMonth(`${draft.date.slice(0, 7)}-01`);
                setAdding(false);
                setDraft({ title: "", date: "2027-02-10" });
                toast.success("Event added");
              }}
            >
              Add event
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
