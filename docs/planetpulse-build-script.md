# PlanetPulse: Lovable build script

The build script for a working prototype of **PlanetPulse**, IronOne's ESG reporting platform for Sri Lankan banks, in [Lovable](https://lovable.dev). It covers phase 1 as pitched in the deck.

## How to use this script

1. **Create a new Lovable project.** Paste **Part A** into *Project settings → Knowledge*. Lovable reads it as standing context on every prompt.
2. **Paste Prompt 1** (Part B) into the chat. It builds the full front end with realistic sample data and no login.
3. **Check the preview and bookmark the version.** Then run **Prompts 2 to 10** one at a time, in order, and check each one in the preview before you move on. Use Plan mode for Prompts 2, 5 and 6.
4. **Add the backend.** Prompts 2 onward enable Lovable Cloud (Supabase: Postgres, Auth, Storage, Edge Functions) and Lovable AI.
5. **Seed the data.** Part C holds the sample data. Prompt 2 seeds it into the database.

> All company, branch, borrower and people names in this script are fictitious demo data. Emission factors are indicative. Replace them with the latest official Sri Lankan factors before any real use.

---

## Part A: Project knowledge (paste into Lovable Knowledge)

```
PRODUCT
PlanetPulse by IronOne is an enterprise ESG reporting and sustainable-finance platform for licensed banks in Sri Lanka. It is one governed system of record for every ESG number a bank reports. Phase 1 scope: guided setup, data capture (API and manual), AI data extraction from documents, rule-based checks, maker-checker approvals, alerts and escalation, carbon accounting (Scope 1, 2, basic Scope 3), green-taxonomy loan tagging, E&S loan screening, dashboards and auto-filled regulatory reports.

REGULATORY CONTEXT (the product must speak this language)
- CBSL Banking Act Direction No. 05 of 2022 on Sustainable Finance Activities: board-approved policy, ESG risk in risk management, a quarterly sustainable-finance return (Annex I) due to CBSL Bank Supervision within 30 days of quarter end, and annual-report disclosure.
- Sri Lanka Green Finance Taxonomy (CBSL, 2022): the classification used to tag green loans.
- SLFRS S1 and S2 (CA Sri Lanka, aligned to IFRS S1/S2): sustainability and climate disclosures, phased from 2025. Every listed bank is in scope from 2026.
- CSE Listing Rules on corporate governance: board-approved ESG policies, from October 2024.
- CBSL Sustainable Finance Roadmap 2.0 (2025 to 2029).
- Personal Data Protection Act No. 9 of 2022: core duties from 1 January 2027.
- Voluntary frameworks: GRI, SASB, TCFD, UN SDGs.

USERS AND ROLES
- System Admin: configures organisation, users, connectors, frameworks.
- ESG Head (Sustainability Manager): owns the ESG reporting calendar, defines ESG segments and appoints segment owners, manages the KPI library and targets, gives final sign-off of reports.
- Segment Owner: a manager from a department (e.g. Premises, HR, Credit, Compliance, CSR, Finance) accountable for one ESG segment (e.g. Energy and emissions, People and diversity, Green finance). Assigns tasks to their team, tracks segment progress, approves segment submissions before the ESG Head.
- Data Owner (branch or department user): completes assigned data tasks by form, Excel upload or bill photo. Must need no ESG knowledge.
- Checker (regional manager or department head): reviews and approves or rejects submitted values.
- Credit Officer: tags loans to the Green Finance Taxonomy and runs E&S screening.
- Board Viewer (director, CEO): read-only executive dashboard.
- Auditor: read-only access to data, evidence and audit trail.

CORE PRINCIPLES
- Simple and guided: every field explains what is needed, why, which standard asks for it, and where to find it, with a worked example.
- Every number is traceable to its source (file or API sync), who entered it, who approved it and when.
- Same checks for every capture route: API, form, Excel or AI extraction.
- Plan, assign and track: the ESG reporting calendar drives every task; ESG segments have named owners from departments; the dashboard always shows overall reporting progress, progress by segment and ESG performance.
- AI is used in phase 1 only for data extraction from documents. A person always confirms AI output below the confidence threshold.

DESIGN SYSTEM
- Font: Montserrat (headings 600 to 800, body 400 to 500).
- Colours: sidebar gradient from #0B6B4F to #00472F; ink #0F2A2E; paper #F6F4EE; accent green #157A5C; mint #7FD8A6; amber #E8A33D (warnings); rust #B5651D (overdue); blue #2E6F8E (status); card white #FFFFFF with border #DCD6C6; rating colours red #D64532, amber #F5B841, green #2E9E4F.
- Layout: left sidebar with the PlanetPulse leaf logo and wordmark (white), menu items in uppercase: OVERVIEW, ENVIRONMENTAL, SOCIAL, GOVERNANCE, REPORTS, MODULES, TARGETS, SDG, PROFILE, then SIGN OUT at the bottom. Top bar with "Search for ESG Data" pill input, notification bell with red dot, settings cog, and the client bank logo slot on the right.
- Cards with soft grey-green header strips (#CFE0DB) and uppercase card titles. Gauges, donut rings and trend lines in the rating colours.
- Tone: calm, enterprise, plain English. No jargon without a tooltip.
- Stack: React, TypeScript, Vite, Tailwind, shadcn/ui, Recharts, TanStack Query, React Hook Form with Zod, date-fns. Exports with SheetJS (xlsx) and docx. Backend on Lovable Cloud (Supabase).

COMMON MISTAKES TO AVOID
- Do not invent regulations or numbers. Use the seeded KPI library and frameworks.
- Do not let an AI-extracted value reach "Approved" without a checker.
- Do not hard-delete data: use status changes and keep the audit trail.
- Use LKR for money and metric units. Dates as DD MMM YYYY. Sri Lanka time (Asia/Colombo).
```

