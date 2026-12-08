import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell, Boxes, FileText, Globe2, Landmark, LayoutDashboard, Leaf, Lock, LogOut, Menu, Search, Settings, Target, UserCircle, Users,
} from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { Chip } from "@/components/pp";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuLabel, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { useData } from "@/lib/data";
import { ALERT_LABEL, ROLE_LABEL, initials, type Role } from "@/lib/reference";
import { fmtDate } from "@/lib/format";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Overview", icon: LayoutDashboard, exact: true },
  { to: "/environmental", label: "Environmental", icon: Leaf, exact: false },
  { to: "/social", label: "Social", icon: Users, exact: false },
  { to: "/governance", label: "Governance", icon: Landmark, exact: false },
  { to: "/reports", label: "Reports", icon: FileText, exact: false },
  { to: "/modules", label: "Modules", icon: Boxes, exact: false },
  { to: "/targets", label: "Targets", icon: Target, exact: false },
  { to: "/sdg", label: "SDG", icon: Globe2, exact: false },
  { to: "/profile", label: "Profile", icon: UserCircle, exact: false },
] as const;

function SideNav({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <div className="flex h-full flex-col bg-linear-to-b from-sidebar-from to-sidebar-to px-3 py-5 text-sidebar-foreground">
      <Link to="/" className="mb-7 flex items-center gap-2 px-2" {...(onNavigate ? { onClick: onNavigate } : {})}>
        <span className="grid size-9 place-items-center rounded-lg bg-sidebar-foreground/15">
          <Leaf className="size-5" aria-hidden />
        </span>
        <span className="text-xl font-extrabold tracking-tight">planetpulse</span>
      </Link>
      <nav className="flex flex-1 flex-col gap-1" aria-label="Main">
        {NAV.map((n) => (
          <Link
            key={n.to}
            to={n.to}
            activeOptions={{ exact: n.exact }}
            {...(onNavigate ? { onClick: onNavigate } : {})}
            className="flex items-center gap-3 rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/90 outline-hidden transition-colors hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
            activeProps={{ className: "bg-sidebar-primary !text-sidebar-primary-foreground hover:bg-sidebar-primary" }}
          >
            <n.icon className="size-4 shrink-0" aria-hidden />
            {n.label}
          </Link>
        ))}
      </nav>
      <button
        type="button"
        onClick={() => toast("Sign-in is added in a later step", { description: "This prototype has no login yet." })}
        className="flex items-center gap-3 rounded-full px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-sidebar-foreground/90 outline-hidden hover:bg-sidebar-accent focus-visible:ring-2 focus-visible:ring-sidebar-ring"
      >
        <LogOut className="size-4" aria-hidden />
        Sign out
      </button>
    </div>
  );
}

