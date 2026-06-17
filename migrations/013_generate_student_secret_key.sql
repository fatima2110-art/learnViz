-- ============================================================================
-- 013_generate_student_secret_key.sql
-- PTB Visual Learning Platform — Individual-student secret-key generator
-- Code Nexus Ltd. | 2026-06-17
-- ----------------------------------------------------------------------------
-- Builds the SECURITY DEFINER RPC that mints a hybrid (readable prefix +
-- collision-aware + random tail) secret key for an INDIVIDUAL student, to be
-- called at approval time. This step builds + tests it in ISOLATION; it is NOT
-- yet wired into approve_account (next step).
--
-- SCHEMA REALITY vs. the original spec (decisions, not oversights):
--   • Key length is 16 (CHECK char_length(key)=16), NOT 19. Dashes are
--     display-only and must never be stored — login (src/lib/auth.js) strips
--     them and matches /^[A-Z0-9]{16}$/. So: store raw 16, RETURN dashed.
--   • secret_keys.academy_id / academy_class_id are NOT NULL, but individuals
--     have no academy → see PREREQUISITE below (relax to nullable).
--   • secret_key_auth is NOT written here. It requires a synthetic auth.users
--     row + plaintext password minted via the GoTrue admin API (an edge
--     function — see enroll-student); pure SQL cannot create an auth user or
--     learn a password. Individuals already own an email/password account, so
--     no synthetic login pairing is needed at this layer. A secret_keys row
--     with no secret_key_auth row is schema-valid.
--
-- IDEMPOTENCY: CREATE OR REPLACE; the ALTERs are no-ops once applied.
-- DEPENDENCIES: 001 (secret_keys), 004 (secret_key_auth), users.father_name.
-- ============================================================================


-- ── PREREQUISITE (required for academy-less individual keys) ──────────────────
-- Does NOT affect academy keys (they still set both columns) and does NOT
-- change RLS: academy_owner policies match on academy_id, so NULL-academy rows
-- stay invisible to owners and remain reachable only by super_admin / the
-- owning student.
ALTER TABLE public.secret_keys ALTER COLUMN academy_id       DROP NOT NULL;
ALTER TABLE public.secret_keys ALTER COLUMN academy_class_id DROP NOT NULL;


-- ── RPC ──────────────────────────────────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.generate_student_secret_key(p_user_id uuid)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public          -- gen_random_uuid/uuid_send/get_byte live in pg_catalog
AS $$
DECLARE
  v_caller_role text;
  v_name        text;
  v_father      text;
  v_email       text;
  v_grade       int;
  v_role        text;
  v_name_norm   text;
  v_father_norm text;
  v_local       text;
  v_existing    text;
  v_seg1        text;
  v_seg2        text;
  v_seg3        text;
  v_seg4        text;
  v_key         text;
  v_alphabet    text  := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';  -- excludes 0,1,I,L,O
  v_rand        bytea;
  v_collision   boolean;
  v_attempt     int;
  i             int;
