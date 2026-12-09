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
- Screens read data only through `useData()` (`src/lib/data.tsx`); pages never hard-code figures. Why: one database call (`app_snapshot()`, mapped in `src/lib/snapshot.ts`) feeds every screen the same numbers.
- Fixed labels, types and reference text live in `src/lib/reference.ts`; anything with a figure in it comes from the database.
- Changes go through `useApp()` in `src/lib/store.tsx`, which saves with `src/lib/persist.ts` and then reloads the snapshot. Why: every screen shows the same state and nothing is saved from page code.
- Audit entries for data_tasks, data_values, loan_tags and reports are written by database triggers; only other actions call `writeAudit`. Why: avoids duplicate entries and the log is append-only.
- Roles live in `public.user_roles`, never on `profiles`. Why: roles on the profile allow privilege escalation.
- Policies named "Step 2 demo: ..." give open access before sign-in exists and must be replaced when sign-in is added. Why: they let anyone with the link read and change demo data.
- Business rules (validation checks, tCO2e, AI confidence, escalation, report completeness) are pure functions in `src/lib/rules.ts` with tests in `src/test/rules.test.ts`. Why: all capture routes must share the same checks.
- "Today" is `DEMO_TODAY` from `useData()` (organisations.demo_today, else the real date in the organisation's time zone), never `new Date()`; database views and the audit trigger use the same date. Why: sample deadlines stay coherent and server and browser render the same.
- Soft delete only: tables carry a `status` column and the app has no delete rights, except unmapping a KPI from a segment.
- Colours come from tokens in `src/styles.css`; charts use `var(--token)`. Why: the design system is fixed by the client.
- Shared page furniture (Panel, PageHeader, StatusChip, Gauge, Ring, charts) lives in `src/components/pp.tsx` and `src/components/charts.tsx`.
- The user's build script is `docs/planetpulse-build-script.md`; later steps follow it in order.
- Reminders live in `task_reminders` and are never turned into alert rows: a reminder whose date has arrived is merged into `alerts` by the store (`reminderDue` in rules.ts). Why: no scheduled job is needed and the read state stays on the reminder.
- Opening a notification or a work task is URL state (`/notifications?alert=<id>`, `/modules/tasks?task=<ref>`). Why: the bell, the notification centre and links from other pages all open the same details.
- What a role may see is narrowed in one place: `useApp()` returns already-scoped `tasks`, `workTasks`, `reminders` and `alerts` (rules `inEntryScope`, `inBranchScope`, `isLimited`, `canOpenPage` in rules.ts; branch approval is `canDecideForBranch`, then head office via `awaitsHeadOffice`), and `AppShell` blocks pages the role cannot open. Why: pages stay unaware of scoping and cannot leak another department's items.
- Documents are read by `readDocumentFn` (`src/lib/ocr.functions.ts`, `ocr.server.ts`) through `@lovable.dev/ai-gateway`; its result only fills the review fields, and submitting still goes through `patchTask` with `validateValue`. Why: an AI-read value is never saved or approved without a person and the shared checks.
- Entry paths use `canEnterTask` and `canEditEntered`; `DataRecords` shares pending and approved lists, and head office decisions use `canDecideAtHeadOffice`. Why: pending edits preserve scope and restart review without changing approved figures or allowing self-approval.
- `SideNav` exposes Data entry directly for entry-enabled roles and Approvals for approval-enabled roles; branch heads link to their existing branch home. Why: workflows are accessible without opening Modules, and branch scope stays unchanged.
