<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules
- Sample data lives only in `src/lib/fixtures.ts`; pages never hard-code figures. Why: the database step swaps this one module for live queries.
- Session changes (role, task status, tags, alerts, audit entries) go through `useApp()` in `src/lib/store.tsx`. Why: every screen must show the same state and every change must land in the audit trail.
- Business rules (validation checks, tCO2e, AI confidence, escalation, report completeness) are pure functions in `src/lib/rules.ts` with tests in `src/test/rules.test.ts`. Why: all capture routes must share the same checks.
- The demo "today" is `DEMO_TODAY` in fixtures, never `new Date()`. Why: sample deadlines stay coherent and server and browser render the same.
- Colours come from tokens in `src/styles.css`; charts use `var(--token)`. Why: the design system is fixed by the client.
- Shared page furniture (Panel, PageHeader, StatusChip, Gauge, Ring, charts) lives in `src/components/pp.tsx` and `src/components/charts.tsx`.
- The user's build script is `docs/planetpulse-build-script.md`; later steps follow it in order.
