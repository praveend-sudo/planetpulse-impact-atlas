import { addDays, format, parseISO } from "date-fns";
import { BellRing } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Chip } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { fmtDate } from "@/lib/format";
import type { TaskRef } from "@/lib/reference";
import { canRemindOn, isLimited, reminderDue } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const shiftDay = (iso: string, days: number) => format(addDays(parseISO(iso), days), "yyyy-MM-dd");

/** The reminders set for one task, with a short form to add another. */
export function ReminderBox({ task, owner, due }: { task: TaskRef; owner: string; due: string }) {
  const { USERS, user, DEMO_TODAY } = useData();
  const { reminders, addReminder, cancelReminder, readOnly, role, me } = useApp();
  const selfOnly = isLimited(role);
  const dayBefore = shiftDay(due, -1);
  const [on, setOn] = useState(dayBefore >= DEMO_TODAY ? dayBefore : DEMO_TODAY);
  const [picked, setTo] = useState(owner);
  const to = selfOnly ? me.id : picked;
  const [note, setNote] = useState("");
  const mine = reminders.filter((r) => r.task.kind === task.kind && r.task.id === task.id);
  const valid = canRemindOn(on, DEMO_TODAY) && to !== "";
  const key = `${task.kind}-${task.id}`;
  return (
    <div className="space-y-3 text-sm">
      {mine.length === 0 ? (
        <p className="text-muted-foreground">No reminders set for this task.</p>
      ) : (
        <ul className="space-y-2">
          {mine.map((r) => (
            <li key={r.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded-lg bg-muted p-2.5">
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-2 font-semibold">
                  <BellRing className="size-4 shrink-0 text-primary" />
                  {fmtDate(r.on)} · {user(r.to).name}
                  <Chip tone={r.status === "cancelled" ? "neutral" : reminderDue(r, DEMO_TODAY) ? "good" : "info"}>
                    {r.status === "cancelled" ? "Cancelled" : reminderDue(r, DEMO_TODAY) ? "Sent" : "Scheduled"}
                  </Chip>
                </p>
                {r.note ? <p className="mt-0.5 text-xs text-muted-foreground">{r.note}</p> : null}
              </div>
              {r.status === "scheduled" && !reminderDue(r, DEMO_TODAY) ? (
                <Button size="sm" variant="ghost" disabled={readOnly} onClick={() => { cancelReminder(r.id); toast("Reminder cancelled"); }}>Cancel</Button>
              ) : null}
            </li>
          ))}
        </ul>
      )}
      <div className="grid gap-2 sm:grid-cols-2">
        <div>
          <Label htmlFor={`rem-on-${key}`}>Remind on</Label>
          <Input id={`rem-on-${key}`} type="date" className="mt-1" min={DEMO_TODAY} value={on} disabled={readOnly} onChange={(e) => setOn(e.target.value)} />
        </div>
        <div>
          <Label>Who to remind</Label>
          <Select value={to} onValueChange={setTo} disabled={readOnly || selfOnly}>
            <SelectTrigger className="mt-1" aria-label="Who to remind"><SelectValue placeholder="Choose a person" /></SelectTrigger>
            <SelectContent>{(selfOnly ? [me] : USERS).map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="sm:col-span-2">
          <Label htmlFor={`rem-note-${key}`}>Note (optional)</Label>
          <Input id={`rem-note-${key}`} className="mt-1" value={note} maxLength={200} disabled={readOnly} onChange={(e) => setNote(e.target.value)} placeholder="For example: figures needed before the board pack" />
        </div>
      </div>
      {on && !canRemindOn(on, DEMO_TODAY) ? <p className="text-xs text-rust">Choose today ({fmtDate(DEMO_TODAY)}) or a later date.</p> : null}
      <Button
        size="sm" disabled={readOnly || !valid}
        onClick={() => {
          addReminder(task, { on, to, note });
          setNote("");
          toast.success(on === DEMO_TODAY ? `${user(to).name} has been reminded` : `Reminder set for ${fmtDate(on)}`, {
            description: "It appears under the bell on that day. Email reminders arrive in a later step.",
          });
        }}
      >
        <BellRing className="size-4" /> Set reminder
      </Button>
    </div>
  );
}
