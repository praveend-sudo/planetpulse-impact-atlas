import { createFileRoute, Link } from "@tanstack/react-router";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { BellRing, Paperclip, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, PageHeader, Panel, Stat, Who, type ChipTone } from "@/components/pp";
import { ReminderBox, shiftDay } from "@/components/reminders";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Textarea } from "@/components/ui/textarea";
import { useData } from "@/lib/data";
import { EVENT_META, WORK_STATUS_LABEL, type WorkStatus, type WorkTask } from "@/lib/reference";
import { fmtDate, fmtDay } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { canRemindOn, isOpen, taskHealth } from "@/lib/rules";
import { taskSearch } from "@/lib/search";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/tasks")({
  validateSearch: taskSearch,
  head: () => pageHead("Tasks", "Create tasks, set reminders and monitor progress: yours, your team's, a board, a filtered list and a timeline."),
  component: TasksPage,
});

type Group = "todo" | "in_progress" | "in_review" | "done";
const GROUP_LABEL: Record<Group, string> = { todo: "To do", in_progress: "In progress", in_review: "In review", done: "Done" };
const GROUP_TONE: Record<Group, ChipTone> = { todo: "neutral", in_progress: "info", in_review: "warn", done: "good" };
type Item = {
  id: string; kind: "data" | "work"; title: string; segment: string | null; owner: string; due: string;
  priority: "low" | "medium" | "high"; group: Group; label: string;
};
const VIEWS = [["my", "My tasks"], ["team", "Team tasks"], ["monitor", "Monitor"], ["kanban", "Board"], ["list", "List"], ["timeline", "Timeline"]] as const;
const PRIORITY_TONE: Record<Item["priority"], ChipTone> = { low: "neutral", medium: "info", high: "rust" };