---

## Part B: Build prompts (run in order)

### Prompt 1: Front end with sample data

```
Build the front end of PlanetPulse, an enterprise ESG reporting platform for Sri Lankan banks, following the Project Knowledge exactly. Use realistic sample data held in local TypeScript fixtures (no backend yet, no login yet). The demo bank is "Lanka Commercial Bank PLC (demo)".

APP SHELL
- Left sidebar (gradient #0B6B4F to #00472F) with leaf logo + "planetpulse" wordmark, menu: Overview, Environmental, Social, Governance, Reports, Modules, Targets, SDG, Profile; Sign out at the bottom. Active item is a white pill with dark text.
- Top bar: "Search for ESG Data" global search (searches KPIs, tasks, reports), notification bell with unread count, settings cog, client logo slot, user avatar with role switcher (demo only: switch between ESG Head, Data Owner, Checker, Credit Officer, Board Viewer, Auditor so every view can be reviewed).

1. OVERVIEW (home dashboard)
- "Overall ESG Rate" card: semicircle gauge (red, amber, green bands) with needle, big percentage (48%), mini E/S/G bars, and three donut rings: Environmental 35%, Social 49%, Governance 60%.
- "Overall ESG Trend Line" card: line chart of the overall score for the last 6 quarters (22 Q3 to 23 Q4: 21, 25, 30, 30, 40, 48) with a colour gradient from red to green and a one-sentence plain-English summary.
- Three rating cards (Environmental, Social, Governance), each with donut, trend arrow and 6 KPI progress bars (see Part C KPI list).
- Row of status tiles: "CBSL return Q4: due in N days", "Data completion by branch: 82%", "Open alerts: 5", "Values awaiting approval: 14".
- "Reporting command centre" row (visible to ESG Head, Segment Owners and Board Viewers):
  - ESG reporting calendar widget: month view with colour-coded milestones (data cut-off, submissions due, checker review, segment sign-off, board ESG committee, CBSL filing, annual report publication), a list of the next 5 milestones with countdown, and a link to the full calendar.
  - Overall reporting progress: ring chart of % of data points approved for the current period, with tiles for tasks done, open and late, and a burn-up line of approvals vs plan to the deadline.
  - Progress by segment: one row per ESG segment with owner name and department, % complete, late tasks, and a RAG status.
  - Performance summary: overall ESG score with change vs last period, targets on track (x of y), and top 3 KPIs moving the wrong way.
- For Data Owner role, Overview shows "My tasks" first: a simple list of what to do next with due dates and a big "Start" button.

2. ENVIRONMENTAL, SOCIAL, GOVERNANCE (pillar dashboards)
- Each page: pillar rating donut with KPI bars, then a 3x2 grid of chart cards with quarter-on-quarter series from Part C.
  - Environmental: electricity (kWh) by quarter, fuel (litres), Scope 1 and Scope 2 tCO2e, water (m3), paper (kg), green loans outstanding (LKR mn).
  - Social: social rating trend, average salary (LKR '000), training hours per employee, joiners vs leavers (stacked bars), workplace incidents, community investment (LKR mn), male and female representation (%).
  - Governance: governance rating trend, women in management (%), ethics training sessions, internal audit findings, board meetings, transparency reports.
- Every chart card has a "View data" drawer showing the underlying values, source (API or manual), status, entered by, approved by, evidence file link.
- Filters: period (quarter, year), branch or region, department.

3. DATA WORKSPACE (under Modules > Data collection)
- Reporting calendar: list of reporting periods with deadlines.
- Task board with columns by status: Received, Extracted, Checked, Approved, Published (plus Rejected and Overdue flags). Each task = one data request (KPI x branch or department x period), assigned owner, checker, due date.
- Task detail page (the "data point help" pattern): KPI name, unit, input field, and a guidance panel with: Why (which standard and report it feeds, e.g. "feeds Scope 2 emissions for SLFRS S2 and GRI 302-1"), Where to find it (e.g. "the monthly CEB bill, 'Units consumed'"), Worked example, Quicker option ("photograph the bill and AI fills the field"). Capture options as tabs: Manual entry, Upload Excel (template download + preview grid), Upload bill or document (photo or PDF), API (read-only view showing last sync value).
- Validation messages inline (missing, out of range vs last period +/- threshold, wrong period, unit mismatch).

4. APPROVALS (Checker inbox)
- Queue of submitted values with side-by-side: value, previous period, variance %, evidence preview, AI confidence (if extracted). Actions: Approve, Reject with reason (sends back to owner), Request evidence. Bulk approve for values that passed all rules.

4b. ESG REPORTING CALENDAR (Modules > Calendar)
- Full calendar with month, quarter and list views. Event types: data cut-off, submission deadline, checker review, segment sign-off, board ESG committee, regulatory filing (CBSL quarterly return, SLFRS S1/S2 annual report, CSE annual report), publication, and custom events.
- Recurring templates: "Quarterly CBSL cycle" (cut-off day 10, submissions day 15, review day 22, segment sign-off day 25, filing within 30 days of quarter end) and "Annual SLFRS cycle". The ESG Head applies a template to a period and adjusts dates by drag and drop.
- Each event links to the tasks and the report it drives; clicking an event opens them. Export to iCal and sync reminders to email.

4c. TASK MANAGEMENT (Modules > Tasks)
- Two task types: data tasks (one KPI x branch or department x period, created from the calendar) and work tasks (non-data items such as "Draft TCFD governance narrative", "Collect board ESG policy approval", "Prepare materiality survey").
- Views: My tasks, Team tasks (for segment owners), Kanban by status, list with filters (segment, department, owner, due date, status, priority), and a Gantt-style timeline against calendar milestones.
- Task fields: title, type, segment, KPI (if data task), owner, checker, due date, priority, status, comments thread with @mentions, attachments, checklist, history.
- Bulk actions: reassign, change due date, send reminder. Delegation: an owner can delegate to a colleague with the segment owner's approval.

4d. SEGMENTS AND OWNERS (Modules > Setup > Segments)
- ESG Head defines ESG segments (default set: Energy and emissions; Resource use and waste; Green finance; Financial inclusion; People and diversity; Health and safety; Community; Governance and ethics; Data privacy and security) and maps KPIs to each segment.
- Assign a segment owner and deputy from any department, plus contributors per branch or department. Ownership matrix view: segments x departments with owner avatars.
- Segment page: segment progress, KPIs, tasks, late items, performance vs targets, and a "Sign off segment" action for the owner once all its values are approved.

5. AI EXTRACTION REVIEW
- Upload area for a bill, invoice or PDF report. Show the document preview on the left and the extracted fields table on the right: Field, Value, Confidence, Status (Clear >= threshold, Review < threshold). Example: Units consumed 4,820 kWh 98% clear; Billing period Sep 2026 99% clear; Meter reading [unclear] 71% review. User confirms or corrects each field, then submits to checker. Show the bank-set confidence threshold (default 90%).

6. ALERTS AND NOTIFICATIONS
- Notification centre (bell dropdown and full page) with types: Deadline in 7 days, Task overdue, Value outside limits, Report due, New regulatory update, API sync failed.
- Escalation ladder visual per task: +0 days data owner (in-app and email), +2 days team lead (reminder and copy), +5 days ESG head (escalation, shown on board dashboard).
- Live status chips everywhere: Received, In progress, Submitted, Checked, Approved, Locked.

7. CARBON AND GREEN FINANCE (under Modules)
- Carbon accounting: activity data x emission factor = tCO2e, by Scope 1 (diesel generators, fleet petrol and diesel, refrigerants), Scope 2 (purchased electricity), basic Scope 3 (business travel, paper, waste, employee commuting estimate). Emission factor library table with source and year (see Part C). Totals by branch, region and quarter.
- Green loan tagging: loan list (from core banking sample) with columns: loan ID, borrower, sector, purpose, amount (LKR), outstanding, taxonomy category, eligibility status (Eligible, Not eligible, Needs evidence), tagged by. Tag dialog with taxonomy categories and required evidence checklist.
- E&S risk screening: for new loans, exclusion list check (yes or no), E&S risk category (A high, B medium, C low) with questionnaire, and a result summary for the credit file.
- Borrower ESG questionnaires: send, track responses, view basic borrower ESG data.

8. MATERIALITY AND TARGETS
- Materiality assessment: stakeholder survey results and a 2D matrix (impact on society and environment vs financial impact on the bank) with topics as bubbles; select material topics which drive the KPI set.
- Targets: target per KPI (baseline year, target year, target value), progress bar, on track or off track flag, linked SDG.
- SDG page: grid of the 17 SDGs, highlighting those mapped to the bank's KPIs, with contributing KPIs listed.

9. REPORTS
- Four key outputs as cards, each with status (Draft, In review, Final), period selector, completeness %, and Generate and Export buttons:
  a) CBSL sustainable-finance quarterly return (Direction 05/2022, Annex I): green-taxonomy lending by sector, number and value of loans granted and outstanding. Export to Excel in the return layout.
  b) SLFRS S1 and S2 disclosure pack: governance, strategy, risk management, metrics and targets incl. GHG Scope 1, 2, 3. Export to Word.
  c) GRI content index and annual report ESG section: indicator, disclosure, page or value, status. Export to Excel and Word.
  d) Board ESG dashboard: one-page summary of score, trends, data completion by branch, open alerts, target progress. Export to PDF.
- Each report shows which KPIs feed it and blocks "Final" until all feeding values are Approved.

10. FRAMEWORK MAPPING and SETUP (Modules > Setup)
- Guided setup wizard (5 steps): organisation profile, readiness check (short questionnaire scoring the bank against SLFRS S1/S2 and CBSL rules with a gap list), choose frameworks (CBSL, SLFRS S1/S2, GRI, SASB, TCFD, SDGs), confirm material topics, assign owners and checkers.
- KPI library table: KPI code, name, pillar, unit, frequency, calculation, frameworks mapped (chips), owner role, validation rule.

11. CONNECTORS (Modules > Integrations)
- Connector cards: Core banking and loans, HR and payroll, ERP and procurement, Energy and facilities. Each shows status (Connected, Error, Not configured), method (REST API or scheduled file), schedule, last sync time, records received, and a "View sync log" table. Field mapping screen: source field -> KPI library field with transformation and unit.

12. AUDIT TRAIL and PROFILE
- Audit trail page: immutable timeline filterable by KPI, user, date and action (created, extracted, edited, submitted, approved, rejected, exported, synced).
- Profile: user details, notification preferences (in-app, email, daily digest).

Make it responsive (desktop first, works on tablet for board viewers). Use skeleton loaders, empty states with helpful guidance, and toasts. All text in plain English.
```