BEGIN
  -- 1. AuthZ — caller must be super_admin (read role via auth.uid()).
  --    Mirrors approve_account. In the SQL editor auth.uid() is NULL → this
  --    raises unless you simulate a JWT (see the test block).
  SELECT role INTO v_caller_role FROM public.users WHERE id = auth.uid();
  IF v_caller_role IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may generate student secret keys'
      USING ERRCODE = '42501';
  END IF;

  -- 2. Load the target student.
  SELECT full_name, father_name, email, grade, role
    INTO v_name, v_father, v_email, v_grade, v_role
  FROM public.users
  WHERE id = p_user_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'User % not found', p_user_id USING ERRCODE = 'P0002';
  END IF;
  IF v_role IS DISTINCT FROM 'student' THEN
    RAISE EXCEPTION 'User % is not an individual student (role=%)', p_user_id, v_role
      USING ERRCODE = '22023';
  END IF;
  IF v_grade IS NULL OR v_grade < 9 OR v_grade > 12 THEN
    RAISE EXCEPTION 'Student % has an invalid grade (%)', p_user_id, v_grade
      USING ERRCODE = '22023';
  END IF;

  -- 3. Idempotency — if a key already exists for this student, return it (dashed).
  SELECT key INTO v_existing
  FROM public.secret_keys
  WHERE student_user_id = p_user_id
  ORDER BY created_at ASC
  LIMIT 1;
  IF v_existing IS NOT NULL THEN
    RETURN regexp_replace(v_existing, '(.{4})(.{4})(.{4})(.{4})', '\1-\2-\3-\4');
  END IF;

  -- 4. Segment 1 from NAME (A-Z only, first 4; pad short names with grade then X).
  v_name_norm := upper(regexp_replace(coalesce(v_name, ''), '[^A-Za-z]', '', 'g'));
  IF length(v_name_norm) >= 4 THEN
    v_seg1 := substr(v_name_norm, 1, 4);
  ELSE
    v_seg1 := substr(v_name_norm || v_grade::text || 'XXXX', 1, 4);
  END IF;

  -- 5. Segment 2 = GR + zero-padded grade.
  v_seg2 := 'GR' || lpad(v_grade::text, 2, '0');

  -- 6. Name-within-grade collision on the Seg1+Seg2 prefix → disambiguate Seg1.
  SELECT EXISTS (
    SELECT 1
    FROM public.secret_keys sk
    JOIN public.users u ON u.id = sk.student_user_id
    WHERE left(sk.key, 8) = v_seg1 || v_seg2
      AND u.grade = v_grade
      AND upper(regexp_replace(coalesce(u.full_name, ''), '[^A-Za-z]', '', 'g')) = v_name_norm
  ) INTO v_collision;

  IF v_collision THEN
    v_father_norm := upper(regexp_replace(coalesce(v_father, ''), '[^A-Za-z]', '', 'g'));
    IF length(v_father_norm) > 0 THEN
      -- father first-2 + name first-2  (Bilal + Ali -> BIAL)
      v_seg1 := substr(substr(v_father_norm, 1, 2) || substr(v_name_norm, 1, 2) || 'XXXX', 1, 4);
    ELSE
      -- fallback: email local-part, normalized
      v_local := upper(regexp_replace(split_part(coalesce(v_email, ''), '@', 1), '[^A-Za-z]', '', 'g'));
      v_seg1  := substr(v_local || 'XXXX', 1, 4);
    END IF;
  END IF;

  -- 7. Random Seg3/Seg4 + full-key uniqueness loop (cap 10). Entropy via
  --    gen_random_uuid() -> 16 random bytes (all pg_catalog; no pgcrypto needed).
  FOR v_attempt IN 1..10 LOOP
    v_rand := uuid_send(gen_random_uuid());   -- 16 random bytes
    v_seg3 := '';
    v_seg4 := '';
    FOR i IN 0..3 LOOP
      v_seg3 := v_seg3 || substr(v_alphabet, 1 + (get_byte(v_rand, i)     % length(v_alphabet)), 1);
      v_seg4 := v_seg4 || substr(v_alphabet, 1 + (get_byte(v_rand, i + 4) % length(v_alphabet)), 1);
    END LOOP;

    v_key := v_seg1 || v_seg2 || v_seg3 || v_seg4;   -- exactly 16 chars

    EXIT WHEN NOT EXISTS (SELECT 1 FROM public.secret_keys WHERE key = v_key);

    IF v_attempt = 10 THEN
      RAISE EXCEPTION 'Could not generate a unique secret key after 10 attempts';
    END IF;
  END LOOP;

  -- 8. Persist (raw 16 chars, no dashes). No academy linkage for individuals.
  INSERT INTO public.secret_keys (key, academy_id, academy_class_id, student_user_id, status)
  VALUES (v_key, NULL, NULL, p_user_id, 'active');

  -- secret_key_auth intentionally NOT written here — see header.

  -- 9. Return the human-readable dashed form (stored value stays raw 16).
  RETURN regexp_replace(v_key, '(.{4})(.{4})(.{4})(.{4})', '\1-\2-\3-\4');
END;
$$;


-- ── GRANT (mirrors approve_account) ──────────────────────────────────────────
REVOKE ALL ON FUNCTION public.generate_student_secret_key(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.generate_student_secret_key(uuid) TO authenticated;


-- ============================================================================
-- ROLLBACK (manual):
--   DROP FUNCTION IF EXISTS public.generate_student_secret_key(uuid);
--   -- Re-tightening NOT NULL is only safe if no academy-less keys exist:
--   -- ALTER TABLE public.secret_keys ALTER COLUMN academy_id       SET NOT NULL;
--   -- ALTER TABLE public.secret_keys ALTER COLUMN academy_class_id SET NOT NULL;
-- ============================================================================
