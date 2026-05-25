-- 1. Extend role enum
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'hospital';

-- 2. Add appointment fields to consultations
ALTER TABLE public.consultations
  ADD COLUMN IF NOT EXISTS appointment_type text NOT NULL DEFAULT 'video',
  ADD COLUMN IF NOT EXISTS clinic_id uuid;

-- 3. Clinics
CREATE TABLE IF NOT EXISTS public.clinics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL,
  address text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  phone text,
  email text,
  services text,
  opening_hours text,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.clinics ENABLE ROW LEVEL SECURITY;
CREATE POLICY clinics_select_all ON public.clinics FOR SELECT TO authenticated USING (true);
CREATE POLICY clinics_insert_owner ON public.clinics FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY clinics_update_owner ON public.clinics FOR UPDATE TO authenticated USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY clinics_delete_owner ON public.clinics FOR DELETE TO authenticated USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin'));
CREATE TRIGGER clinics_updated BEFORE UPDATE ON public.clinics FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- 4. Pharmacies
CREATE TABLE IF NOT EXISTS public.pharmacies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL,
  name text NOT NULL,
  address text NOT NULL DEFAULT '',
  city text NOT NULL DEFAULT '',
  phone text,
  email text,
  license_no text,
  delivery_available boolean NOT NULL DEFAULT true,
  image_url text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.pharmacies ENABLE ROW LEVEL SECURITY;
CREATE POLICY pharmacies_select_all ON public.pharmacies FOR SELECT TO authenticated USING (true);
CREATE POLICY pharmacies_insert_owner ON public.pharmacies FOR INSERT TO authenticated WITH CHECK (auth.uid() = owner_id);
CREATE POLICY pharmacies_update_owner ON public.pharmacies FOR UPDATE TO authenticated USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin'));
CREATE POLICY pharmacies_delete_owner ON public.pharmacies FOR DELETE TO authenticated USING (auth.uid() = owner_id OR public.has_role(auth.uid(),'admin'));
CREATE TRIGGER pharmacies_updated BEFORE UPDATE ON public.pharmacies FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- 5. Orders
CREATE TYPE public.order_status AS ENUM ('pending','confirmed','dispatched','delivered','cancelled');

CREATE TABLE IF NOT EXISTS public.medicine_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL,
  pharmacy_id uuid NOT NULL REFERENCES public.pharmacies(id) ON DELETE RESTRICT,
  status public.order_status NOT NULL DEFAULT 'pending',
  delivery_address text NOT NULL DEFAULT '',
  contact_phone text,
  notes text,
  total_amount numeric(10,2) NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.medicine_orders ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.is_pharmacy_owner(_user_id uuid, _pharmacy_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.pharmacies WHERE id = _pharmacy_id AND owner_id = _user_id)
$$;

CREATE POLICY orders_select_participant ON public.medicine_orders FOR SELECT TO authenticated
  USING (auth.uid() = patient_id OR public.is_pharmacy_owner(auth.uid(), pharmacy_id) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY orders_insert_patient ON public.medicine_orders FOR INSERT TO authenticated
  WITH CHECK (auth.uid() = patient_id);
CREATE POLICY orders_update_pharmacy ON public.medicine_orders FOR UPDATE TO authenticated
  USING (public.is_pharmacy_owner(auth.uid(), pharmacy_id) OR auth.uid() = patient_id);
CREATE TRIGGER orders_updated BEFORE UPDATE ON public.medicine_orders FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.medicine_orders(id) ON DELETE CASCADE,
  medicine_id uuid REFERENCES public.medicines(id) ON DELETE SET NULL,
  name text NOT NULL,
  strength text,
  unit_price numeric(10,2) NOT NULL DEFAULT 0,
  quantity integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY order_items_select_participant ON public.order_items FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.medicine_orders o WHERE o.id = order_id
    AND (o.patient_id = auth.uid() OR public.is_pharmacy_owner(auth.uid(), o.pharmacy_id) OR public.has_role(auth.uid(),'admin'))));
CREATE POLICY order_items_insert_patient ON public.order_items FOR INSERT TO authenticated
  WITH CHECK (EXISTS (SELECT 1 FROM public.medicine_orders o WHERE o.id = order_id AND o.patient_id = auth.uid()));

-- 6. Update handle_new_user to support hospital
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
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
  ELSIF _role = 'hospital' THEN
    INSERT INTO public.clinics (owner_id, name, address, city, phone, email)
    VALUES (
      NEW.id,
      COALESCE(NEW.raw_user_meta_data->>'clinic_name', _full_name),
      COALESCE(NEW.raw_user_meta_data->>'address',''),
      COALESCE(NEW.raw_user_meta_data->>'city',''),
      COALESCE(NEW.raw_user_meta_data->>'phone',''),
      NEW.email
    );
  END IF;

  RETURN NEW;
END $$;

-- 7. Ensure trigger exists on auth.users
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();