### Prompt 2: Database, storage and seed data (Plan mode)

```
Enable Lovable Cloud. Create the Postgres schema below with foreign keys, created_at and updated_at, and soft-delete (status) rather than hard delete. Replace all front-end fixtures with live queries, then seed the database with the sample data from Part C of the brief (I will paste it next).

Tables:
organisations(id, name, legal_name, reporting_currency default 'LKR', fiscal_year_start, logo_url)
regions(id, org_id, name)
branches(id, org_id, region_id, code, name, city)
departments(id, org_id, name)
profiles(id = auth user id, org_id, full_name, email, job_title, role enum[admin, esg_head, segment_owner, data_owner, checker, credit_officer, board_viewer, auditor], branch_id null, department_id null)
frameworks(id, code, name, version)  -- CBSL_05_2022, SLFRS_S1, SLFRS_S2, GRI, SASB, TCFD, SDG
kpis(id, org_id, code, name, pillar enum[E,S,G], unit, frequency enum[monthly,quarterly,annual], calc_type enum[input,calculated], formula null, guidance_why, guidance_where, guidance_example, min_value, max_value, variance_threshold_pct default 25, scope enum[null,scope1,scope2,scope3])
kpi_framework_map(kpi_id, framework_id, reference)  -- e.g. GRI 302-1, SLFRS S2 para 29
reporting_periods(id, org_id, label, start_date, end_date, due_date, status)
segments(id, org_id, name, pillar enum[E,S,G], description, owner_id, deputy_id null, department_id)
segment_kpis(segment_id, kpi_id)
segment_contributors(segment_id, profile_id, branch_id null, department_id null)
calendar_templates(id, org_id, name, recurrence enum[quarterly,annual], milestones jsonb)  -- [{type, offset_days_from_period_end, label}]
calendar_events(id, org_id, period_id null, title, type enum[data_cutoff,submission_deadline,checker_review,segment_signoff,board_committee,regulatory_filing,publication,custom], start_date, end_date null, report_id null, segment_id null, created_by)
data_tasks(id, org_id, kpi_id, period_id, segment_id, calendar_event_id null, branch_id null, department_id null, owner_id, checker_id, due_date, status enum[received,in_progress,extracted,submitted,checked,approved,rejected,published], escalation_level int default 0)
work_tasks(id, org_id, title, description, segment_id null, calendar_event_id null, owner_id, reviewer_id null, due_date, priority enum[low,medium,high], status enum[todo,in_progress,in_review,done,blocked], checklist jsonb)
task_comments(id, task_kind enum[data,work], task_id, author_id, body, created_at)
segment_signoffs(id, segment_id, period_id, signed_by, signed_at, note)
data_values(id, task_id, value numeric, unit, source enum[manual,excel,ai_extraction,api], ai_confidence numeric null, evidence_file_id null, entered_by, entered_at, approved_by null, approved_at null, rejection_reason null, version int)
evidence_files(id, org_id, storage_path, file_name, mime_type, uploaded_by, uploaded_at)
extraction_jobs(id, evidence_file_id, status, raw_json, created_by, created_at)
extraction_fields(id, job_id, field_name, value_text, value_numeric, confidence, accepted bool, corrected_value)
emission_factors(id, activity, unit, factor_kgco2e_per_unit, scope, source, year)
activity_data(id, org_id, branch_id, period_id, activity, quantity, unit, data_value_id)
loans(id, org_id, loan_ref, borrower_name, sector, purpose, amount_lkr, outstanding_lkr, disbursed_on, branch_id)
taxonomy_categories(id, code, name, description, evidence_required)
loan_tags(id, loan_id, category_id null, status enum[eligible,not_eligible,needs_evidence], tagged_by, tagged_at, notes)
es_screenings(id, loan_id, exclusion_hit bool, risk_category enum[A,B,C], answers jsonb, screened_by, screened_at)
borrower_questionnaires(id, loan_id, sent_at, responded_at, responses jsonb, status)
materiality_topics(id, org_id, name, impact_score, financial_score, is_material bool)
targets(id, org_id, kpi_id, baseline_year, baseline_value, target_year, target_value, sdg_numbers int[])
alerts(id, org_id, type enum[deadline,overdue,outlier,report_due,regulatory_update,sync_failed], task_id null, recipient_id, message, created_at, read_at null, channel)
escalation_rules(id, org_id, level int, days_after_due int, recipient_role, channel)
connectors(id, org_id, name, system_type, method enum[rest_api,scheduled_file], schedule_cron, status, last_sync_at, api_key_hash)
connector_mappings(id, connector_id, source_field, kpi_id, transform, unit)
sync_logs(id, connector_id, started_at, finished_at, records_received, records_accepted, records_rejected, status, error)
reports(id, org_id, type enum[cbsl_return,slfrs_pack,gri_index,board_dashboard], period_id, status enum[draft,in_review,final], generated_file_id null, completeness_pct)
audit_log(id, org_id, actor_id, entity, entity_id, action, before jsonb, after jsonb, at)  -- append only

Create a Storage bucket "evidence" (private). Add database triggers that write to audit_log on insert and update of data_values, loan_tags, reports and data_tasks. Create SQL views: v_esg_scores (pillar and overall score per period), v_data_completion (by branch and period), v_emissions (tCO2e by scope, branch, period), v_reporting_progress (overall and per segment: tasks total, approved, open, late, % complete per period), v_upcoming_milestones (next calendar events with days remaining).
```

