REVOKE ALL ON FUNCTION public.is_pharmacy_owner(uuid, uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_pharmacy_owner(uuid, uuid) TO authenticated;

DROP POLICY IF EXISTS user_roles_insert_initial_own ON public.user_roles;
CREATE POLICY user_roles_insert_initial_own
ON public.user_roles
FOR INSERT
TO authenticated
WITH CHECK (
  auth.uid() = user_id
  AND role IN ('patient'::public.app_role, 'doctor'::public.app_role, 'hospital'::public.app_role)
  AND public.get_user_role(auth.uid()) IS NULL
);

CREATE OR REPLACE FUNCTION public.ensure_user_portal(
  _role public.app_role,
  _full_name text DEFAULT '',
  _hospital_name text DEFAULT '',
  _specialization text DEFAULT '',
  _license_no text DEFAULT '',
  _clinic_name text DEFAULT '',
  _address text DEFAULT '',
  _city text DEFAULT '',
  _phone text DEFAULT ''
)
RETURNS public.app_role
LANGUAGE plpgsql
SECURITY INVOKER
SET search_path = public
AS $$
DECLARE
  _uid uuid := auth.uid();
  _existing_role public.app_role;
  _safe_name text := COALESCE(NULLIF(trim(_full_name), ''), 'User');
BEGIN
  IF _uid IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF _role NOT IN ('patient'::public.app_role, 'doctor'::public.app_role, 'hospital'::public.app_role) THEN
    RAISE EXCEPTION 'Unsupported portal role';
  END IF;

  SELECT role INTO _existing_role
  FROM public.user_roles
  WHERE user_id = _uid
  ORDER BY CASE role
    WHEN 'admin'::public.app_role THEN 0
    WHEN 'doctor'::public.app_role THEN 1
    WHEN 'hospital'::public.app_role THEN 2
    ELSE 3
  END
  LIMIT 1;

  INSERT INTO public.profiles (id, full_name, phone)
  VALUES (_uid, _safe_name, NULLIF(trim(COALESCE(_phone, '')), ''))
  ON CONFLICT (id) DO UPDATE
    SET full_name = COALESCE(NULLIF(EXCLUDED.full_name, ''), public.profiles.full_name),
        phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
        updated_at = now();

  IF _existing_role IS NULL THEN
    INSERT INTO public.user_roles (user_id, role)
    VALUES (_uid, _role)
    ON CONFLICT DO NOTHING;
    _existing_role := _role;
  END IF;

  IF _existing_role = 'doctor'::public.app_role THEN
    INSERT INTO public.doctor_profiles (user_id, hospital_name, specialization, license_no)
    VALUES (
      _uid,
      COALESCE(_hospital_name, ''),
      COALESCE(_specialization, ''),
      COALESCE(_license_no, '')
    )
    ON CONFLICT (user_id) DO UPDATE
      SET hospital_name = COALESCE(NULLIF(EXCLUDED.hospital_name, ''), public.doctor_profiles.hospital_name),
          specialization = COALESCE(NULLIF(EXCLUDED.specialization, ''), public.doctor_profiles.specialization),
          license_no = COALESCE(NULLIF(EXCLUDED.license_no, ''), public.doctor_profiles.license_no),
          updated_at = now();
  ELSIF _existing_role = 'hospital'::public.app_role THEN
    INSERT INTO public.clinics (owner_id, name, address, city, phone, email)
    VALUES (
      _uid,
      COALESCE(NULLIF(trim(_clinic_name), ''), _safe_name),
      COALESCE(_address, ''),
      COALESCE(_city, ''),
      NULLIF(trim(COALESCE(_phone, '')), ''),
      (auth.jwt() ->> 'email')
    )
    ON CONFLICT (owner_id) DO UPDATE
      SET name = COALESCE(NULLIF(EXCLUDED.name, ''), public.clinics.name),
          address = COALESCE(NULLIF(EXCLUDED.address, ''), public.clinics.address),
          city = COALESCE(NULLIF(EXCLUDED.city, ''), public.clinics.city),
          phone = COALESCE(EXCLUDED.phone, public.clinics.phone),
          email = COALESCE(EXCLUDED.email, public.clinics.email),
          updated_at = now();
  END IF;

  RETURN _existing_role;
END;
$$;

REVOKE ALL ON FUNCTION public.ensure_user_portal(public.app_role, text, text, text, text, text, text, text, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.ensure_user_portal(public.app_role, text, text, text, text, text, text, text, text) TO authenticated;