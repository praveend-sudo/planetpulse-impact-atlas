import { createFileRoute, Link } from "@tanstack/react-router";
import { differenceInCalendarDays, parseISO } from "date-fns";
import { Paperclip, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, EmptyState, PageHeader, Panel, Who, type ChipTone } from "@/components/pp";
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
import { isOpen } from "@/lib/rules";
import { viewSearch } from "@/lib/search";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/tasks")({
  validateSearch: viewSearch,
  head: () => pageHead("Tasks", "Data tasks and work tasks in one place: yours, your team's, a board, a filtered list and a timeline."),
  component: TasksPage,
});

type Group = "todo" | "in_progress" | "in_review" | "done";
const GROUP_LABEL: Record<Group, string> = { todo: "To do", in_progress: "In progress", in_review: "In review", done: "Done" };
const GROUP_TONE: Record<Group, ChipTone> = { todo: "neutral", in_progress: "info", in_review: "warn", done: "good" };
type Item = {
  id: string; kind: "data" | "work"; title: string; segment: string | null; owner: string; due: string;
  priority: "low" | "medium" | "high"; group: Group; label: string;
};
const VIEWS = [["my", "My tasks"], ["team", "Team tasks"], ["kanban", "Board"], ["list", "List"], ["timeline", "Timeline"]] as const;
const PRIORITY_TONE: Record<Item["priority"], ChipTone> = { low: "neutral", medium: "info", high: "rust" };

function TasksPage() {
  const { USERS, branchName, kpi, user, daysUntil, DEMO_TODAY, ROLE_USER } = useData();
  const { view = "my" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { tasks, workTasks, me, role, segments, events, readOnly, patchTask, patchWorkTask, addWorkTask } = useApp();
  const [openId, setOpenId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [f, setF] = useState({ segment: "all", owner: "all", group: "all", kind: "all", priority: "all" });
  const [picked, setPicked] = useState<string[]>([]);
  const [bulkOwner, setBulkOwner] = useState("");
  const [bulkDue, setBulkDue] = useState("");
  const [comment, setComment] = useState("");
  const [draft, setDraft] = useState({ title: "", segment: "none", owner: me.id, due: "2027-01-29", priority: "medium" as Item["priority"] });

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
      toast.success(`Reminder sent for ${picked.length} task${picked.length === 1 ? "" : "s"}`, { description: "Owners are reminded in the app. Email reminders are switched on in step 4." });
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

  const start = parseISO(`${DEMO_TODAY.slice(0, 7)}-01`);
  const pos = (iso: string) => Math.max(0, Math.min(100, (differenceInCalendarDays(parseISO(iso), start) / 30) * 100));

  return (
    <>
      <PageHeader title="Tasks" subtitle="Data tasks come from the reporting calendar. Work tasks are everything else, such as drafting a narrative or collecting a board approval.">
        <Button disabled={readOnly} onClick={() => setCreating(true)}><Plus className="size-4" /> New work task</Button>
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

      <Sheet open={open !== null} onOpenChange={(o) => { if (!o) { setOpenId(null); setComment(""); } }}>
        <SheetContent className="w-full overflow-y-auto sm:max-w-xl">
          {open ? <WorkDetail w={open} comment={comment} setComment={setComment} segName={segName(open.segment)} /> : null}
        </SheetContent>
      </Sheet>

      <Dialog open={creating} onOpenChange={setCreating}>
        <DialogContent>
          <DialogHeader><DialogTitle>New work task</DialogTitle><DialogDescription>For work that is not a data figure, such as a narrative, an approval or a survey.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label htmlFor="wt-title">Title</Label><Input id="wt-title" className="mt-1" value={draft.title} onChange={(e) => setDraft({ ...draft, title: e.target.value })} /></div>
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
              <div><Label htmlFor="wt-due">Due date</Label><Input id="wt-due" type="date" className="mt-1" value={draft.due} onChange={(e) => setDraft({ ...draft, due: e.target.value })} /></div>
              <div><Label>Priority</Label>
                <Select value={draft.priority} onValueChange={(v) => setDraft({ ...draft, priority: v as Item["priority"] })}>
                  <SelectTrigger className="mt-1" aria-label="Priority"><SelectValue /></SelectTrigger>
                  <SelectContent><SelectItem value="high">High</SelectItem><SelectItem value="medium">Medium</SelectItem><SelectItem value="low">Low</SelectItem></SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreating(false)}>Cancel</Button>
            <Button
              disabled={draft.title.trim().length < 3 || !draft.due}
              onClick={() => {
                addWorkTask({
                  id: `W-${String(workTasks.length + 1).padStart(3, "0")}`, uid: "", title: draft.title.trim(), description: "", segment: draft.segment === "none" ? null : draft.segment,
                  owner: draft.owner, reviewer: ROLE_USER.esg_head, due: draft.due, priority: draft.priority, status: "todo", checklist: [], comments: [], attachments: [], delegatedTo: null,
                });
                setCreating(false);
                setDraft({ ...draft, title: "" });
                toast.success("Work task created");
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