### Prompt 3: Authentication, roles and security

```
Add email sign-in with Lovable Cloud Auth. On first sign-in create a profile linked to the demo organisation. Remove the demo role switcher for real users but keep it for a "demo mode" toggle visible only to admins.
Enforce Row Level Security on every table by org_id. Role rules:
- data_owner: read and write only their own data_tasks and data_values while status is received, in_progress or rejected.
- checker: read tasks where checker_id = self; can set status checked, approved or rejected; cannot edit the value.
- segment_owner: read all tasks, values and work tasks in their segments; assign and reassign tasks within the segment; approve as checker for their segment; sign off the segment for a period.
- esg_head and admin: full access within the org; only esg_head can mark a report final.
- credit_officer: loans, loan_tags, es_screenings, borrower_questionnaires.
- board_viewer: read-only dashboards and final reports.
- auditor: read-only everything including audit_log and evidence.
audit_log is insert-only for everyone (no update or delete policy). Add a maker-checker rule: the user who entered a value can never approve it. Then run the security scan and fix all findings.
```

### Prompt 4: Workflow engine, alerts and escalation

```
Implement the reporting workflow:
- When an ESG Head opens a reporting period, apply the chosen calendar template to create calendar_events, then auto-generate data_tasks for every active KPI x branch or department, linked to the KPI's segment, assigned to the segment's contributors (owner fallback), with due dates from the 'submission_deadline' milestone. Moving a milestone in the calendar updates linked task due dates after confirmation.
- Segment sign-off: when every value in a segment is approved, notify the segment owner to sign off; the ESG Head sees sign-off status per segment before finalising reports.
- Status flow: received -> in_progress -> (extracted if AI used) -> submitted -> checked by rules -> approved by checker -> published when the report is final. Rejected returns to the owner with the reason.
- Rule checks on submit (same for every source): required, min/max, variance vs previous period above variance_threshold_pct, unit match, period match. Failures show inline and create an "outlier" alert for the owner.
- Scheduled edge function (daily 08:00 Asia/Colombo): create deadline alerts 7 days before due, overdue alerts on the due date, then escalate using escalation_rules (+0 owner, +2 days team lead, +5 days ESG head) and raise escalation_level. Escalated items appear on the board dashboard.
- Calendar reminders: notify owners 7 days and 1 day before each milestone they are linked to; weekly progress digest to segment owners and the ESG Head with % complete and late items.
- Notification centre with unread counts, mark as read, and a daily email digest option (use a placeholder email sender function, configurable later).
```

