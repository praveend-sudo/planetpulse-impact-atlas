DO $$
DECLARE
  p record;
BEGIN
  FOR p IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND policyname LIKE 'Step 2 demo:%'
      AND cmd <> 'SELECT'
  LOOP
    EXECUTE format('DROP POLICY %I ON %I.%I', p.policyname, p.schemaname, p.tablename);
  END LOOP;
END $$;

REVOKE INSERT, UPDATE, DELETE ON
  public.alerts,
  public.audit_log,
  public.calendar_events,
  public.data_tasks,
  public.data_values,
  public.es_screenings,
  public.evidence_files,
  public.extraction_fields,
  public.extraction_jobs,
  public.loan_tags,
  public.materiality_topics,
  public.organisations,
  public.reports,
  public.segment_kpis,
  public.segment_signoffs,
  public.segments,
  public.task_comments,
  public.work_tasks
FROM anon, authenticated;