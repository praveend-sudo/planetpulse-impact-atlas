// URL search state: every field is an optional string; pages apply their own default.
export function optionalStrings<K extends string>(keys: readonly K[]) {
  return (s: Record<string, unknown>): Partial<Record<K, string>> => {
    const out: Partial<Record<K, string>> = {};
    for (const k of keys) {
      const v = s[k];
      if (typeof v === "string") out[k] = v;
    }
    return out;
  };
}
export const pillarSearch = optionalStrings(["view", "region", "dept"] as const);
export const taskSearch = optionalStrings(["view", "task"] as const);
export const alertSearch = optionalStrings(["alert"] as const);
export const viewSearch = optionalStrings(["view"] as const);
