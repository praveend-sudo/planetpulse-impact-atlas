import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { Bar, Chip, PageHeader, Panel, Rag, Who } from "@/components/pp";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useData } from "@/lib/data";
import { PILLAR_NAME, initials, type Pillar } from "@/lib/reference";
import { pageHead } from "@/lib/head";
import { ragOfProgress } from "@/lib/rules";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/segments/")({
  head: () => pageHead("Segments and owners", "ESG segments, the KPIs in each, their owners and deputies, and the ownership matrix by department."),
  component: Segments,
});

function Segments() {
  const { DEPARTMENTS, USERS, user, ROLE_USER } = useData();
  const { segments, role, patchSegment, addSegment, signoffs, readOnly } = useApp();
  const canEdit = !readOnly && role === "esg_head";
  const [adding, setAdding] = useState(false);
  const [d, setD] = useState({ name: "", pillar: "E" as Pillar, dept: "Sustainability", owner: ROLE_USER.esg_head });
  const depts = DEPARTMENTS.filter((x) => segments.some((s) => s.dept === x || user(s.deputy).dept === x));
  return (
    <>
      <PageHeader title="Segments and owners" subtitle="Each ESG segment has a named owner and deputy from a department. The owner assigns tasks, tracks progress and signs off the segment.">
        <Button disabled={!canEdit} onClick={() => setAdding(true)}><Plus className="size-4" /> Add segment</Button>
      </PageHeader>
      {!canEdit ? <p className="mb-4 rounded-lg bg-muted p-3 text-sm">Only the ESG Head can define segments and appoint owners.</p> : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {segments.map((s) => (
          <Panel key={s.id} title={s.name} action={<Chip tone="neutral">{PILLAR_NAME[s.pillar]}</Chip>}>
            <p className="text-sm text-muted-foreground">{s.description}</p>
            <div className="mt-3 flex flex-wrap gap-1">{s.kpis.map((k) => <Chip key={k} tone="info">{k}</Chip>)}</div>
            <div className="mt-3"><Bar label="Complete" value={s.pct} tone={ragOfProgress(s.pct)} /></div>
            <div className="mt-3 flex items-center justify-between gap-2">
              <Rag tone={ragOfProgress(s.pct)} />
              {signoffs.includes(s.id) ? <Chip tone="good">Signed off</Chip> : s.late > 0 ? <Chip tone="rust">{s.late} late</Chip> : null}
            </div>
            <div className="mt-3 grid gap-2">
              <Label className="text-xs">Owner ({s.dept})</Label>
              <Select value={s.owner} disabled={!canEdit} onValueChange={(v) => { patchSegment(s.id, { owner: v }); toast.success(`${user(v).name} now owns ${s.name}`); }}>
                <SelectTrigger aria-label={`Owner of ${s.name}`}><SelectValue /></SelectTrigger>
                <SelectContent>{USERS.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">Deputy: {user(s.deputy).name}</p>
            </div>
            <Button asChild variant="outline" className="mt-3 w-full"><Link to="/modules/segments/$segmentId" params={{ segmentId: s.id }}>Open segment</Link></Button>
          </Panel>
        ))}
      </div>

      <Panel title="Ownership matrix" className="mt-5" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-border text-left">
                <th className="sticky left-0 bg-card px-4 py-2">Segment</th>
                {depts.map((x) => <th key={x} className="px-2 py-2 font-semibold">{x}</th>)}
              </tr>
            </thead>
            <tbody>
              {segments.map((s) => (
                <tr key={s.id} className="border-b border-border last:border-0">
                  <td className="sticky left-0 bg-card px-4 py-2 text-sm font-semibold">{s.name}</td>
                  {depts.map((x) => {
                    const people = [
                      ...(s.dept === x ? [{ id: s.owner, kind: "Owner" }] : []),
                      ...(user(s.deputy).dept === x ? [{ id: s.deputy, kind: "Deputy" }] : []),
                    ];
                    return (
                      <td key={x} className="px-2 py-2">
                        <span className="flex gap-1">
                          {people.map((p) => (
                            <span key={p.kind} title={`${p.kind}: ${user(p.id).name}`} className={`grid size-7 place-items-center rounded-full text-[10px] font-bold ${p.kind === "Owner" ? "bg-primary text-primary-foreground" : "bg-accent text-ink"}`}>
                              {initials(user(p.id).name)}
                            </span>
                          ))}
                        </span>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="px-4 py-2 text-xs text-muted-foreground">Dark circles are owners, light circles are deputies. Hover a circle to see the name.</p>
      </Panel>

      <Dialog open={adding} onOpenChange={setAdding}>
        <DialogContent>
          <DialogHeader><DialogTitle>Add a segment</DialogTitle><DialogDescription>Give it a name, a pillar and an owner. You can map KPIs to it on the segment page.</DialogDescription></DialogHeader>
          <div className="space-y-3">
            <div><Label htmlFor="seg-name">Name</Label><Input id="seg-name" className="mt-1" value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div><Label>Pillar</Label>
                <Select value={d.pillar} onValueChange={(v) => setD({ ...d, pillar: v as Pillar })}>
                  <SelectTrigger className="mt-1" aria-label="Pillar"><SelectValue /></SelectTrigger>
                  <SelectContent>{(["E", "S", "G"] as Pillar[]).map((p) => <SelectItem key={p} value={p}>{PILLAR_NAME[p]}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Department</Label>
                <Select value={d.dept} onValueChange={(v) => setD({ ...d, dept: v })}>
                  <SelectTrigger className="mt-1" aria-label="Department"><SelectValue /></SelectTrigger>
                  <SelectContent>{DEPARTMENTS.map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div><Label>Owner</Label>
                <Select value={d.owner} onValueChange={(v) => setD({ ...d, owner: v })}>
                  <SelectTrigger className="mt-1" aria-label="Owner"><SelectValue /></SelectTrigger>
                  <SelectContent>{USERS.map((u) => <SelectItem key={u.id} value={u.id}>{u.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAdding(false)}>Cancel</Button>
            <Button
              disabled={d.name.trim().length < 3}
              onClick={() => {
                addSegment({ id: `seg-${segments.length + 1}`, name: d.name.trim(), pillar: d.pillar, dept: d.dept, owner: d.owner, deputy: ROLE_USER.esg_head, kpis: [], pct: 0, late: 0, description: "New segment. Map KPIs to it to start collecting data." });
                setAdding(false);
                setD({ ...d, name: "" });
                toast.success("Segment added");
              }}
            >
              Add segment
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
