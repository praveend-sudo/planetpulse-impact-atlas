DO $$
DECLARE
  t text;
BEGIN
  FOREACH t IN ARRAY ARRAY['data_tasks','data_values','work_tasks','task_comments','alerts','loan_tags','es_screenings','calendar_events','segments','segment_kpis','segment_signoffs','reports','materiality_topics','evidence_files','extraction_jobs','extraction_fields','organisations'] LOOP
    EXECUTE format('GRANT INSERT, UPDATE ON public.%I TO anon, authenticated', t);
    EXECUTE format('CREATE POLICY "Step 2 demo: anyone can add" ON public.%I FOR INSERT TO anon, authenticated WITH CHECK (true)', t);
    EXECUTE format('CREATE POLICY "Step 2 demo: anyone can change" ON public.%I FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true)', t);
  END LOOP;
END $$;

GRANT INSERT ON public.audit_log TO anon, authenticated;
CREATE POLICY "Step 2 demo: anyone can add" ON public.audit_log FOR INSERT TO anon, authenticated WITH CHECK (true);

GRANT DELETE ON public.segment_kpis TO anon, authenticated;
CREATE POLICY "Step 2 demo: anyone can unmap a KPI" ON public.segment_kpis FOR DELETE TO anon, authenticated USING (true);