import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { Chip, PageHeader, Panel } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useData } from "@/lib/data";
import { ROLE_LABEL, initials } from "@/lib/reference";
import { pageHead } from "@/lib/head";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/profile")({
  head: () => pageHead("Profile", "Your details and how you want to be notified: in the app, by email or as a daily digest."),
  component: Profile,
});
const PREFS = [
  { key: "app", label: "In-app notifications", hint: "Show alerts on the bell at the top of every page." },
  { key: "email", label: "Email", hint: "Send each alert to your work email as it happens." },
  { key: "digest", label: "Daily digest", hint: "One email each morning at 08:00 Sri Lanka time with everything due." },
] as const;

function Profile() {
  const { BANK } = useData();
  const { me, role } = useApp();
  const [prefs, setPrefs] = useState({ app: true, email: true, digest: false });
  return (
    <>
      <PageHeader title="Profile" subtitle="Your details come from the bank's user list. You choose how you are notified." />
      <div className="grid gap-5 lg:grid-cols-2">
        <Panel title="User details">
          <div className="flex items-center gap-4">
            <span className="grid size-16 place-items-center rounded-full bg-primary text-xl font-extrabold text-primary-foreground">{initials(me.name)}</span>
            <div><p className="text-lg font-bold">{me.name}</p><p className="text-sm text-muted-foreground">{me.title}</p><Chip tone="info" className="mt-1">{ROLE_LABEL[role]}</Chip></div>
          </div>
          <dl className="mt-5 grid gap-3 text-sm sm:grid-cols-2">
            <div><dt className="text-xs font-bold uppercase text-muted-foreground">Email</dt><dd className="break-all">{me.email}</dd></div>
            <div><dt className="text-xs font-bold uppercase text-muted-foreground">Department</dt><dd>{me.dept}</dd></div>
            <div><dt className="text-xs font-bold uppercase text-muted-foreground">Organisation</dt><dd>{BANK.name}</dd></div>
            <div><dt className="text-xs font-bold uppercase text-muted-foreground">Time zone</dt><dd>{BANK.timezone}</dd></div>
          </dl>
        </Panel>
        <Panel title="Notification preferences">
          <ul className="divide-y divide-border">
            {PREFS.map((p) => (
              <li key={p.key} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 py-3">
                <label htmlFor={p.key}><span className="block text-sm font-semibold">{p.label}</span><span className="block text-xs text-muted-foreground">{p.hint}</span></label>
                <Switch id={p.key} checked={prefs[p.key]} onCheckedChange={(c) => setPrefs({ ...prefs, [p.key]: c })} />
              </li>
            ))}
          </ul>
          <Button className="mt-3" onClick={() => toast.success("Preferences saved")}>Save preferences</Button>
        </Panel>
      </div>
    </>
  );
}
