create table public.task_reminders (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references public.organisations(id),
  task_kind public.task_kind not null,
  task_id uuid not null,
  remind_on date not null,
  recipient_id uuid references public.profiles(id),
  note text not null default '',
  status text not null default 'scheduled' check (status in ('scheduled','cancelled')),
  read_at timestamptz,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select, insert, update on public.task_reminders to anon, authenticated;
grant all on public.task_reminders to service_role;
alter table public.task_reminders enable row level security;
create policy "Step 2 demo: anyone can read" on public.task_reminders for select to anon, authenticated using (true);
create policy "Step 2 demo: anyone can add" on public.task_reminders for insert to anon, authenticated with check (true);
create policy "Step 2 demo: anyone can change" on public.task_reminders for update to anon, authenticated using (true) with check (true);
create trigger set_updated_at before update on public.task_reminders for each row execute function public.set_updated_at();
create index task_reminders_task_id_idx on public.task_reminders (task_id);
create index task_reminders_org_id_idx on public.task_reminders (org_id);
create index task_reminders_recipient_id_idx on public.task_reminders (recipient_id);

do $$
declare t text; parts text := '';
begin
  foreach t in array array['organisations','regions','branches','departments','profiles','user_roles','frameworks','kpis','kpi_framework_map','reporting_periods','segments','segment_kpis','calendar_templates','calendar_events','data_tasks','data_values','work_tasks','task_comments','task_reminders','segment_signoffs','evidence_files','emission_factors','activity_data','loans','taxonomy_categories','loan_tags','borrower_questionnaires','materiality_topics','targets','alerts','escalation_rules','connector_mappings','sync_logs','reports','esg_scores','es_exclusions','stakeholder_groups'] loop
    parts := parts || format('%L, (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at), ''[]''::jsonb) from public.%I x), ', t, t);
  end loop;
  foreach t in array array['v_reporting_progress','v_data_completion','v_emissions','v_esg_scores'] loop
    parts := parts || format('%L, (select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x), ', t, t);
  end loop;
  execute 'create or replace function public.app_snapshot() returns jsonb language sql stable set search_path = public as $f$ select jsonb_build_object('
    || parts
    || '''connectors'', (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at), ''[]''::jsonb) from (select id, org_id, name, system_type, method, schedule_cron, status, last_sync_at, created_at, updated_at from public.connectors) x), '
    || '''audit_log'', (select coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), ''[]''::jsonb) from (select * from public.audit_log order by at desc limit 300) x)'
    || ') $f$';
end $$;
grant execute on function public.app_snapshot() to anon, authenticated, service_role;