import { createFileRoute } from "@tanstack/react-router";

import { Chip, PageHeader, Panel, Tip } from "@/components/pp";
import { Switch } from "@/components/ui/switch";
import { useData } from "@/lib/data";
import { num } from "@/lib/format";
import { pageHead } from "@/lib/head";
import { useApp } from "@/lib/store";

export const Route = createFileRoute("/modules/materiality")({
  head: () => pageHead("Materiality", "Stakeholder survey results and a matrix of impact against financial effect, used to choose the bank's material topics."),
  component: Materiality,
});

function Materiality() {
  const { SURVEY_GROUPS, TOPICS } = useData();
  const { material, toggleMaterial, role, readOnly } = useApp();
  const canEdit = !readOnly && role === "esg_head";
  const x = (v: number) => ((v - 2) / 3) * 100;
  return (
    <>
      <PageHeader title="Materiality" subtitle="Material topics are the ones that matter most to stakeholders and to the bank's finances. They decide which KPIs are collected." />
      <div className="grid gap-5 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <Panel title="Materiality matrix">
          <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-2">
            <div className="flex items-center"><span className="-rotate-180 text-xs font-semibold [writing-mode:vertical-rl]">Impact on society and environment</span></div>
            <div>
              <div className="relative h-96 rounded-lg border border-border bg-linear-to-tr from-muted to-accent/60">
                <div className="absolute inset-y-0 left-1/2 border-l border-dashed border-border" />
                <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-border" />
                {TOPICS.map((t, i) => {
                  const on = material.includes(t.id);
                  return (
                    <div key={t.id} className="absolute -translate-x-1/2 translate-y-1/2" style={{ left: `${x(t.financial)}%`, bottom: `${x(t.impact)}%` }} title={`${t.name}: impact ${t.impact}, financial ${t.financial}`}>
                      <span className={`grid size-9 place-items-center rounded-full border-2 text-xs font-bold ${on ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card text-muted-foreground"}`}>{i + 1}</span>
                    </div>
                  );
                })}
              </div>
              <div className="mt-1 flex justify-between text-[10px] text-muted-foreground"><span>2.0</span><span className="text-xs font-semibold text-foreground">Financial impact on the bank</span><span>5.0</span></div>
            </div>
          </div>
        </Panel>
        <div className="space-y-5">
          <Panel title="Topics">
            <ul className="space-y-2 text-sm">
              {TOPICS.map((t, i) => (
                <li key={t.id} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3">
                  <span className="grid size-7 place-items-center rounded-full bg-muted text-xs font-bold">{i + 1}</span>
                  <span className="min-w-0"><span className="block truncate font-medium">{t.name}</span><span className="block text-xs text-muted-foreground">Impact {t.impact} · Financial {t.financial}</span></span>
                  <span className="flex items-center gap-2"><Chip tone={material.includes(t.id) ? "good" : "neutral"}>{material.includes(t.id) ? "Material" : "Not material"}</Chip><Switch aria-label={`${t.name} is material`} disabled={!canEdit} checked={material.includes(t.id)} onCheckedChange={() => toggleMaterial(t.id)} /></span>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-muted-foreground">{canEdit ? "Switch a topic on to include its KPIs in data collection." : "Only the ESG Head can change material topics."}</p>
          </Panel>
          <Panel title="Stakeholder survey">
            <p className="mb-2 text-sm text-muted-foreground">Each group scored every topic from 1 to 5 on <Tip tip="How much the bank affects people and the environment on this topic">impact</Tip> and <Tip tip="How much this topic could affect the bank's finances">financial effect</Tip>.</p>
            <ul className="space-y-1 text-sm">{SURVEY_GROUPS.map((g) => <li key={g.group} className="flex justify-between"><span>{g.group}</span><span className="font-semibold tabular-nums">{num(g.responses)} responses</span></li>)}</ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