### Prompt 5: AI data extraction with Lovable AI (Plan mode)

```
Add AI document extraction using Lovable AI from an Edge Function "extract-document".
- Input: an evidence file (image or PDF) uploaded to the "evidence" bucket and the target KPI.
- The function sends the file to the model with a strict JSON schema: { document_type, issuer, account_or_meter_no, billing_period_start, billing_period_end, fields: [{ name, value, unit, confidence 0-1, source_text }] }. Supported document types: CEB or LECO electricity bill, water bill (NWSDB), fuel invoice, travel invoice, courier or paper purchase invoice, and generic PDF report.
- Save to extraction_jobs and extraction_fields. Map fields to the KPI (e.g. "units consumed" -> electricity kWh).
- In the review screen, fields with confidence >= the org threshold (default 0.90, configurable by admin) are marked Clear; others are marked Review and must be confirmed or corrected by a person. The submitted data_value stores source = ai_extraction, ai_confidence and the evidence file id.
- Never auto-approve. Log every extraction and correction to audit_log.
Add error handling for unreadable files and a manual fallback.
```

### Prompt 6: API connectivity and Excel import (Plan mode)

```
Implement the two capture routes besides forms:
1) API connectivity
- Edge Function "ingest" exposing a REST endpoint POST /ingest/{connector_id} secured by a per-connector API key (store only a hash; show the key once on creation). Payload: { period, records: [{ source_field, branch_code, value, unit, as_of }] }.
- Apply connector_mappings to convert each record into a data_value with source = api on the matching data_task, then run the same rule checks as manual entry. Records that pass go to the checker; failures create a "sync_failed" or "outlier" alert to the data owner.
- Write a sync_logs row per call (received, accepted, rejected, errors). Connector cards show status and last sync. Provide an OpenAPI description and a "Send test payload" button with sample JSON for Core banking (loans), HR (headcount, gender, training hours), ERP (fuel, paper, travel spend) and Facilities (meter readings).
- Also support "scheduled file" connectors: upload a CSV in the connector screen to simulate an SFTP drop, processed through the same mapping.
2) Excel import
- Downloadable Excel template per reporting period and owner, pre-filled with the tasks; upload parses with SheetJS, shows a preview grid with validation errors highlighted, and creates data_values with source = excel.
```

### Prompt 7: Carbon, green finance and E&S screening logic

```
- Carbon: when an activity data value is approved, compute tCO2e = quantity x emission factor / 1000 and store it; update v_emissions. Show Scope 1, 2 and basic Scope 3 totals on the Environmental dashboard and the carbon module, by branch, region and quarter, with factor source and year visible on hover.
- Green taxonomy tagging: credit officers tag loans to taxonomy_categories with an evidence checklist; eligible loans feed the CBSL return. Show counts and values of loans granted in the quarter and outstanding at quarter end by category.
- E&S screening: exclusion list check plus a 10-question risk questionnaire that sets category A, B or C; produce a one-page screening note (PDF) for the credit file.
- Borrower questionnaires: generate a shareable link form (no login) for borrowers to submit basic ESG data; responses attach to the loan.
```

