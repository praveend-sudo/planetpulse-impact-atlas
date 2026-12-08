import { createClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

import { buildSnapshot, type Raw, type Snapshot } from "./snapshot";

/** Reads the organisation's data in one request, under the same access rules as the browser. */
export async function loadSnapshot(): Promise<Snapshot> {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"];
  const url = process.env["SUPABASE_URL"];
  if (!key || !url) throw new Error("The backend is not configured.");
  const supabase = createClient<Database>(url, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    // Opaque sb_ keys are not JWTs: send only apikey, not the default Authorization bearer.
    global: {
      fetch: (input, init) => {
        const h = new Headers(init?.headers);
        if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
        h.set("apikey", key);
        return fetch(input, { ...init, headers: h });
      },
    },
  });
  const { data, error } = await supabase.rpc("app_snapshot");
  if (error || !data) {
    console.error("app_snapshot failed", error);
    throw new Error("The data could not be loaded.");
  }
  const raw = data as unknown as Raw;
  const timezone = raw.organisations[0]?.timezone ?? "Asia/Colombo";
  const realToday = new Intl.DateTimeFormat("sv-SE", { timeZone: timezone, dateStyle: "short" }).format(new Date());
  return buildSnapshot(raw, realToday);
}
