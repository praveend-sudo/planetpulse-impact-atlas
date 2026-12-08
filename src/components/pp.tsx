import type { CSSProperties, ReactNode } from "react";
import { Inbox } from "lucide-react";

import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { useData } from "@/lib/data";
import { initials, type TaskStatus } from "@/lib/reference";
import { escalationLevel, isOpen, ratingTone, type Tone } from "@/lib/rules";
import { cn } from "@/lib/utils";

export const toneVar = (t: Tone) =>
  t === "red" ? "var(--rate-red)" : t === "amber" ? "var(--rate-amber)" : "var(--rate-green)";

export function PageHeader({ title, subtitle, children }: { title: string; subtitle?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-extrabold text-foreground">{title}</h1>
        {subtitle ? <p className="mt-1 max-w-3xl text-sm text-muted-foreground">{subtitle}</p> : null}
      </div>
      {children ? <div className="flex flex-wrap items-center gap-2">{children}</div> : null}
    </div>
  );
}

export function Panel({
  title, action, children, className, bodyClassName,
}: { title: string; action?: ReactNode; children: ReactNode; className?: string; bodyClassName?: string }) {
  return (
    <section className={cn("flex flex-col overflow-hidden rounded-xl border border-border bg-card", className)}>
      <header className="flex min-h-10 items-center justify-between gap-2 bg-strip px-4 py-2">
        <h2 className="truncate text-xs font-bold uppercase tracking-wider text-ink">{title}</h2>
        {action ? <div className="flex shrink-0 items-center gap-2">{action}</div> : null}
      </header>
      <div className={cn("flex-1 p-4", bodyClassName)}>{children}</div>
    </section>
  );
}

export type ChipTone = "neutral" | "info" | "warn" | "rust" | "good" | "bad" | "mint";
const CHIP: Record<ChipTone, string> = {
  neutral: "bg-muted text-foreground",
  info: "bg-info/15 text-info",
  warn: "bg-warn/30 text-ink",
  rust: "bg-rust/15 text-rust",
  good: "bg-rate-green/15 text-primary",
  bad: "bg-rate-red/15 text-rate-red",
  mint: "bg-mint/40 text-ink",
};
export function Chip({ tone = "neutral", children, className }: { tone?: ChipTone; children: ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", CHIP[tone], className)}>
      {children}
    </span>
  );
}

const STATUS: Record<TaskStatus, { label: string; tone: ChipTone }> = {
  received: { label: "Received", tone: "neutral" },
  in_progress: { label: "In progress", tone: "info" },
  extracted: { label: "Extracted", tone: "warn" },
  submitted: { label: "Submitted", tone: "info" },
  checked: { label: "Checked", tone: "mint" },
  approved: { label: "Approved", tone: "good" },
  rejected: { label: "Rejected", tone: "bad" },
  published: { label: "Locked", tone: "neutral" },
};
export const statusLabel = (s: TaskStatus) => STATUS[s].label;
export function StatusChip({ status }: { status: TaskStatus }) {
  return <Chip tone={STATUS[status].tone}>{STATUS[status].label}</Chip>;
}
export function OverdueChip({ due, status }: { due: string; status: TaskStatus }) {
  const { daysUntil } = useData();
  const late = -daysUntil(due);
  if (!isOpen(status) || late < 0) return null;
  return <Chip tone="rust">{late === 0 ? "Due today" : `${late} day${late === 1 ? "" : "s"} overdue`}</Chip>;
}
export function Rag({ tone, label }: { tone: Tone; label?: string }) {
  const text = label ?? (tone === "green" ? "On track" : tone === "amber" ? "At risk" : "Behind");
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold">
      <span className="size-2.5 rounded-full" style={{ background: toneVar(tone) }} />
      {text}
    </span>
  );
}

export function Tip({ tip, children }: { tip: string; children: ReactNode }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <span tabIndex={0} className="cursor-help underline decoration-dotted underline-offset-4">{children}</span>
      </TooltipTrigger>
      <TooltipContent className="max-w-xs">{tip}</TooltipContent>
    </Tooltip>
  );
}

export function Who({ id, sub }: { id: string; sub?: string }) {
  const { user } = useData();
  const p = user(id);
  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
        {initials(p.name)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-sm font-medium">{p.name}</span>
        {sub ? <span className="block truncate text-xs text-muted-foreground">{sub}</span> : null}
      </span>
    </span>
  );
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border px-6 py-10 text-center">
      <Inbox className="size-8 text-muted-foreground" aria-hidden />
      <p className="font-semibold">{title}</p>
      <p className="max-w-sm text-sm text-muted-foreground">{hint}</p>
    </div>
  );
}