### Prompt 8: Reports and exports

```
Build report generation in Edge Functions with exports:
- CBSL quarterly return (Excel via SheetJS): sheet per Annex I table: green-taxonomy lending by sector and category, number of loans and value granted in the quarter, number and value outstanding at quarter end, with bank name, period and preparer and approver.
- SLFRS S1 and S2 pack (Word via docx): sections Governance, Strategy, Risk management, Metrics and targets; auto-fill metrics (Scope 1, 2, 3 tCO2e, energy, green loans %, targets) and leave narrative placeholders flagged for the ESG team.
- GRI content index (Excel and Word): GRI disclosure, title, value or location, status, linked KPI.
- Board ESG dashboard (PDF): overall and pillar scores, 6-quarter trend, data completion by branch, open escalations, target progress.
Each report shows completeness % from approved values; "Final" is blocked until all feeding values are approved, and only the ESG Head can finalise. Store generated files in Storage and log exports to audit_log.
```

### Prompt 9: Board view, materiality, targets and SDG

```
- Board Viewer experience: a clean read-only executive page (also good on iPad) with the overall ESG gauge, E/S/G rings, trend, escalations and target progress, plus an embeddable widget route /embed/esg-score (token protected) that shows the "Overall ESG Rate" card so it can sit inside a board portal such as BoardPAC.
- Materiality: stakeholder survey builder (topics x score 1-5), aggregated matrix chart, and selection of material topics that switches KPIs on or off in the library.
- Targets and SDG: target CRUD with progress from approved values, on track or off track logic (linear path from baseline to target), SDG grid with linked KPIs.
```

### Prompt 10: Polish and quality pass

```
Do a polish pass without adding features or changing colours: consistent spacing and typography (Montserrat), accessible contrast (WCAG AA), keyboard navigation, focus states, empty states with guidance, loading skeletons, number formatting (LKR with thousands separators, units), Sri Lanka date and time, and helpful tooltips that explain every ESG term in one line. Add a guided first-run tour for Data Owners (3 steps: your tasks, how to enter or photograph a bill, how to submit). Run the security scan again and fix any findings.
```

---

## Part C: Sample data (paste after Prompt 2 when asked to seed)

