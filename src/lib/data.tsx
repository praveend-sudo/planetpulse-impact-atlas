// Live data for every screen. Read it with useData(); figures never live in page code.
import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import { createContext, useContext, useMemo, type ReactNode } from "react";

import { getSnapshot } from "./data.functions";
import { countdown, daysUntil } from "./format";
import type { Kpi, Segment, User } from "./reference";
import type { Snapshot } from "./snapshot";

export const snapshotQuery = queryOptions({ queryKey: ["snapshot"], queryFn: () => getSnapshot(), staleTime: 30_000 });

export type Data = Snapshot & {
  kpi: (code: string) => Kpi;
  user: (id: string | null) => User;
  branchName: (code: string | null) => string;
  segment: (id: string | null) => Segment | undefined;
  segmentOfKpi: (code: string) => Segment | undefined;
  /** Days from the app's "today" to a date. */
  daysUntil: (iso: string) => number;
  countdown: (iso: string) => string;
};

const NO_KPI: Kpi = {
  code: "", name: "Unknown KPI", pillar: "E", unit: "", frequency: "quarterly", refs: [], frameworks: [], where: "", why: null, example: null,
  ownerRole: "", min: 0, max: Number.MAX_SAFE_INTEGER, latest: 0, prev: 0, threshold: 25, calc: "Input", higherIsBetter: null,
};
const NO_USER: User = { id: "", name: "Unassigned", title: "", dept: "", branch: null, email: "" };

export function withHelpers(s: Snapshot): Data {
  const kpis = new Map(s.KPIS.map((k) => [k.code, k]));
  const users = new Map(s.USERS.map((u) => [u.id, u]));
  const branches = new Map(s.BRANCHES.map((b) => [b.code, b.name]));
  return {
    ...s,
    kpi: (code) => kpis.get(code) ?? s.KPIS[0] ?? NO_KPI,
    user: (id) => (id ? users.get(id) : undefined) ?? NO_USER,
    branchName: (code) => (code ? branches.get(code) : undefined) ?? "Bank-wide",
    segment: (id) => s.SEGMENTS.find((x) => x.id === id),
    segmentOfKpi: (code) => s.SEGMENTS.find((x) => x.kpis.includes(code)),
    daysUntil: (iso) => daysUntil(iso, s.DEMO_TODAY),
    countdown: (iso) => countdown(iso, s.DEMO_TODAY),
  };
}

const DataContext = createContext<Data | null>(null);

export function DataProvider({ children }: { children: ReactNode }) {
  const { data } = useSuspenseQuery(snapshotQuery);
  const value = useMemo(() => withHelpers(data), [data]);
  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): Data {
  const d = useContext(DataContext);
  if (!d) throw new Error("useData must be used inside DataProvider");
  return d;
}