export function Stat({ label, value, hint, tone }: { label: string; value: ReactNode; hint?: string; tone?: ChipTone }) {
  const bar: Record<ChipTone, string> = {
    neutral: "bg-border", info: "bg-info", warn: "bg-warn", rust: "bg-rust", good: "bg-rate-green", bad: "bg-rate-red", mint: "bg-mint",
  };
  return (
    <div className="relative overflow-hidden rounded-xl border border-border bg-card p-4 pl-5">
      <span className={cn("absolute inset-y-0 left-0 w-1.5", bar[tone ?? "neutral"])} />
      <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Bar({ label, value, tone, tip, suffix = "%" }: { label: string; value: number; tone?: Tone; tip?: string; suffix?: string }) {
  const t = tone ?? ratingTone(value);
  const style: CSSProperties = { width: `${Math.max(0, Math.min(100, value))}%`, background: toneVar(t) };
  return (
    <div>
      <div className="mb-1 flex items-center justify-between gap-2 text-xs">
        <span className="truncate font-medium">{tip ? <Tip tip={tip}>{label}</Tip> : label}</span>
        <span className="shrink-0 font-semibold tabular-nums">{value}{suffix}</span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
        <div className="h-full rounded-full" style={style} />
      </div>
    </div>
  );
}

export function Ring({
  value, size = 96, stroke = 10, tone, label, sub,
}: { value: number; size?: number; stroke?: number; tone?: Tone; label?: string; sub?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const t = tone ?? ratingTone(value);
  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} role="img" aria-label={`${label ?? "Value"} ${value}%`}>
          <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
          <circle
            cx={size / 2} cy={size / 2} r={r} fill="none" stroke={toneVar(t)} strokeWidth={stroke} strokeLinecap="round"
            strokeDasharray={`${(value / 100) * c} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <span className="absolute inset-0 grid place-items-center text-lg font-extrabold tabular-nums">{value}%</span>
      </div>
      {label ? <span className="text-center text-xs font-semibold">{label}</span> : null}
      {sub ? <span className="text-center text-[11px] text-muted-foreground">{sub}</span> : null}
    </div>
  );
}

export function Gauge({ value }: { value: number }) {
  const pt = (p: number, r: number) => {
    const a = Math.PI * (1 - p / 100);
    return [100 + r * Math.cos(a), 100 - r * Math.sin(a)] as const;
  };
  const arc = (from: number, to: number) => {
    const [x1, y1] = pt(from, 80);
    const [x2, y2] = pt(to, 80);
    return `M ${x1.toFixed(2)} ${y1.toFixed(2)} A 80 80 0 0 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
  };
  const [nx, ny] = pt(value, 62);
  return (
    <div className="relative mx-auto w-full max-w-[260px]">
      <svg viewBox="0 0 200 112" className="w-full" role="img" aria-label={`Overall ESG rate ${value}%`}>
        <path d={arc(0, 39.5)} fill="none" stroke="var(--rate-red)" strokeWidth="18" />
        <path d={arc(40.5, 59.5)} fill="none" stroke="var(--rate-amber)" strokeWidth="18" />
        <path d={arc(60.5, 100)} fill="none" stroke="var(--rate-green)" strokeWidth="18" />
        <line x1="100" y1="100" x2={nx.toFixed(2)} y2={ny.toFixed(2)} stroke="var(--ink)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="100" cy="100" r="7" fill="var(--ink)" />
      </svg>
      <div className="-mt-1 flex justify-between px-1 text-[10px] font-semibold text-muted-foreground">
        <span>0</span>
        <span>100</span>
      </div>
    </div>
  );
}

export function EscalationLadder({ due, status }: { due: string; status: TaskStatus }) {
  const { ESCALATION, daysUntil } = useData();
  const level = isOpen(status) ? escalationLevel(-daysUntil(due)) : -1;
  return (
    <ol className="grid gap-2 sm:grid-cols-3">
      {ESCALATION.map((e) => {
        const reached = level >= e.level;
        return (
          <li key={e.level} className={cn("rounded-lg border p-3 text-xs", reached ? "border-rust bg-rust/10" : "border-border bg-muted/40")}>
            <p className="font-bold">+{e.days} days</p>
            <p className="font-semibold">{e.who}</p>
            <p className="text-muted-foreground">{e.how}</p>
            <p className={cn("mt-1 font-semibold", reached ? "text-rust" : "text-muted-foreground")}>{reached ? "Reached" : "Not reached"}</p>
          </li>
        );
      })}
    </ol>
  );
}