```
ORGANISATION
Lanka Commercial Bank PLC (demo); currency LKR; fiscal year starts 1 January; timezone Asia/Colombo.

REGIONS AND BRANCHES (code, name, region)
WP01 Colombo Fort - Western; WP02 Nugegoda - Western; WP03 Negombo - Western; WP04 Gampaha - Western;
CP01 Kandy - Central; CP02 Nuwara Eliya - Central; SP01 Galle - Southern; SP02 Matara - Southern;
NW01 Kurunegala - North Western; NC01 Anuradhapura - North Central; NP01 Jaffna - Northern; EP01 Batticaloa - Eastern;
SG01 Ratnapura - Sabaragamuwa; UV01 Badulla - Uva. Plus Head Office (HO01, Western).

DEPARTMENTS
Sustainability; Finance; Human Resources; Procurement; Premises and Facilities; Credit; Risk; Compliance; IT.

DEMO USERS (fictitious)
Nadeesha Perera - ESG Head; Ruwan Jayasinghe - Admin; Dilani Fernando - Checker (Western region);
Kasun Wijeratne - Data Owner (Kandy branch); Shalini Rajapaksha - Segment Owner, People and diversity (HR); Tharindu Silva - Credit Officer and Segment Owner, Green finance (Credit);
Malith Karunaratne - Segment Owner, Energy and emissions (Premises and Facilities); Iresha De Silva - Segment Owner, Governance and ethics (Compliance); Sajith Bandara - Segment Owner, Community (CSR);
Anura Gunasekara - Board Viewer (Director); Priyanka Mendis - Auditor.

FRAMEWORKS
CBSL Direction 05/2022 (Annex I quarterly return); SLFRS S1; SLFRS S2; GRI Standards 2021; SASB Commercial Banks; TCFD; UN SDGs.

KPI LIBRARY (code | name | pillar | unit | frequency | mapping)
E01 | Electricity consumed | E | kWh | monthly | GRI 302-1, SLFRS S2 (Scope 2)
E02 | Diesel for generators | E | litres | monthly | GRI 305-1, SLFRS S2 (Scope 1)
E03 | Fleet fuel (petrol and diesel) | E | litres | monthly | GRI 305-1 (Scope 1)
E04 | Water consumed | E | m3 | monthly | GRI 303-5
E05 | Paper used | E | kg | quarterly | GRI 301-1 (Scope 3 basic)
E06 | Business air travel | E | passenger-km | quarterly | GRI 305-3 (Scope 3 basic)
E07 | Waste recycled | E | kg | quarterly | GRI 306-4
E08 | Green loans outstanding | E | LKR mn | quarterly | CBSL Annex I, SASB FN-CB-410a
E09 | Green loans granted in quarter | E | LKR mn | quarterly | CBSL Annex I
E10 | Trees planted | E | count | quarterly | voluntary
S01 | Total employees | S | count | quarterly | GRI 2-7
S02 | Female employees | S | % | quarterly | GRI 405-1
S03 | Training hours per employee | S | hours | quarterly | GRI 404-1
S04 | New joiners | S | count | quarterly | GRI 401-1
S05 | Leavers | S | count | quarterly | GRI 401-1
S06 | Workplace incidents | S | count | quarterly | GRI 403-9
S07 | Community investment | S | LKR mn | quarterly | GRI 201-1
S08 | Average salary | S | LKR '000 | quarterly | GRI 405-2
S09 | Financial inclusion: new SME and microfinance accounts | S | count | quarterly | SASB FN-CB-240a
G01 | Board meetings held | G | count | quarterly | GRI 2-9, CSE Listing Rules
G02 | Women on the board | G | % | annual | GRI 405-1
G03 | Women in management | G | % | quarterly | GRI 405-1
G04 | Ethics and anti-corruption training sessions | G | count | quarterly | GRI 205-2
G05 | Internal audit findings | G | count | quarterly | voluntary
G06 | Confirmed incidents of corruption | G | count | annual | GRI 205-3
G07 | Data protection incidents | G | count | quarterly | GRI 418-1, PDPA
G08 | Transparency reports published | G | count | quarterly | voluntary
G09 | Loans screened for E&S risk | G | % | quarterly | CBSL Direction 05/2022

GUIDANCE EXAMPLE (for E01)
Why: feeds Scope 2 emissions for SLFRS S2 and GRI 302-1. Where to find it: the monthly CEB or LECO bill, "Units consumed". Example: Kandy branch, September 2026, 4,820 kWh. Quicker: photograph the bill and AI fills the field.

EMISSION FACTORS (indicative, replace with latest official values)
Grid electricity, Sri Lanka | kWh | 0.50 kgCO2e | Scope 2 | placeholder: use latest Sri Lanka Sustainable Energy Authority or CEB factor
Diesel | litre | 2.68 kgCO2e | Scope 1 | indicative (IPCC/DEFRA-based)
Petrol | litre | 2.31 kgCO2e | Scope 1 | indicative (IPCC/DEFRA-based)
Paper | kg | 0.92 kgCO2e | Scope 3 | indicative
Short-haul air travel | passenger-km | 0.15 kgCO2e | Scope 3 | indicative
Long-haul air travel | passenger-km | 0.19 kgCO2e | Scope 3 | indicative

DASHBOARD TIME SERIES (quarters 22 Q3, 22 Q4, 23 Q1, 23 Q2, 23 Q3, 23 Q4)
Overall ESG score %: 21, 25, 30, 30, 40, 48
Environmental %: 20, 22, 26, 28, 31, 35
Social rating %: 46, 46, 48, 49, 49, 49
Governance rating %: 60, 64, 57, 59, 63, 60
Average salary LKR '000: 109, 110, 112, 112, 113, 115
Training hours per employee: 10, 12, 11, 13, 14, 15
Joiners: 6, 8, 3, 5, 9, 8 ; Leavers: 4, 5, 2, 1, 2, 2
Workplace incidents: 3, 2, 3, 1, 2, 1
Community investment LKR mn: 5.0, 5.5, 5.3, 5.4, 5.6, 5.7
Male %: 80, 80, 82, 82, 82, 82 ; Female %: 20, 20, 18, 18, 18, 18
Women in management %: 18, 20, 21, 23, 24, 26
Ethics training sessions: 4, 6, 6, 7, 8, 7
Internal audit findings: 5, 7, 4, 3, 6, 4
Board meetings: 9, 11, 10, 12, 12, 13
Electricity kWh (all branches): 1,210,000; 1,190,000; 1,175,000; 1,160,000; 1,120,000; 1,090,000
Green loans outstanding LKR mn: 8,400; 9,100; 9,800; 10,600; 11,900; 13,200

TAXONOMY CATEGORIES (align names with the official Sri Lanka Green Finance Taxonomy before real use)
Renewable energy; Energy efficiency; Green buildings; Clean transportation; Sustainable agriculture and forestry; Water and wastewater management; Pollution prevention and control; Climate change adaptation.

SAMPLE LOANS (ref | borrower | sector | purpose | amount LKR mn | outstanding LKR mn | suggested tag)
L-24001 | Ceylon Solar Farms (Pvt) Ltd | Energy | 10 MW ground-mounted solar | 1,200 | 1,050 | Renewable energy
L-24002 | Hill Country Tea Estates PLC | Agriculture | Drip irrigation and solar dryers | 180 | 160 | Sustainable agriculture
L-24003 | Lanka EV Mobility (Pvt) Ltd | Transport | Electric three-wheeler fleet | 95 | 90 | Clean transportation
L-24004 | Colombo Green Towers (Pvt) Ltd | Real estate | Certified green office building | 2,400 | 2,100 | Green buildings
L-24005 | Southern Textiles Ltd | Manufacturing | Effluent treatment plant | 310 | 280 | Pollution prevention
L-24006 | Island Hotels PLC | Tourism | General working capital | 500 | 460 | Not eligible
L-24007 | Mahaweli Agro Co-op | Agriculture | Paddy storage, flood-resilient | 60 | 55 | Climate adaptation
L-24008 | Kelani Plastics (Pvt) Ltd | Manufacturing | Machinery expansion | 220 | 210 | Needs evidence

E&S EXCLUSION LIST (sample)
Weapons and munitions; Tobacco production; Gambling; Production or trade in radioactive materials; Destructive fishing practices; Forced or child labour; Activities in protected areas without permits.

MATERIALITY TOPICS (impact score, financial score, material?)
Climate risk in the loan book (4.6, 4.8, yes); Green and sustainable finance (4.4, 4.7, yes); Financial inclusion (4.2, 3.9, yes); Data privacy and cyber security (4.5, 4.6, yes); Governance and ethics (4.1, 4.3, yes); Employee development and diversity (3.9, 3.4, yes); Operational footprint (3.5, 2.6, yes); Community investment (3.2, 2.2, no).

TARGETS
Electricity -20% by 2028 vs 2023 baseline (SDG 7, 13); Green loans 15% of portfolio by 2028 (SDG 13); Women in management 30% by 2027 (SDG 5); Training 20 hours per employee by 2026 (SDG 4); 100% of new corporate loans E&S screened by 2026 (SDG 13).

ESG SEGMENTS (segment | pillar | owner department | KPIs)
Energy and emissions | E | Premises and Facilities | E01, E02, E03, E06
Resource use and waste | E | Procurement | E04, E05, E07, E10
Green finance | E | Credit | E08, E09, G09
Financial inclusion | S | Retail and SME Banking | S09
People and diversity | S | Human Resources | S01, S02, S03, S04, S05, S08, G03
Health and safety | S | Human Resources | S06
Community | S | CSR | S07
Governance and ethics | G | Compliance | G01, G02, G04, G05, G06, G08
Data privacy and security | G | IT | G07

CALENDAR TEMPLATE: QUARTERLY CBSL CYCLE (days after quarter end)
+10 Data cut-off; +15 Submissions due; +22 Checker review complete; +25 Segment sign-off; +28 Board ESG committee; +29 CBSL quarterly return filed (deadline +30).

CALENDAR TEMPLATE: ANNUAL SLFRS CYCLE (days after year end)
+20 Annual data cut-off; +35 Segment sign-off; +50 SLFRS S1/S2 draft to ESG Head; +60 Board review; +75 Annual report ESG section final.

SAMPLE CALENDAR EVENTS (January 2027, Q4 2026 cycle)
10 Jan Data cut-off; 15 Jan Submissions due; 22 Jan Checker review; 25 Jan Segment sign-off; 28 Jan Board ESG committee; 29 Jan CBSL Q4 return filed.

SAMPLE REPORTING PROGRESS (Q4 2026)
Tasks: 214 total, 154 approved, 42 open, 18 late (72% approved).
By segment (% complete): Energy and emissions 85; People and diversity 78; Green finance 60; Governance and ethics 92; Community 48; Resource use and waste 70; Financial inclusion 66; Health and safety 88; Data privacy and security 80.
Performance: ESG score 48% (+8 pts vs last quarter); targets on track 7 of 10.

SAMPLE WORK TASKS
Draft TCFD governance narrative (Governance and ethics, due 20 Jan, high); Collect board approval of ESG policy (Governance and ethics, due 28 Jan, high); Update green loan evidence for L-24008 (Green finance, due 18 Jan, medium); Prepare materiality survey for 2027 (ESG Head, due 31 Jan, medium); Reconcile HR headcount with payroll (People and diversity, due 14 Jan, medium).

ESCALATION RULES
Level 0: on due date, data owner, in-app and email; Level 1: +2 days, team lead, reminder with copy; Level 2: +5 days, ESG Head, escalation shown on board dashboard.

ALERTS (seed)
Deadline in 7 days: "Q4 electricity data for Kandy branch is due on 15 Jan"; Overdue: "Galle branch fuel data is 3 days overdue"; Outlier: "Jaffna electricity is 48% above last quarter"; Report due: "CBSL Q4 sustainable-finance return due in 12 days"; Regulatory update: "New CA Sri Lanka guidance on SLFRS S2 published"; Sync failed: "HR connector sync failed: 12 records rejected (unknown branch code)".
```

