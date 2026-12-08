create type public.app_role as enum ('admin','esg_head','segment_owner','data_owner','checker','credit_officer','board_viewer','auditor');
create type public.pillar as enum ('E','S','G');
create type public.kpi_frequency as enum ('monthly','quarterly','annual');
create type public.calc_type as enum ('input','calculated');
create type public.emission_scope as enum ('scope1','scope2','scope3');
create type public.recurrence as enum ('quarterly','annual');
create type public.event_type as enum ('data_cutoff','submission_deadline','checker_review','segment_signoff','board_committee','regulatory_filing','publication','custom');
create type public.task_status as enum ('received','in_progress','extracted','submitted','checked','approved','rejected','published');
create type public.work_priority as enum ('low','medium','high');
create type public.work_status as enum ('todo','in_progress','in_review','done','blocked');
create type public.task_kind as enum ('data','work');
create type public.value_source as enum ('manual','excel','ai_extraction','api');
create type public.tag_status as enum ('eligible','not_eligible','needs_evidence');
create type public.risk_category as enum ('A','B','C');
create type public.alert_type as enum ('deadline','overdue','outlier','report_due','regulatory_update','sync_failed');
create type public.connector_method as enum ('rest_api','scheduled_file');
create type public.report_type as enum ('cbsl_return','slfrs_pack','gri_index','board_dashboard');
create type public.report_status as enum ('draft','in_review','final');

create function public.set_updated_at() returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end $$;

