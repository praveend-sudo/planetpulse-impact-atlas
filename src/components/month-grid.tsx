import { addDays, endOfMonth, format, parseISO, startOfMonth, startOfWeek } from "date-fns";
import { useState } from "react";

import { useData } from "@/lib/data";
import { EVENT_META, type CalEvent } from "@/lib/reference";
import { cn } from "@/lib/utils";

export function MonthGrid({
  month, events, compact = false, onMove, onSelect,
}: {
  month: string;
  events: CalEvent[];
  compact?: boolean;
  onMove?: (id: string, date: string) => void;
  onSelect?: (e: CalEvent) => void;
}) {
  const { DEMO_TODAY } = useData();
  const [over, setOver] = useState<string | null>(null);
  const first = startOfMonth(parseISO(month));
  const start = startOfWeek(first, { weekStartsOn: 1 });
  const last = endOfMonth(first);
  const days: Date[] = [];
  for (let d = start; d <= last || days.length % 7 !== 0; d = addDays(d, 1)) days.push(d);
  return (
    <div>
      <div className="grid grid-cols-7 text-center text-[10px] font-bold uppercase text-muted-foreground">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => (
          <div key={d} className="py-1">{compact ? d.charAt(0) : d}</div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border bg-border">
        {days.map((d) => {
          const iso = format(d, "yyyy-MM-dd");
          const todays = events.filter((e) => e.date === iso);
          const inMonth = d.getMonth() === first.getMonth();
          return (
            <div
              key={iso}
              onDragOver={onMove ? (e) => { e.preventDefault(); setOver(iso); } : undefined}
              onDragLeave={onMove ? () => setOver(null) : undefined}
              onDrop={onMove ? (e) => { e.preventDefault(); setOver(null); const id = e.dataTransfer.getData("text/plain"); if (id) onMove(id, iso); } : undefined}
              className={cn(
                "bg-card p-1", compact ? "min-h-9" : "min-h-24", !inMonth && "bg-muted/60 text-muted-foreground",
                over === iso && "bg-accent",
              )}
            >
              <span className={cn("inline-grid size-5 place-items-center rounded-full text-[11px] font-semibold", iso === DEMO_TODAY && "bg-ink text-background")}>
                {d.getDate()}
              </span>
              {compact ? (
                <span className="mt-0.5 flex flex-wrap justify-center gap-0.5">
                  {todays.map((e) => (
                    <span key={e.id} className="size-1.5 rounded-full" style={{ background: EVENT_META[e.type].color }} title={e.title} />
                  ))}
                </span>
              ) : (
                <div className="mt-1 space-y-1">
                  {todays.map((e) => (
                    <button
                      key={e.id}
                      type="button"
                      draggable={Boolean(onMove)}
                      onDragStart={(ev) => ev.dataTransfer.setData("text/plain", e.id)}
                      onClick={() => onSelect?.(e)}
                      className={cn("flex w-full items-center gap-1 rounded-md border border-border bg-background px-1.5 py-1 text-left text-[11px] font-medium leading-tight hover:bg-muted", onMove && "cursor-grab")}
                    >
                      <span className="size-2 shrink-0 rounded-full" style={{ background: EVENT_META[e.type].color }} />
                      <span className="truncate">{e.title}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export function EventLegend() {
  return (
    <ul className="flex flex-wrap gap-x-3 gap-y-1 text-[11px]">
      {Object.entries(EVENT_META).map(([k, m]) => (
        <li key={k} className="flex items-center gap-1.5">
          <span className="size-2 rounded-full" style={{ background: m.color }} />
          {m.label}
        </li>
      ))}
    </ul>
  );
}
