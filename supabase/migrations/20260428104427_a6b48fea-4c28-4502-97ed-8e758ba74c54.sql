-- Roles enum and table
CREATE TYPE public.app_role AS ENUM ('doctor', 'patient', 'admin');
CREATE TYPE public.consultation_status AS ENUM ('pending', 'active', 'completed', 'rejected');

-- Profiles
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT '',
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- User roles
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- has_role security definer
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS public.app_role LANGUAGE SQL STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT role FROM public.user_roles WHERE user_id = _user_id LIMIT 1
$$;

-- Doctor profiles
CREATE TABLE public.doctor_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  hospital_name TEXT NOT NULL DEFAULT '',
  specialization TEXT NOT NULL DEFAULT '',
  license_no TEXT NOT NULL DEFAULT '',
  contact_details TEXT,
  bio TEXT,
  years_experience INT DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.doctor_profiles ENABLE ROW LEVEL SECURITY;

-- Medicines (Medi-Kart)
CREATE TABLE public.medicines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  generic_name TEXT,
  description TEXT,
  dosage_form TEXT,
  strength TEXT,
  manufacturer TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX medicines_name_idx ON public.medicines USING gin (to_tsvector('simple', name));
ALTER TABLE public.medicines ENABLE ROW LEVEL SECURITY;

-- Consultations
CREATE TABLE public.consultations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  doctor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status public.consultation_status NOT NULL DEFAULT 'pending',
  scheduled_time TIMESTAMPTZ,
  reason TEXT,
  room_id TEXT NOT NULL DEFAULT gen_random_uuid()::text,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX consultations_doctor_idx ON public.consultations(doctor_id);
CREATE INDEX consultations_patient_idx ON public.consultations(patient_id);
ALTER TABLE public.consultations ENABLE ROW LEVEL SECURITY;

-- Prescriptions
CREATE TABLE public.prescriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  consultation_id UUID NOT NULL REFERENCES public.consultations(id) ON DELETE CASCADE,
  doctor_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  patient_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  items JSONB NOT NULL DEFAULT '[]'::jsonb,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX prescriptions_patient_idx ON public.prescriptions(patient_id);
CREATE INDEX prescriptions_doctor_idx ON public.prescriptions(doctor_id);
ALTER TABLE public.prescriptions ENABLE ROW LEVEL SECURITY;

-- updated_at trigger fn
CREATE OR REPLACE FUNCTION public.tg_set_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END $$;

CREATE TRIGGER profiles_updated_at BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER doctor_profiles_updated_at BEFORE UPDATE ON public.doctor_profiles
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();
CREATE TRIGGER consultations_updated_at BEFORE UPDATE ON public.consultations
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- New user trigger -> create profile + role from user metadata
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  _role public.app_role;
  _full_name TEXT;
BEGIN
  _full_name := COALESCE(NEW.raw_user_meta_data->>'full_name', '');
  _role := COALESCE((NEW.raw_user_meta_data->>'role')::public.app_role, 'patient');

  INSERT INTO public.profiles (id, full_name) VALUES (NEW.id, _full_name)
    ON CONFLICT (id) DO NOTHING;
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, _role)
    ON CONFLICT DO NOTHING;

  IF _role = 'doctor' THEN
    INSERT INTO public.doctor_profiles (user_id, hospital_name, specialization, license_no)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'hospital_name',''),
      COALESCE(NEW.raw_user_meta_data->>'specialization',''),
      COALESCE(NEW.raw_user_meta_data->>'license_no','')
    ) ON CONFLICT (user_id) DO NOTHING;
  END IF;

  RETURN NEW;
END $$;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- ===== RLS POLICIES =====

-- profiles: each user sees/updates their own; signed-in users can read others' basic profile (needed for displaying doctor names)
CREATE POLICY "profiles_select_all_authenticated" ON public.profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "profiles_insert_own" ON public.profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);

-- user_roles: user can read own role; admins can read all; nobody can change role from client
CREATE POLICY "user_roles_select_own" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));

-- doctor_profiles: signed-in users can read all; doctors edit their own
CREATE POLICY "doctor_profiles_select_all" ON public.doctor_profiles
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "doctor_profiles_update_own" ON public.doctor_profiles
  FOR UPDATE TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "doctor_profiles_insert_own" ON public.doctor_profiles
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

-- medicines: anyone signed in can read; doctors/admins can manage
CREATE POLICY "medicines_select_all" ON public.medicines
  FOR SELECT TO authenticated USING (true);
CREATE POLICY "medicines_insert_doctor_admin" ON public.medicines
  FOR INSERT TO authenticated WITH CHECK (
    public.has_role(auth.uid(), 'doctor') OR public.has_role(auth.uid(), 'admin')
  );
CREATE POLICY "medicines_delete_doctor_admin" ON public.medicines
  FOR DELETE TO authenticated USING (
    public.has_role(auth.uid(), 'doctor') OR public.has_role(auth.uid(), 'admin')
  );
CREATE POLICY "medicines_update_doctor_admin" ON public.medicines
  FOR UPDATE TO authenticated USING (
    public.has_role(auth.uid(), 'doctor') OR public.has_role(auth.uid(), 'admin')
  );

-- consultations: only participants
CREATE POLICY "consultations_select_participants" ON public.consultations
  FOR SELECT TO authenticated
  USING (auth.uid() = doctor_id OR auth.uid() = patient_id);
CREATE POLICY "consultations_insert_patient" ON public.consultations
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = patient_id AND public.has_role(auth.uid(), 'patient'));
CREATE POLICY "consultations_update_doctor" ON public.consultations
  FOR UPDATE TO authenticated
  USING (auth.uid() = doctor_id OR auth.uid() = patient_id);

-- prescriptions: doctor creates; both participants read
CREATE POLICY "prescriptions_select_participants" ON public.prescriptions
  FOR SELECT TO authenticated
  USING (auth.uid() = doctor_id OR auth.uid() = patient_id);
CREATE POLICY "prescriptions_insert_doctor" ON public.prescriptions
  FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = doctor_id AND public.has_role(auth.uid(), 'doctor'));

-- realtime publication
ALTER PUBLICATION supabase_realtime ADD TABLE public.consultations;
ALTER PUBLICATION supabase_realtime ADD TABLE public.prescriptions;
ALTER TABLE public.consultations REPLICA IDENTITY FULL;
ALTER TABLE public.prescriptions REPLICA IDENTITY FULL;