create table public.organisations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  legal_name text,
  reporting_currency text not null default 'LKR',
  fiscal_year_start text not null default '01-01',
  logo_url text,
  timezone text not null default 'Asia/Colombo',
  demo_today date,
  ai_confidence_threshold numeric not null default 0.90,
  status text not null default 'active'
);
create table public.regions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  status text not null default 'active',
  unique (org_id, name)
);
create table public.branches (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  region_id uuid not null references public.regions(id),
  code text not null,
  name text not null,
  city text,
  status text not null default 'active',
  unique (org_id, code)
);
create table public.departments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  status text not null default 'active',
  unique (org_id, name)
);
create table public.profiles (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  full_name text not null,
  email text not null,
  job_title text,
  branch_id uuid references public.branches(id),
  department_id uuid references public.departments(id),
  status text not null default 'active'
);
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  role public.app_role not null,
  unique (user_id, role)
);
create table public.frameworks (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  version text,
  description text
);
create table public.kpis (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  code text not null,
  name text not null,
  pillar public.pillar not null,
  unit text not null,
  frequency public.kpi_frequency not null,
  calc_type public.calc_type not null default 'input',
  formula text,
  guidance_why text,
  guidance_where text,
  guidance_example text,
  min_value numeric,
  max_value numeric,
  variance_threshold_pct numeric not null default 25,
  scope public.emission_scope,
  owner_role public.app_role not null default 'data_owner',
  higher_is_better boolean,
  status text not null default 'active',
  unique (org_id, code)
);
create table public.kpi_framework_map (
  kpi_id uuid not null references public.kpis(id),
  framework_id uuid not null references public.frameworks(id),
  reference text not null,
  primary key (kpi_id, framework_id, reference)
);
create table public.reporting_periods (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  label text not null,
  start_date date not null,
  end_date date not null,
  due_date date,
  status text not null default 'open',
  unique (org_id, label)
);
create table public.segments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  pillar public.pillar not null,
  description text,
  owner_id uuid references public.profiles(id),
  deputy_id uuid references public.profiles(id),
  department_id uuid references public.departments(id),
  status text not null default 'active'
);
create table public.segment_kpis (
  segment_id uuid not null references public.segments(id),
  kpi_id uuid not null references public.kpis(id),
  primary key (segment_id, kpi_id)
);
create table public.segment_contributors (
  id uuid primary key default gen_random_uuid(),
  segment_id uuid not null references public.segments(id),
  profile_id uuid not null references public.profiles(id),
  branch_id uuid references public.branches(id),
  department_id uuid references public.departments(id)
);
create table public.calendar_templates (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  recurrence public.recurrence not null,
  milestones jsonb not null default '[]',
  status text not null default 'active'
);
create table public.evidence_files (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  storage_path text not null,
  file_name text not null,
  mime_type text,
  uploaded_by uuid references public.profiles(id),
  uploaded_at timestamptz not null default now()
);
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  type public.report_type not null,
  period_id uuid not null references public.reporting_periods(id),
  status public.report_status not null default 'draft',
  generated_file_id uuid references public.evidence_files(id),
  completeness_pct numeric not null default 0,
  updated_by uuid references public.profiles(id),
  unique (org_id, type, period_id)
);
create table public.calendar_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  period_id uuid references public.reporting_periods(id),
  title text not null,
  type public.event_type not null,
  start_date date not null,
  end_date date,
  report_id uuid references public.reports(id),
  segment_id uuid references public.segments(id),
  created_by uuid references public.profiles(id),
  status text not null default 'active'
);
create sequence public.data_task_ref_seq;
create table public.data_tasks (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'T-' || lpad(nextval('public.data_task_ref_seq')::text, 3, '0'),
  org_id uuid not null references public.organisations(id),
  kpi_id uuid not null references public.kpis(id),
  period_id uuid not null references public.reporting_periods(id),
  segment_id uuid not null references public.segments(id),
  calendar_event_id uuid references public.calendar_events(id),
  branch_id uuid references public.branches(id),
  department_id uuid references public.departments(id),
  owner_id uuid references public.profiles(id),
  checker_id uuid references public.profiles(id),
  due_date date not null,
  status public.task_status not null default 'received',
  escalation_level int not null default 0,
  evidence_requested boolean not null default false,
  updated_by uuid references public.profiles(id)
);
create sequence public.work_task_ref_seq;
create table public.work_tasks (
  id uuid primary key default gen_random_uuid(),
  ref text not null unique default 'W-' || lpad(nextval('public.work_task_ref_seq')::text, 3, '0'),
  org_id uuid not null references public.organisations(id),
  title text not null,
  description text not null default '',
  segment_id uuid references public.segments(id),
  calendar_event_id uuid references public.calendar_events(id),
  owner_id uuid references public.profiles(id),
  reviewer_id uuid references public.profiles(id),
  delegated_to uuid references public.profiles(id),
  due_date date not null,
  priority public.work_priority not null default 'medium',
  status public.work_status not null default 'todo',
  checklist jsonb not null default '[]',
  attachments jsonb not null default '[]'
);
create table public.task_comments (
  id uuid primary key default gen_random_uuid(),
  task_kind public.task_kind not null,
  task_id uuid not null,
  author_id uuid references public.profiles(id),
  body text not null
);
create table public.segment_signoffs (
  id uuid primary key default gen_random_uuid(),
  segment_id uuid not null references public.segments(id),
  period_id uuid not null references public.reporting_periods(id),
  signed_by uuid references public.profiles(id),
  signed_at timestamptz not null default now(),
  note text
);
create table public.data_values (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.data_tasks(id),
  value numeric,
  unit text,
  source public.value_source not null default 'manual',
  ai_confidence numeric,
  evidence_file_id uuid references public.evidence_files(id),
  entered_by uuid references public.profiles(id),
  entered_at timestamptz not null default now(),
  approved_by uuid references public.profiles(id),
  approved_at timestamptz,
  rejection_reason text,
  version int not null default 1,
  updated_by uuid references public.profiles(id),
  unique (task_id, version)
);
create table public.extraction_jobs (
  id uuid primary key default gen_random_uuid(),
  evidence_file_id uuid references public.evidence_files(id),
  status text not null default 'queued',
  raw_json jsonb,
  created_by uuid references public.profiles(id)
);
create table public.extraction_fields (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.extraction_jobs(id),
  field_name text not null,
  value_text text,
  value_numeric numeric,
  confidence numeric,
  accepted boolean not null default false,
  corrected_value text
);
create table public.emission_factors (
  id uuid primary key default gen_random_uuid(),
  activity text not null,
  unit text not null,
  factor_kgco2e_per_unit numeric not null,
  scope public.emission_scope not null,
  source text,
  year int,
  status text not null default 'active'
);
create table public.activity_data (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  branch_id uuid references public.branches(id),
  period_id uuid not null references public.reporting_periods(id),
  activity text not null,
  quantity numeric not null,
  unit text not null,
  scope public.emission_scope not null,
  emission_factor_id uuid references public.emission_factors(id),
  data_value_id uuid references public.data_values(id)
);
create table public.loans (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  loan_ref text not null,
  borrower_name text not null,
  sector text,
  purpose text,
  amount_lkr numeric not null,
  outstanding_lkr numeric not null,
  disbursed_on date,
  branch_id uuid references public.branches(id),
  status text not null default 'active',
  unique (org_id, loan_ref)
);
create table public.taxonomy_categories (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  name text not null,
  description text,
  evidence_required text[] not null default '{}'
);
create table public.loan_tags (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id),
  category_id uuid references public.taxonomy_categories(id),
  status public.tag_status not null,
  tagged_by uuid references public.profiles(id),
  tagged_at timestamptz not null default now(),
  notes text
);
create table public.es_screenings (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id),
  exclusion_hit boolean not null default false,
  risk_category public.risk_category not null,
  answers jsonb not null default '{}',
  screened_by uuid references public.profiles(id),
  screened_at timestamptz not null default now()
);
create table public.borrower_questionnaires (
  id uuid primary key default gen_random_uuid(),
  loan_id uuid not null references public.loans(id),
  sent_at date,
  responded_at date,
  responses jsonb not null default '{}',
  status text not null default 'sent'
);
create table public.materiality_topics (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  impact_score numeric not null,
  financial_score numeric not null,
  is_material boolean not null default false,
  status text not null default 'active'
);
create table public.targets (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  kpi_id uuid not null references public.kpis(id),
  statement text,
  unit text,
  baseline_year int not null,
  baseline_value numeric not null,
  target_year int not null,
  target_value numeric not null,
  current_value numeric,
  on_track boolean,
  sdg_numbers int[] not null default '{}',
  status text not null default 'active'
);
create table public.alerts (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  type public.alert_type not null,
  task_id uuid references public.data_tasks(id),
  recipient_id uuid references public.profiles(id),
  message text not null,
  read_at timestamptz,
  channel text not null default 'In-app',
  link text
);
create table public.escalation_rules (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  level int not null,
  days_after_due int not null,
  recipient_role text not null,
  channel text not null,
  unique (org_id, level)
);
create table public.connectors (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  system_type text,
  method public.connector_method not null,
  schedule_cron text,
  status text not null default 'not_configured',
  last_sync_at timestamptz,
  api_key_hash text
);
create table public.connector_mappings (
  id uuid primary key default gen_random_uuid(),
  connector_id uuid not null references public.connectors(id),
  source_field text not null,
  kpi_id uuid not null references public.kpis(id),
  transform text,
  unit text
);
create table public.sync_logs (
  id uuid primary key default gen_random_uuid(),
  connector_id uuid not null references public.connectors(id),
  started_at timestamptz not null,
  finished_at timestamptz,
  records_received int not null default 0,
  records_accepted int not null default 0,
  records_rejected int not null default 0,
  status text not null,
  error text
);
create table public.audit_log (
  id uuid primary key default gen_random_uuid(),
  org_id uuid references public.organisations(id),
  actor_id uuid references public.profiles(id),
  entity text not null,
  entity_id text,
  action text not null,
  before jsonb,
  after jsonb,
  at timestamptz not null default now()
);
create table public.esg_scores (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  period_id uuid not null references public.reporting_periods(id),
  pillar public.pillar,
  label text,
  score numeric not null,
  note text
);
create table public.es_exclusions (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  status text not null default 'active'
);
create table public.stakeholder_groups (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  name text not null,
  responses int not null default 0,
  status text not null default 'active'
);

