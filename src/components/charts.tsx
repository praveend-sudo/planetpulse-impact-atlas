import { ClientOnly } from "@tanstack/react-router";
import type { ReactElement } from "react";
import {
  Bar, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend, Area,
} from "recharts";

import { Skeleton } from "@/components/ui/skeleton";
import { num } from "@/lib/format";

export function ChartFrame({ height = 220, children }: { height?: number; children: ReactElement }) {
  return (
    <ClientOnly fallback={<Skeleton className="w-full" style={{ height }} />}>
      <div style={{ height }} className="w-full text-xs">
        <ResponsiveContainer width="100%" height="100%">
          {children}
        </ResponsiveContainer>
      </div>
    </ClientOnly>
  );
}

export type SeriesDef = { key: string; name: string; color: string; kind?: "line" | "bar" | "area"; stack?: string; dashed?: boolean };
type Row = Record<string, string | number | undefined>;

const compact = (v: number) => (Math.abs(v) >= 1000000 ? `${num(v / 1000000, 2)}m` : Math.abs(v) >= 10000 ? `${num(v / 1000)}k` : num(v, 1));

export function SeriesChart({
  data, series, xKey = "q", height = 220, legend = false, domain,
}: { data: Row[]; series: SeriesDef[]; xKey?: string; height?: number; legend?: boolean; domain?: [number, number] }) {
  return (
    <ChartFrame height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -8 }}>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey={xKey} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)" }} />
        <YAxis tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)" }} tickFormatter={(v) => compact(Number(v))} width={52} {...(domain ? { domain } : {})} />
        <Tooltip
          formatter={(v) => num(Number(v), 1)}
          contentStyle={{ borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)", color: "var(--ink)" }}
        />
        {legend ? <Legend iconType="circle" /> : null}
        {series.map((s) =>
          s.kind === "bar" ? (
            <Bar isAnimationActive={false} key={s.key} dataKey={s.key} name={s.name} fill={s.color} radius={[4, 4, 0, 0]} maxBarSize={36} {...(s.stack ? { stackId: s.stack } : {})} />
          ) : s.kind === "area" ? (
            <Area isAnimationActive={false} key={s.key} dataKey={s.key} name={s.name} stroke={s.color} fill={s.color} fillOpacity={0.18} strokeWidth={2} type="monotone" />
          ) : (
            <Line isAnimationActive={false} key={s.key} dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5} type="monotone" dot={{ r: 3 }} {...(s.dashed ? { strokeDasharray: "5 4" } : {})} connectNulls={false} />
          ),
        )}
      </ComposedChart>
    </ChartFrame>
  );
}

export function GradientTrend({ data, height = 220 }: { data: { q: string; value: number }[]; height?: number }) {
  return (
    <ChartFrame height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 12, bottom: 0, left: -16 }}>
        <defs>
          <linearGradient id="pp-trend" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" style={{ stopColor: "var(--rate-red)" }} />
            <stop offset="55%" style={{ stopColor: "var(--rate-amber)" }} />
            <stop offset="100%" style={{ stopColor: "var(--rate-green)" }} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" vertical={false} />
        <XAxis dataKey="q" tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)" }} />
        <YAxis domain={[0, 60]} tickLine={false} axisLine={false} tick={{ fill: "var(--muted-foreground)" }} tickFormatter={(v) => `${v}%`} width={48} />
        <Tooltip formatter={(v) => `${v}%`} contentStyle={{ borderRadius: 8, border: "1px solid var(--border)", background: "var(--card)", color: "var(--ink)" }} />
        <Line isAnimationActive={false} dataKey="value" name="Overall ESG score" stroke="url(#pp-trend)" strokeWidth={4} type="monotone" dot={{ r: 4, fill: "var(--card)", stroke: "var(--ink)", strokeWidth: 1.5 }} />
      </ComposedChart>
    </ChartFrame>
  );
}