---

## Part D: Acceptance checklist

- [ ] The dashboard shows the ESG reporting calendar, overall reporting progress, progress by segment with owners, and ESG performance.
- [ ] Applying a calendar template creates milestones and tasks, and moving a milestone updates the linked due dates.
- [ ] The ESG Head can define segments, map KPIs to them and appoint owners from any department. Segment owners see and manage only their segments' tasks.
- [ ] Work tasks (non-data) can be created, assigned, commented on and tracked alongside data tasks.
- [ ] A data owner with no ESG knowledge can finish a task from the guidance panel alone.
- [ ] The same value can arrive by API, form, Excel or AI extraction. All four routes pass the same rule checks.
- [ ] An AI-extracted field below the threshold cannot be submitted until a person confirms it.
- [ ] The person who entered a value cannot approve it.
- [ ] Overdue tasks escalate at +0, +2 and +5 days, and escalations show on the board view.
- [ ] Each approved value shows its source, evidence, entered-by, approved-by and timestamps, and the audit log cannot be edited.
- [ ] The CBSL return exports to Excel. The SLFRS pack exports to Word, the GRI index to Excel and Word, and the board dashboard to PDF.
- [ ] A report cannot be marked final until every value that feeds it is approved.
- [ ] Row Level Security isolates organisations and roles, and the security scan is clean.
- [ ] The interface matches the PlanetPulse design system (Montserrat, green sidebar, gauge and rings) and works on a tablet for board viewers.

**Not in phase 1, so don't build these yet:** PCAF financed emissions, full Scope 3, peer benchmarking, XBRL tagging, supplier assessment, AI-drafted disclosures, plain-English Q&A over the data, climate scenario analysis, and an auditor or regulator portal.