-- Timestamps, indexes, access: applied to every table.
do $$
declare t text; r record;
begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('alter table public.%I add column if not exists created_at timestamptz not null default now()', t);
    if t <> 'audit_log' then
      execute format('alter table public.%I add column if not exists updated_at timestamptz not null default now()', t);
      execute format('create trigger set_updated_at before update on public.%I for each row execute function public.set_updated_at()', t);
    end if;
    execute format('grant select on public.%I to anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "Step 2 demo: anyone can read" on public.%I for select to anon, authenticated using (true)', t);
  end loop;
  for r in
    select cl.relname as tbl, a.attname as col
    from pg_constraint c
    join pg_class cl on cl.oid = c.conrelid
    join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
    where c.contype = 'f' and c.connamespace = 'public'::regnamespace
  loop
    execute format('create index if not exists %I on public.%I (%I)', r.tbl || '_' || r.col || '_idx', r.tbl, r.col);
  end loop;
  -- Tables the screens save to until sign-in arrives in step 3. No deletes anywhere.
  foreach t in array array['data_tasks','data_values','work_tasks','task_comments','alerts','loan_tags','es_screenings','calendar_events','segments','segment_kpis','segment_signoffs','reports','materiality_topics','evidence_files','extraction_jobs','extraction_fields','organisations'] loop
    execute format('grant insert, update on public.%I to anon, authenticated', t);
    execute format('create policy "Step 2 demo: anyone can add" on public.%I for insert to anon, authenticated with check (true)', t);
    execute format('create policy "Step 2 demo: anyone can change" on public.%I for update to anon, authenticated using (true) with check (true)', t);
  end loop;
