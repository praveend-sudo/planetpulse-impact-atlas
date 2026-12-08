import { createFileRoute } from "@tanstack/react-router";

import { PillarPage } from "@/components/pillar-page";
import { pageHead } from "@/lib/head";
import { pillarSearch } from "@/lib/search";

export const Route = createFileRoute("/governance")({
  validateSearch: pillarSearch,
  head: () => pageHead("Governance", "Governance rating, KPI progress and quarter-on-quarter charts with the data behind each one."),
  component: Page,
});

function Page() {
  const raw = Route.useSearch();
  const search = { view: raw.view ?? "quarter", region: raw.region ?? "all", dept: raw.dept ?? "all" };
  const navigate = Route.useNavigate();
  return (
    <PillarPage
      pillar="G"
      search={search}
      onSearch={(patch) => void navigate({ to: ".", search: (prev) => ({ ...prev, ...patch }) })}
    />
  );
}
