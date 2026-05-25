
-- 1. token_code on consultations (for face-to-face token)
ALTER TABLE public.consultations
  ADD COLUMN IF NOT EXISTS token_code text;

-- 2. health_records table
CREATE TABLE IF NOT EXISTS public.health_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL,
  title text NOT NULL,
  category text NOT NULL DEFAULT 'note',
  description text,
  record_date date,
  file_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.health_records ENABLE ROW LEVEL SECURITY;

-- Helper: doctor can see records of patients they have any consultation with
CREATE OR REPLACE FUNCTION public.has_consultation_with(_doctor uuid, _patient uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.consultations
    WHERE doctor_id = _doctor AND patient_id = _patient
  )
$$;

CREATE POLICY "health_records_select_owner_or_doctor"
ON public.health_records FOR SELECT
TO authenticated
USING (
  auth.uid() = patient_id
  OR public.has_consultation_with(auth.uid(), patient_id)
);

CREATE POLICY "health_records_insert_owner"
ON public.health_records FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = patient_id);

CREATE POLICY "health_records_update_owner"
ON public.health_records FOR UPDATE
TO authenticated
USING (auth.uid() = patient_id);

CREATE POLICY "health_records_delete_owner"
ON public.health_records FOR DELETE
TO authenticated
USING (auth.uid() = patient_id);

CREATE TRIGGER trg_health_records_updated_at
  BEFORE UPDATE ON public.health_records
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