end $$;

create index data_tasks_status_idx on public.data_tasks (status);
create index data_tasks_due_date_idx on public.data_tasks (due_date);
create index task_comments_task_idx on public.task_comments (task_kind, task_id);
create index audit_log_at_idx on public.audit_log (at desc);
create index calendar_events_start_idx on public.calendar_events (start_date);

grant usage on sequence public.data_task_ref_seq, public.work_task_ref_seq to anon, authenticated, service_role;

-- Connector keys are never readable from the app.
revoke select on public.connectors from anon, authenticated;
grant select (id, org_id, name, system_type, method, schedule_cron, status, last_sync_at, created_at, updated_at) on public.connectors to anon, authenticated;

-- Audit log: add only.
grant insert on public.audit_log to anon, authenticated;
create policy "Step 2 demo: anyone can add" on public.audit_log for insert to anon, authenticated with check (true);
create function public.audit_log_is_append_only() returns trigger language plpgsql set search_path = public as $$
begin raise exception 'The audit log cannot be edited or removed'; end $$;
create trigger audit_log_no_change before update or delete on public.audit_log for each row execute function public.audit_log_is_append_only();
create trigger audit_log_no_truncate before truncate on public.audit_log for each statement execute function public.audit_log_is_append_only();

-- Summaries
create view public.v_reporting_progress with (security_invoker = on) as
with t as (
  select dt.org_id, coalesce(ce.period_id, dt.period_id) as period_id, dt.segment_id,
    dt.status in ('approved','published') as is_approved,
    (dt.status in ('received','in_progress','rejected')
      and dt.due_date < coalesce(o.demo_today, (now() at time zone o.timezone)::date)) as is_late
  from public.data_tasks dt
  join public.organisations o on o.id = dt.org_id
  left join public.calendar_events ce on ce.id = dt.calendar_event_id
)
select org_id, period_id, segment_id,
  count(*)::int as tasks_total,
  (count(*) filter (where is_approved))::int as tasks_approved,
  (count(*) filter (where not is_approved and not is_late))::int as tasks_open,
  (count(*) filter (where is_late))::int as tasks_late,
  round(100.0 * count(*) filter (where is_approved) / count(*))::int as pct_complete
from t
group by grouping sets ((org_id, period_id), (org_id, period_id, segment_id));

create view public.v_data_completion with (security_invoker = on) as
select dt.org_id, coalesce(ce.period_id, dt.period_id) as period_id, dt.branch_id,
  count(*)::int as tasks_total,
  (count(*) filter (where dt.status in ('approved','published')))::int as tasks_approved,
  round(100.0 * count(*) filter (where dt.status in ('approved','published')) / count(*))::int as pct_complete
from public.data_tasks dt
left join public.calendar_events ce on ce.id = dt.calendar_event_id
group by dt.org_id, coalesce(ce.period_id, dt.period_id), dt.branch_id;

create view public.v_emissions with (security_invoker = on) as
select a.org_id, a.period_id, a.branch_id, a.scope,
  round(coalesce(sum(a.quantity * f.factor_kgco2e_per_unit / 1000), 0), 2) as tco2e
from public.activity_data a
left join public.emission_factors f on f.id = a.emission_factor_id
group by a.org_id, a.period_id, a.branch_id, a.scope;

create view public.v_esg_scores with (security_invoker = on) as
select s.org_id, s.period_id,
  max(s.score) filter (where s.pillar is null) as overall_score,
  max(s.score) filter (where s.pillar = 'E') as environmental_score,
  max(s.score) filter (where s.pillar = 'S') as social_score,
  max(s.score) filter (where s.pillar = 'G') as governance_score
from public.esg_scores s
where s.label is null
group by s.org_id, s.period_id;

create view public.v_upcoming_milestones with (security_invoker = on) as
select e.id, e.org_id, e.period_id, e.title, e.type, e.start_date, e.report_id, e.segment_id,
  (e.start_date - coalesce(o.demo_today, (now() at time zone o.timezone)::date))::int as days_remaining
from public.calendar_events e
join public.organisations o on o.id = e.org_id
where e.status = 'active'
  and e.start_date >= coalesce(o.demo_today, (now() at time zone o.timezone)::date);

grant select on public.v_reporting_progress, public.v_data_completion, public.v_emissions, public.v_esg_scores, public.v_upcoming_milestones to anon, authenticated, service_role;