function TasksPage() {
  const { USERS, branchName, kpi, user, daysUntil, DEMO_TODAY, ROLE_USER } = useData();
  const { view = "my", task: openId = null } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { tasks, workTasks, me, role, segments, events, readOnly, patchTask, patchWorkTask, addWorkTask, reminders, addReminder, cancelReminder, taskTitle } = useApp();
  const setOpenId = (id: string | null) => void navigate({ to: ".", search: id ? { view, task: id } : { view } });
  const [creating, setCreating] = useState(false);
  const [f, setF] = useState({ segment: "all", owner: "all", group: "all", kind: "all", priority: "all" });
  const [picked, setPicked] = useState<string[]>([]);
  const [bulkOwner, setBulkOwner] = useState("");
  const [bulkDue, setBulkDue] = useState("");
  const [comment, setComment] = useState("");
  const blank = () => ({
    title: "", description: "", segment: "none", owner: me.id, reviewer: ROLE_USER.esg_head, due: shiftDay(DEMO_TODAY, 7), priority: "medium" as Item["priority"],
    remind: true, remindOn: shiftDay(DEMO_TODAY, 5),
  });
  const [draft, setDraft] = useState(blank);

  const items: Item[] = [
    ...workTasks.map<Item>((w) => ({
      id: w.id, kind: "work", title: w.title, segment: w.segment, owner: w.owner, due: w.due, priority: w.priority,
      group: w.status === "todo" || w.status === "blocked" ? "todo" : w.status === "done" ? "done" : w.status,
      label: WORK_STATUS_LABEL[w.status],
    })),
    ...tasks.map<Item>((t) => ({
      id: t.id, kind: "data", title: `${kpi(t.kpi).name}, ${t.branch ? branchName(t.branch) : t.dept}`, segment: t.segment, owner: t.owner, due: t.due,
      priority: isOpen(t.status) && daysUntil(t.due) < 0 ? "high" : "medium",
      group: t.status === "received" || t.status === "rejected" ? "todo" : t.status === "in_progress" || t.status === "extracted" ? "in_progress" : t.status === "submitted" || t.status === "checked" ? "in_review" : "done",
      label: t.status === "rejected" ? "Rejected" : GROUP_LABEL[t.status === "received" ? "todo" : t.status === "in_progress" || t.status === "extracted" ? "in_progress" : t.status === "submitted" || t.status === "checked" ? "in_review" : "done"],
    })),
  ];
  const mySegments = segments.filter((s) => s.owner === me.id || s.deputy === me.id).map((s) => s.id);
  const segName = (id: string | null) => segments.find((s) => s.id === id)?.name ?? "No segment";
  const open = workTasks.find((w) => w.id === openId) ?? null;

  const filtered = items.filter(
    (i) =>
      (f.segment === "all" || i.segment === f.segment) && (f.owner === "all" || i.owner === f.owner) &&
      (f.group === "all" || i.group === f.group) && (f.kind === "all" || i.kind === f.kind) && (f.priority === "all" || i.priority === f.priority),
  );
  const scoped = view === "my" ? items.filter((i) => i.owner === me.id) : view === "team" ? items.filter((i) => (mySegments.length ? mySegments.includes(i.segment ?? "") : true)) : filtered;
  const sorted = [...scoped].sort((a, b) => a.due.localeCompare(b.due));

  const applyBulk = (kind: "owner" | "due" | "remind") => {
    if (picked.length === 0) return;
    if (kind === "remind") {
      for (const id of picked) {
        const i = items.find((x) => x.id === id);
        if (i) addReminder({ kind: i.kind, id }, { on: DEMO_TODAY, to: i.owner, note: `Sent by ${me.name}` });
      }
      toast.success(`Reminder sent for ${picked.length} task${picked.length === 1 ? "" : "s"}`, { description: "Owners see it under the bell now. Email reminders arrive in a later step." });
    } else {
      for (const id of picked) {
        const patch = kind === "owner" ? { owner: bulkOwner } : { due: bulkDue };
        if (id.startsWith("W")) patchWorkTask(id, patch);
        else patchTask(id, patch, "edited", kind === "owner" ? `Reassigned to ${user(bulkOwner).name}` : `Due date changed to ${bulkDue}`);
      }
      toast.success(kind === "owner" ? `Reassigned ${picked.length} tasks to ${user(bulkOwner).name}` : `Due date changed for ${picked.length} tasks`);
    }
    setPicked([]);
  };

  const Title = ({ i }: { i: Item }) =>
    i.kind === "data" ? (
      <Link to="/modules/data-collection/$taskId" params={{ taskId: i.id }} className="font-semibold hover:underline">{i.title}</Link>
    ) : (
      <button type="button" className="text-left font-semibold hover:underline" onClick={() => setOpenId(i.id)}>{i.title}</button>
    );

  const table = (rows: Item[], selectable: boolean) =>
    rows.length === 0 ? (
      <EmptyState title="No tasks here" hint="Nothing matches this view. Try another tab or clear the filters." />
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-[11px] uppercase text-muted-foreground">
            <tr className="border-b border-border">
              {selectable ? <th className="w-8 py-2" /> : null}
              <th className="py-2 pr-3">Task</th><th className="py-2 pr-3">Type</th><th className="py-2 pr-3">Segment</th><th className="py-2 pr-3">Owner</th>
              <th className="py-2 pr-3">Due</th><th className="py-2 pr-3">Priority</th><th className="py-2">Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((i) => (
              <tr key={i.id} className="border-b border-border last:border-0">
                {selectable ? (
                  <td className="py-2"><Checkbox aria-label={`Select ${i.id}`} checked={picked.includes(i.id)} onCheckedChange={(c) => setPicked((p) => (c ? [...p, i.id] : p.filter((x) => x !== i.id)))} /></td>
                ) : null}
                <td className="py-2 pr-3"><span className="mr-2 text-xs text-muted-foreground">{i.id}</span><Title i={i} /></td>
                <td className="py-2 pr-3"><Chip tone={i.kind === "work" ? "mint" : "neutral"}>{i.kind === "work" ? "Work task" : "Data task"}</Chip></td>
                <td className="py-2 pr-3">{segName(i.segment)}</td>
                <td className="py-2 pr-3">{user(i.owner).name}</td>
                <td className="py-2 pr-3 whitespace-nowrap">{fmtDate(i.due)}{i.group !== "done" && daysUntil(i.due) < 0 ? <Chip tone="rust" className="ml-2">Late</Chip> : null}</td>
                <td className="py-2 pr-3"><Chip tone={PRIORITY_TONE[i.priority]} className="capitalize">{i.priority}</Chip></td>
                <td className="py-2"><Chip tone={i.label === "Rejected" ? "bad" : GROUP_TONE[i.group]}>{i.label}</Chip></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );

  const filterSelect = (key: keyof typeof f, label: string, options: [string, string][]) => (
    <Select value={f[key]} onValueChange={(v) => setF({ ...f, [key]: v })}>
      <SelectTrigger className="w-44 bg-card" aria-label={label}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value="all">{label}: all</SelectItem>
        {options.map(([v, l]) => <SelectItem key={v} value={v}>{l}</SelectItem>)}
      </SelectContent>
    </Select>
  );

  // Monitoring
  // A data task waiting for its checker is no longer late for its owner, matching the overdue count elsewhere.
  const health = (i: Item) => taskHealth(daysUntil(i.due), i.group === "done" || (i.kind === "data" && i.group === "in_review"));
  const lateItems = items.filter((i) => health(i) === "late").sort((a, b) => a.due.localeCompare(b.due));
  const soonItems = items.filter((i) => health(i) === "due_soon");
  const doneCount = items.filter((i) => i.group === "done").length;
  const upcoming = reminders.filter((r) => r.status === "scheduled" && r.on > DEMO_TODAY);
  const remindedToday = (i: Item) => reminders.some((r) => r.task.kind === i.kind && r.task.id === i.id && r.on === DEMO_TODAY && r.status === "scheduled");
  const workload = USERS.map((u) => {
    const mine = items.filter((i) => i.owner === u.id);
    return {
      user: u, total: mine.length, done: mine.filter((i) => i.group === "done").length,
      late: mine.filter((i) => health(i) === "late").length, soon: mine.filter((i) => health(i) === "due_soon").length,
    };
  }).filter((w) => w.total > 0).sort((a, b) => b.late - a.late || b.soon - a.soon || a.user.name.localeCompare(b.user.name));

  const start = parseISO(`${DEMO_TODAY.slice(0, 7)}-01`);
  const pos = (iso: string) => Math.max(0, Math.min(100, (differenceInCalendarDays(parseISO(iso), start) / 30) * 100));

  return (
    <>
      <PageHeader title="Tasks" subtitle="Data tasks come from the reporting calendar. Work tasks are everything else, such as drafting a narrative or collecting a board approval.">
        <Button disabled={readOnly} onClick={() => setCreating(true)}><Plus className="size-4" /> New task</Button>
      </PageHeader>
      <div className="mb-4 flex flex-wrap gap-2" role="tablist" aria-label="Task views">
        {VIEWS.map(([v, l]) => (
          <Button key={v} role="tab" aria-selected={view === v} variant={view === v ? "default" : "outline"} onClick={() => void navigate({ to: ".", search: { view: v } })}>{l}</Button>
        ))}
      </div>

      {view === "my" ? <Panel title={`My tasks, ${me.name}`}>{table(sorted, false)}</Panel> : null}

      {view === "team" ? (
        <Panel title={mySegments.length ? `Team tasks: ${mySegments.map(segName).join(", ")}` : "Team tasks, all segments"}>
          {mySegments.length === 0 ? <p className="mb-3 text-sm text-muted-foreground">You do not own a segment, so every segment is shown. Switch the demo role to Segment Owner to see one team.</p> : null}
          {table(sorted, false)}
        </Panel>
      ) : null}

      {view === "monitor" ? (
        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Stat label="Open tasks" value={items.length - doneCount} hint={`of ${items.length} in this period`} tone="info" />
            <Stat label="Due in 7 days" value={soonItems.length} hint="Not yet finished" tone="warn" />
            <Stat label="Late" value={lateItems.length} hint="Past the due date, not yet submitted" tone="rust" />
            <Stat label="Done" value={`${items.length ? Math.round((doneCount / items.length) * 100) : 0}%`} hint={`${doneCount} tasks finished`} tone="good" />
            <Stat label="Reminders scheduled" value={upcoming.length} hint="Still to be sent" tone="mint" />
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Panel title={`Late tasks (${lateItems.length})`}>
              {lateItems.length === 0 ? <EmptyState title="Nothing is late" hint="Every open task is still inside its due date." /> : (
                <ul className="max-h-96 divide-y divide-border overflow-y-auto text-sm">
                  {lateItems.map((i) => (
                    <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate"><span className="mr-2 text-xs text-muted-foreground">{i.id}</span><Title i={i} /></p>
                        <p className="text-xs text-muted-foreground">{user(i.owner).name} · due {fmtDate(i.due)} · <span className="font-semibold text-rust">{-daysUntil(i.due)} day{daysUntil(i.due) === -1 ? "" : "s"} late</span></p>
                      </div>
                      <Button
                        size="sm" variant="outline" disabled={readOnly || remindedToday(i)}
                        onClick={() => {
                          addReminder({ kind: i.kind, id: i.id }, { on: DEMO_TODAY, to: i.owner, note: `This task is late. Sent by ${me.name}.` });
                          toast.success(`${user(i.owner).name} has been reminded`);
                        }}
                      >
                        <BellRing className="size-4" /> {remindedToday(i) ? "Reminded" : "Remind"}
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </Panel>
            <Panel title="Workload by owner">
              <div className="max-h-96 overflow-auto">
                <table className="w-full text-sm">
                  <thead className="text-left text-[11px] uppercase text-muted-foreground">
                    <tr className="border-b border-border"><th className="py-2 pr-3">Owner</th><th className="py-2 pr-3 text-right">Open</th><th className="py-2 pr-3 text-right">Due soon</th><th className="py-2 pr-3 text-right">Late</th><th className="py-2">Done</th></tr>
                  </thead>
                  <tbody>
                    {workload.map((w) => {
                      const pct = Math.round((w.done / w.total) * 100);
                      return (
                        <tr key={w.user.id} className="border-b border-border last:border-0">
                          <td className="py-2 pr-3 font-medium">{w.user.name}</td>
                          <td className="py-2 pr-3 text-right tabular-nums">{w.total - w.done}</td>
                          <td className="py-2 pr-3 text-right tabular-nums">{w.soon}</td>
                          <td className={`py-2 pr-3 text-right tabular-nums ${w.late ? "font-bold text-rust" : ""}`}>{w.late}</td>
                          <td className="py-2">
                            <div className="flex items-center gap-2">
                              <div className="h-2 w-24 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${w.user.name} tasks done`}>
                                <div className="h-full rounded-full bg-primary" style={{ width: `${pct}%` }} />
                              </div>
                              <span className="text-xs tabular-nums text-muted-foreground">{pct}%</span>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Panel>
          </div>
          <Panel title={`Scheduled reminders (${upcoming.length})`}>
            {upcoming.length === 0 ? <EmptyState title="No reminders waiting" hint="Open a task and choose Set reminder, or tick the reminder box when you create a task." /> : (
              <ul className="divide-y divide-border text-sm">
                {upcoming.map((r) => (
                  <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate font-medium"><span className="mr-2 text-xs text-muted-foreground">{r.task.id}</span>{taskTitle(r.task)}</p>
                      <p className="text-xs text-muted-foreground">{fmtDate(r.on)} · to {user(r.to).name}{r.note ? ` · ${r.note}` : ""}</p>
                    </div>
                    <Button size="sm" variant="ghost" disabled={readOnly} onClick={() => { cancelReminder(r.id); toast("Reminder cancelled"); }}>Cancel</Button>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      ) : null}

      {view === "list" ? (
        <Panel title={`All tasks (${sorted.length})`}>
          <div className="mb-3 flex flex-wrap gap-2">
            {filterSelect("segment", "Segment", segments.map((s) => [s.id, s.name]))}
            {filterSelect("owner", "Owner", USERS.map((u) => [u.id, u.name]))}
            {filterSelect("group", "Status", Object.entries(GROUP_LABEL))}
            {filterSelect("kind", "Type", [["data", "Data task"], ["work", "Work task"]])}
            {filterSelect("priority", "Priority", [["high", "High"], ["medium", "Medium"], ["low", "Low"]])}
          </div>
          <div className="mb-3 flex flex-wrap items-center gap-2 rounded-lg bg-muted p-2 text-sm">
            <span className="font-semibold">{picked.length} selected</span>
            <Select value={bulkOwner} onValueChange={setBulkOwner}>
              <SelectTrigger className="h-8 w-48 bg-card" aria-label="Reassign to"><SelectValue placeholder="Reassign to" /></SelectTrigger>
              <SelectContent>{USERS.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
            </Select>
            <Button size="sm" variant="outline" disabled={readOnly || !picked.length || !bulkOwner} onClick={() => applyBulk("owner")}>Reassign</Button>
            <Input type="date" aria-label="New due date" className="h-8 w-40 bg-card" value={bulkDue} onChange={(e) => setBulkDue(e.target.value)} />
            <Button size="sm" variant="outline" disabled={readOnly || !picked.length || !bulkDue} onClick={() => applyBulk("due")}>Change due date</Button>
            <Button size="sm" variant="outline" disabled={readOnly || !picked.length} onClick={() => applyBulk("remind")}>Send reminder</Button>
          </div>
          {table(sorted, true)}
        </Panel>
      ) : null}

      {view === "kanban" ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {(Object.keys(GROUP_LABEL) as Group[]).map((g) => {
            const col = items.filter((i) => i.group === g).sort((a, b) => (a.kind === b.kind ? a.due.localeCompare(b.due) : a.kind === "work" ? -1 : 1));
            return (
              <section key={g} className="rounded-xl border border-border bg-muted/50">
                <header className="flex items-center justify-between rounded-t-xl bg-strip px-3 py-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider">{GROUP_LABEL[g]}</h3>
                  <span className="grid size-6 place-items-center rounded-full bg-card text-xs font-bold">{col.length}</span>
                </header>
                <div className="max-h-[640px] space-y-2 overflow-y-auto p-2">
                  {col.map((i) => (
                    <div key={i.id} className="rounded-lg border border-border bg-card p-3 text-sm">
                      <p className="mb-1 flex items-center justify-between gap-2 text-[11px] font-bold text-muted-foreground"><span>{i.id}</span><Chip tone={i.kind === "work" ? "mint" : "neutral"}>{i.kind === "work" ? "Work" : "Data"}</Chip></p>
                      <Title i={i} />
                      <p className="mt-1 text-xs text-muted-foreground">{user(i.owner).name} · due {fmtDay(i.due)}</p>
                    </div>
                  ))}
                </div>
              </section>
            );
          })}
        </div>
      ) : null}

      {view === "timeline" ? (
        <Panel title="Timeline against calendar milestones, January 2027">
          <div className="overflow-x-auto">
            <div className="min-w-[760px]">
              <div className="relative ml-56 h-12 border-b border-border">
                {events.filter((e) => e.date.startsWith(DEMO_TODAY.slice(0, 7))).map((e) => (
                  <div key={e.id} className="absolute bottom-0 flex -translate-x-1/2 flex-col items-center" style={{ left: `${pos(e.date)}%` }} title={`${e.title}, ${fmtDate(e.date)}`}>
                    <span className="text-[10px] font-semibold">{fmtDay(e.date)}</span>
                    <span className="size-2.5 rounded-full" style={{ background: EVENT_META[e.type].color }} />
                  </div>
                ))}
              </div>
              {[...workTasks.map((w) => ({ id: w.id, label: w.title, from: w.due, days: 7, done: w.status === "done", work: true })),
                ...segments.map((s) => {
                  const ts = tasks.filter((t) => t.segment === s.id);
                  return { id: s.id, label: `${s.name} data (${ts.filter((t) => !isOpen(t.status)).length}/${ts.length} submitted)`, from: "2027-01-15", days: 11, done: ts.every((t) => !isOpen(t.status)), work: false };
                })].map((r) => {
                const end = pos(r.from);
                const width = (r.days / 30) * 100;
                return (
                  <div key={r.id} className="flex items-center border-b border-border py-1.5">
                    <div className="w-56 shrink-0 truncate pr-3 text-xs font-medium" title={r.label}>{r.label}</div>
                    <div className="relative h-5 flex-1">
                      <div className="absolute inset-y-0 w-px bg-ink" style={{ left: `${pos(DEMO_TODAY)}%` }} title="Today" />
                      <div className={`absolute inset-y-0.5 rounded-full ${r.done ? "bg-rate-green" : daysUntil(r.from) < 0 ? "bg-rust" : r.work ? "bg-info" : "bg-primary"}`} style={{ left: `${Math.max(0, end - width)}%`, width: `${Math.min(width, end)}%` }} />
                    </div>
                  </div>
                );
              })}
              <p className="mt-2 text-xs text-muted-foreground">Bars end on the due date. Green is done, rust is late, the dark line is today (18 Jan). Dots above are calendar milestones.</p>
            </div>
          </div>
        </Panel>
      ) : null}

      <Sheet open={open !== null} onOpenChange={(o) => { if (!o) { setComment(""); setOpenId(null); } }}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {open ? <WorkDetail w={open} comment={comment} setComment={setComment} segName={segName(open.segment)} /> : null}
        </SheetContent>
      </Sheet>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>New task</DialogTitle><DialogDescription>For work that is not a data figure, such as a narrative, an approval or a survey.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label htmlFor="wt-title">Title</Label><Input id="wt-title" className="mt-1" maxLength={120} value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
            <div><Label htmlFor="wt-desc">What needs doing (optional)</Label><Textarea id="wt-desc" className="mt-1" rows={2} maxLength={1000} value={draft.description} onChange={(e) => setDraft({ ...draft, description: e.target.value })} /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div><Label>Segment</Label>
                <Select value={draft.segment} onValueChange={(v) => setDraft({ ...draft, segment: v })}>
                  <SelectTrigger className="mt-1" aria-label="Segment"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="none">No segment</SelectItem>{segments.map((s) => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Owner</Label>
                <Select value={draft.owner} onValueChange={(v) => setDraft({ ...draft, owner: v })}>
                  <SelectTrigger className="mt-1" aria-label="Owner"><SelectValue /></SelectTrigger>
                  <SelectContent>{USERS.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Reviewer</Label>
                <Select value={draft.reviewer} onValueChange={(v) => setDraft({ ...draft, reviewer: v })}>
                  <SelectTrigger className="mt-1" aria-label="Reviewer"><SelectValue /></SelectTrigger>
                  <SelectContent>{USERS.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label htmlFor="wt-due">Due date</Label><Input id="wt-due" type="date" className="mt-1" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} /></div>
              <div><Label>Priority</Label>
                <Select value={draft.priority} onValueChange={(v) => setDraft({ ...draft, priority: v as Item["priority"] })}>
                  <SelectTrigger className="mt-1" aria-label="Priority"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
            <div className="rounded-lg bg-muted p-3">
              <div className="flex items-center gap-2">
                <Checkbox id="wt-remind" checked={draft.remind} onCheckedChange={(v) => setDraft({ ...draft, remind: Boolean(v) })} />
                <Label htmlFor="wt-remind">Remind the owner before it is due</Label>
              </div>
              {draft.remind ? (
                <div className="mt-2">
                  <Label htmlFor="wt-remind-on" className="text-xs">Remind on</Label>
                  <Input id="wt-remind-on" type="date" className="mt-1 w-44 bg-card" min={DEMO_TODAY} value={draft.remindOn} onChange={(e) => setDraft({ ...draft, remindOn: e.target.value })} />
                  {!canRemindOn(draft.remindOn, DEMO_TODAY) ? <p className="mt-1 text-xs text-rust">Choose today or a later date.</p> : null}
                </div>
              ) : null}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreating(false)}>Cancel</Button>
            <Button
              disabled={draft.title.trim().length < 3 || !draft.due || (draft.remind && !canRemindOn(draft.remindOn, DEMO_TODAY))}
              onClick={() => {
                addWorkTask({
                  id: `W-${String(workTasks.length + 1).padStart(3, "0")}`, uid: "", title: draft.title.trim(), description: draft.description.trim(), segment: draft.segment === "none" ? null : draft.segment,
                  owner: draft.owner, reviewer: draft.reviewer, due: draft.due, priority: draft.priority, status: "todo", checklist: [], comments: [], attachments: [], delegatedTo: null,
                }, draft.remind ? { on: draft.remindOn, to: draft.owner, note: "" } : undefined);
                setCreating(false);
                setDraft(blank());
                toast.success("Task created", { description: draft.remind ? `${user(draft.owner).name} will be reminded on ${fmtDate(draft.remindOn)}.` : `Assigned to ${user(draft.owner).name}.` });
              }}
            >
              Create task
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

function WorkDetail({ w, comment, setComment, segName }: { w: WorkTask; comment: string; setComment: (s: string) => void; segName: string }) {
  const { USERS, user, DEMO_TODAY } = useData();
  const { patchWorkTask, me, readOnly } = useApp();
  return (
    <>
      <SheetHeader>
        <SheetTitle>{w.title}</SheetTitle>
        <SheetDescription>{w.id} · Work task · {segName} · due {fmtDate(w.due)}</SheetDescription>
      </SheetHeader>
      <div className="space-y-5 px-4 pb-6 text-sm">
        {w.description ? <p>{w.description}</p> : null}
        <div className="grid gap-3 sm:grid-cols-2">
          <div><p className="mb-1 text-xs font-bold uppercase text-muted-foreground">Owner</p><Who id={w.owner} /></div>
          <div><p className="mb-1 text-xs font-bold uppercase text-muted-foreground">Reviewer</p><Who id={w.reviewer} /></div>
          <div>
            <p className="mb-1 text-xs font-bold uppercase text-muted-foreground">Status</p>
            <Select value={w.status} disabled={readOnly} onValueChange={(v) => patchWorkTask(w.id, { status: v as WorkStatus })}>
              <SelectTrigger aria-label="Status"><SelectValue /></SelectTrigger>
              <SelectContent>{(Object.keys(WORK_STATUS_LABEL) as WorkStatus[]).map((s) => <SelectItem key={s} value={s}>{WORK_STATUS_LABEL[s]}</SelectItem>)}</SelectContent>
            </Select>
          </div>
          <div>
            <p className="mb-1 text-xs font-bold uppercase text-muted-foreground">Delegate to a colleague</p>
            <Select
              value={w.delegatedTo ?? ""} disabled={readOnly}
              onValueChange={(v) => { patchWorkTask(w.id, { delegatedTo: v }); toast("Delegation requested", { description: `The segment owner must approve handing this to ${user(v).name}.` }); }}
            >
              <SelectTrigger aria-label="Delegate to"><SelectValue placeholder="Choose a colleague" /></SelectTrigger>
              <SelectContent>{USERS.filter((u) => u.id !== w.owner).map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
            </Select>
            {w.delegatedTo ? <p className="mt-1 text-xs text-rust">Waiting for the segment owner to approve.</p> : null}
          </div>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Checklist</p>
          {w.checklist.length === 0 ? <p className="text-muted-foreground">No checklist items yet.</p> : (
            <ul className="space-y-2">
              {w.checklist.map((c, i) => (
                <li key={c.text} className="flex items-center gap-2">
                  <Checkbox id={`${w.id}-c${i}`} checked={c.done} disabled={readOnly} onCheckedChange={(v) => patchWorkTask(w.id, { checklist: w.checklist.map((x, j) => (j === i ? { ...x, done: Boolean(v) } : x)) })} />
                  <label htmlFor={`${w.id}-c${i}`} className={c.done ? "text-muted-foreground line-through" : ""}>{c.text}</label>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Reminders</p>
          <ReminderBox task={{ kind: "work", id: w.id }} owner={w.owner} due={w.due} />
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Attachments</p>
          {w.attachments.length === 0 ? <p className="text-muted-foreground">Nothing attached.</p> : (
            <ul className="space-y-1">{w.attachments.map((a) => <li key={a} className="flex items-center gap-2"><Paperclip className="size-4 text-muted-foreground" />{a}</li>)}</ul>
          )}
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">Comments</p>
          <ul className="space-y-3">
            {w.comments.map((c) => (
              <li key={c.at + c.body} className="rounded-lg bg-muted p-3">
                <p className="text-xs font-semibold">{user(c.author).name} · {fmtDate(c.at)}</p>
                <p>{c.body.split(/(@[A-Z][a-z]+(?: [A-Z][a-z]+)*)/).map((part, i) => (part.startsWith("@") ? <span key={i} className="font-semibold text-primary">{part}</span> : part))}</p>
              </li>
            ))}
          </ul>
          <Textarea className="mt-3" value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Write a comment. Use @Name to mention a colleague." aria-label="New comment" disabled={readOnly} />
          <Button
            className="mt-2" disabled={readOnly || comment.trim().length === 0}
            onClick={() => { patchWorkTask(w.id, { comments: [...w.comments, { author: me.id, body: comment.trim(), at: DEMO_TODAY }] }); setComment(""); }}
          >
            Add comment
          </Button>
        </div>
        <div>
          <p className="mb-2 text-xs font-bold uppercase text-muted-foreground">History</p>
          <ul className="space-y-1 text-xs text-muted-foreground">
            <li>Created by Nadeesha Perera when the Q4 2026 period was opened, 11 Jan 2027</li>
            <li>Assigned to {user(w.owner).name}, 11 Jan 2027</li>
            {w.comments.map((c) => <li key={c.at + c.body}>Comment by {user(c.author).name}, {fmtDate(c.at)}</li>)}
          </ul>
        </div>
      </div>
    </>
  );
}
