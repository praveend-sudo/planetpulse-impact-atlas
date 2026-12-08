GRANT INSERT, UPDATE ON public.targets TO anon, authenticated;
GRANT ALL ON public.targets TO service_role;

CREATE POLICY "Step 2 demo: anyone can add targets"
ON public.targets
FOR INSERT
TO anon, authenticated
WITH CHECK (true);

CREATE POLICY "Step 2 demo: anyone can change targets"
ON public.targets
FOR UPDATE
TO anon, authenticated
USING (true)
WITH CHECK (true);