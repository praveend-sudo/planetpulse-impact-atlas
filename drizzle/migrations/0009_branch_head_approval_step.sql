ALTER TABLE public.data_values
  ADD COLUMN IF NOT EXISTS branch_approved_by uuid REFERENCES public.profiles(id),
  ADD COLUMN IF NOT EXISTS branch_approved_at timestamptz;
COMMENT ON COLUMN public.data_values.branch_approved_by IS 'Branch head who approved this value before it went to the head office checker';