function GlobalSearch() {
  const { KPIS, REPORTS, branchName, kpi } = useData();
  const { tasks } = useApp();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const term = q.trim().toLowerCase();
  const results = useMemo(() => {
    if (term.length < 2) return null;
    return {
      kpis: KPIS.filter((k) => `${k.code} ${k.name}`.toLowerCase().includes(term)).slice(0, 4),
      tasks: tasks
        .filter((t) => `${t.id} ${kpi(t.kpi).name} ${branchName(t.branch)}`.toLowerCase().includes(term))
        .slice(0, 4),
      reports: REPORTS.filter((r) => r.title.toLowerCase().includes(term)).slice(0, 3),
    };
  }, [term, tasks]);
  const close = () => {
    setOpen(false);
    setQ("");
  };
  const empty = results && results.kpis.length + results.tasks.length + results.reports.length === 0;
  const item = "block rounded-md px-3 py-2 text-sm hover:bg-accent focus-visible:bg-accent outline-hidden";
  return (
    <div className="relative min-w-0 flex-1 md:max-w-md">
      <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <input
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setOpen(true);
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={(e) => e.key === "Escape" && close()}
        placeholder="Search for ESG Data"
        aria-label="Search for ESG Data"
        className="h-10 w-full rounded-full border border-border bg-card pl-10 pr-4 text-sm outline-hidden placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
      />
      {open && results ? (
        <div className="absolute left-0 right-0 top-12 z-40 max-h-96 overflow-auto rounded-xl border border-border bg-popover p-2 shadow-lg">
          {empty ? <p className="px-3 py-4 text-sm text-muted-foreground">Nothing matches "{q}". Try a KPI name, a branch or a report.</p> : null}
          {results.kpis.length ? <p className="px-3 pt-1 text-[11px] font-bold uppercase text-muted-foreground">KPIs</p> : null}
          {results.kpis.map((k) => (
            <Link key={k.code} to="/modules/kpi-library" onClick={close} className={item}>
              <span className="font-semibold">{k.code}</span> {k.name}
            </Link>
          ))}
          {results.tasks.length ? <p className="px-3 pt-2 text-[11px] font-bold uppercase text-muted-foreground">Tasks</p> : null}
          {results.tasks.map((t) => (
            <Link key={t.id} to="/modules/data-collection/$taskId" params={{ taskId: t.id }} onClick={close} className={item}>
              <span className="font-semibold">{t.id}</span> {kpi(t.kpi).name}, {branchName(t.branch)}
            </Link>
          ))}
          {results.reports.length ? <p className="px-3 pt-2 text-[11px] font-bold uppercase text-muted-foreground">Reports</p> : null}
          {results.reports.map((r) => (
            <Link key={r.id} to="/reports" onClick={close} className={item}>
              {r.title}
            </Link>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function Notifications() {
  const { alerts, readAlert, readAllAlerts, readOnly } = useApp();
  const [open, setOpen] = useState(false);
  const unread = alerts.filter((a) => !a.read).length;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative rounded-full" aria-label={`Notifications, ${unread} unread`}>
          <Bell className="size-5" />
          {unread > 0 ? (
            <span className="absolute -right-0.5 -top-0.5 grid min-w-5 place-items-center rounded-full bg-destructive px-1 text-[10px] font-bold text-destructive-foreground">
              {unread}
            </span>
          ) : null}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 max-w-[calc(100vw-2rem)] p-0">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="text-sm font-bold">Notifications</p>
          <button type="button" disabled={readOnly} className="text-xs font-semibold text-primary hover:underline disabled:cursor-not-allowed disabled:opacity-50" onClick={readAllAlerts}>
            Mark all as read
          </button>
        </div>
        <ul className="max-h-80 overflow-auto">
          {alerts.slice(0, 6).map((a) => (
            <li key={a.id}>
              <button
                type="button"
                onClick={() => readAlert(a.id)}
                disabled={readOnly}
                className={cn("flex w-full gap-3 border-b border-border px-4 py-3 text-left text-sm hover:bg-muted disabled:cursor-not-allowed", !a.read && "bg-accent/40")}
              >
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", a.read ? "bg-border" : "bg-destructive")} />
                <span className="min-w-0">
                  <span className="block text-[11px] font-bold uppercase text-muted-foreground">{ALERT_LABEL[a.type]}</span>
                  <span className="block">{a.message}</span>
                  <span className="block text-xs text-muted-foreground">{fmtDate(a.at)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <Link to="/notifications" onClick={() => setOpen(false)} className="block px-4 py-3 text-center text-sm font-semibold text-primary hover:underline">
          Open notification centre
        </Link>
      </PopoverContent>
    </Popover>
  );
}

function RoleSwitcher() {
  const { role, setRole, me } = useApp();
  const navigate = useNavigate();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button type="button" className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 outline-hidden hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring" aria-label="Switch demo role">
          <span className="grid size-8 place-items-center rounded-full bg-primary text-xs font-bold text-primary-foreground">{initials(me.name)}</span>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-xs font-semibold">{me.name}</span>
            <span className="block text-[11px] text-muted-foreground">{ROLE_LABEL[role]}</span>
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel>
          Demo role <Chip tone="warn" className="ml-1">Demo only</Chip>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuRadioGroup
          value={role}
          onValueChange={(v) => {
            setRole(v as Role);
            toast.success(`Now viewing as ${ROLE_LABEL[v as Role]}`);
            void navigate({ to: "/" });
          }}
        >
          {(Object.keys(ROLE_LABEL) as Role[]).map((r) => (
            <DropdownMenuRadioItem key={r} value={r}>
              {ROLE_LABEL[r]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { BANK } = useData();
  const { readOnly } = useApp();
  const [menu, setMenu] = useState(false);
  return (
    <div className="min-h-screen bg-background">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-56 md:block">
        <SideNav />
      </aside>
      <div className="md:pl-56">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-2 border-b border-border bg-background/95 px-4 backdrop-blur-sm sm:gap-3 lg:px-8">
          <Sheet open={menu} onOpenChange={setMenu}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
                <Menu className="size-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-60 border-0 p-0">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SideNav onNavigate={() => setMenu(false)} />
            </SheetContent>
          </Sheet>
          <GlobalSearch />
          <div className="ml-auto flex shrink-0 items-center gap-1 sm:gap-2">
            <Notifications />
            <Button asChild variant="ghost" size="icon" className="rounded-full" aria-label="Settings">
              <Link to="/modules/setup">
                <Settings className="size-5" />
              </Link>
            </Button>
            <div className="hidden items-center gap-2 rounded-lg border border-dashed border-border bg-card px-3 py-1.5 lg:flex" title="Client bank logo">
              <span className="grid size-7 place-items-center rounded-md bg-ink text-[10px] font-extrabold text-background">{BANK.short}</span>
              <span className="max-w-40 truncate text-xs font-semibold">{BANK.name}</span>
            </div>
            <RoleSwitcher />
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 lg:px-8">
          {readOnly ? (
            <p className="mb-5 flex items-start gap-2 rounded-lg border border-border bg-muted px-3 py-2 text-sm text-muted-foreground">
              <Lock className="mt-0.5 size-4 shrink-0" />
              <span><span className="font-semibold text-foreground">View-only demo.</span> Changes are locked until sign-in and role permissions are added.</span>
            </p>
          ) : null}
          {children}
        </main>
      </div>
    </div>
  );
}
