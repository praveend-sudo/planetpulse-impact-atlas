import { differenceInCalendarDays, format, parseISO } from "date-fns";

import { DEMO_TODAY } from "./fixtures";

export const fmtDate = (iso: string) => format(parseISO(iso.slice(0, 10)), "dd MMM yyyy");
export const fmtDay = (iso: string) => format(parseISO(iso.slice(0, 10)), "dd MMM");
export const num = (n: number, digits = 0) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: digits });
export const lkrMn = (n: number) => `LKR ${num(n, 1)} mn`;
export const daysUntil = (iso: string) => differenceInCalendarDays(parseISO(iso.slice(0, 10)), parseISO(DEMO_TODAY));
export const countdown = (iso: string) => {
  const d = daysUntil(iso);
  if (d === 0) return "Today";
  if (d > 0) return `in ${d} day${d === 1 ? "" : "s"}`;
  return `${-d} day${d === -1 ? "" : "s"} ago`;
};
export function download(name: string, content: string, mime: string) {
  const url = URL.createObjectURL(new Blob([content], { type: mime }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
