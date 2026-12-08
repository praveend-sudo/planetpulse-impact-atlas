create function public.next_task_ref(_prefix text, _seq regclass) returns text language sql set search_path = public as $$
  select _prefix || lpad(s.n::text, greatest(3, length(s.n::text)), '0') from (select nextval(_seq) as n) s
$$;
grant execute on function public.next_task_ref(text, regclass) to anon, authenticated, service_role;
alter table public.data_tasks alter column ref set default public.next_task_ref('T-', 'public.data_task_ref_seq');
alter table public.work_tasks alter column ref set default public.next_task_ref('W-', 'public.work_task_ref_seq');

create function public.write_audit_log() returns trigger language plpgsql security definer set search_path = public as $$
declare
  j jsonb := to_jsonb(new);
  o jsonb;
  org uuid;
  act text;
  ts timestamptz;
begin
  if tg_op = 'UPDATE' then
    o := to_jsonb(old);
    if (j - 'updated_at') = (o - 'updated_at') then return new; end if;
  end if;
  org := coalesce(
    (j->>'org_id')::uuid,
    (select t.org_id from public.data_tasks t where t.id = (j->>'task_id')::uuid),
    (select l.org_id from public.loans l where l.id = (j->>'loan_id')::uuid));
  act := case
    when tg_op = 'INSERT' then 'created'
    when j ? 'status' and (j->>'status') is distinct from (o->>'status') then j->>'status'
    when tg_table_name = 'data_values' and j->>'approved_at' is not null and (j->>'approved_at') is distinct from (o->>'approved_at') then 'approved'
    when tg_table_name = 'data_values' and j->>'rejection_reason' is not null and (j->>'rejection_reason') is distinct from (o->>'rejection_reason') then 'rejected'
    else 'edited' end;
  select case when og.demo_today is null then now()
              else (og.demo_today + (now() at time zone og.timezone)::time) at time zone og.timezone end
    into ts from public.organisations og where og.id = org;
  insert into public.audit_log (org_id, actor_id, entity, entity_id, action, before, after, at)
  values (org, coalesce(auth.uid(), (j->>'updated_by')::uuid, (j->>'entered_by')::uuid, (j->>'tagged_by')::uuid),
    tg_table_name, j->>'id', act, o, j, coalesce(ts, now()));
  return new;
end $$;
revoke execute on function public.write_audit_log() from public, anon, authenticated;

create trigger audit_data_tasks after insert or update on public.data_tasks for each row execute function public.write_audit_log();
create trigger audit_data_values after insert or update on public.data_values for each row execute function public.write_audit_log();
create trigger audit_loan_tags after insert or update on public.loan_tags for each row execute function public.write_audit_log();
create trigger audit_reports after insert or update on public.reports for each row execute function public.write_audit_log();
