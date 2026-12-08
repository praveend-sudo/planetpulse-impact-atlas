do $$
declare t text; parts text := '';
begin
  foreach t in array array['organisations','regions','branches','departments','profiles','user_roles','frameworks','kpis','kpi_framework_map','reporting_periods','segments','segment_kpis','calendar_templates','calendar_events','data_tasks','data_values','work_tasks','task_comments','segment_signoffs','evidence_files','emission_factors','activity_data','loans','taxonomy_categories','loan_tags','borrower_questionnaires','materiality_topics','targets','alerts','escalation_rules','connector_mappings','sync_logs','reports','esg_scores','es_exclusions','stakeholder_groups'] loop
    parts := parts || format('%L, (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at), ''[]''::jsonb) from public.%I x), ', t, t);
  end loop;
  foreach t in array array['v_reporting_progress','v_data_completion','v_emissions','v_esg_scores'] loop
    parts := parts || format('%L, (select coalesce(jsonb_agg(to_jsonb(x)), ''[]''::jsonb) from public.%I x), ', t, t);
  end loop;
  execute 'create function public.app_snapshot() returns jsonb language sql stable set search_path = public as $f$ select jsonb_build_object('
    || parts
    || '''connectors'', (select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at), ''[]''::jsonb) from (select id, org_id, name, system_type, method, schedule_cron, status, last_sync_at, created_at, updated_at from public.connectors) x), '
    || '''audit_log'', (select coalesce(jsonb_agg(to_jsonb(x) order by x.at desc), ''[]''::jsonb) from (select * from public.audit_log order by at desc limit 300) x)'
    || ') $f$';
end $$;
grant execute on function public.app_snapshot() to anon, authenticated, service_role;

grant delete on public.segment_kpis to anon, authenticated;
create policy "Step 2 demo: anyone can unmap a KPI" on public.segment_kpis for delete to anon, authenticated using (true);
