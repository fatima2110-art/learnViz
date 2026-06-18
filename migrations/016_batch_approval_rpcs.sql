-- ============================================================================
-- 016_batch_approval_rpcs.sql
-- PTB Visual Learning Platform — approve_batch / reject_batch (super_admin)
-- Code Nexus Ltd. | 2026-06-18
-- ----------------------------------------------------------------------------
-- Batch-level mirror of approve_account / reject_account (012/014). A super_admin
-- approves or rejects an entire enrollment batch as a unit:
--
--   approve_batch(p_batch_id):
--     • batch       → approval_status='active', approved_at, approved_by
--     • all students→ approval_status='active' (+ approved_at/by, clear reason)
--     • EACH student→ generate_student_secret_key(...) — the SAME individual key
--                     path. The minted key is then linked back to the academy +
--                     class so the academy owner can see it under the existing
--                     academy_owner_manage_secret_keys RLS policy (which matches
--                     on academy_id; generate_student_secret_key leaves it NULL).
--     • RETURNS (student_id, full_name, secret_key[dashed]) for the admin roster.
--
--   reject_batch(p_batch_id, p_reason):
--     • batch + all its students → approval_status='rejected', rejection_reason.
--     • NO keys generated.
--
-- SECURITY: self-contained super_admin check via auth.uid(), identical in spirit
-- to approve_account. Both are SECURITY DEFINER with SET search_path = public.
-- auth.uid() survives the nested PERFORM into generate_student_secret_key, whose
-- own super_admin gate therefore also passes for the same caller.
--
-- ATOMICITY: a single transaction. generate_student_secret_key is called with
-- PERFORM/INTO and its errors are NOT caught, so any failure rolls the whole
-- batch back — we never leave a half-approved batch or a keyless active student.
-- IDEMPOTENCY: generate_student_secret_key returns the existing key on re-run,
-- so re-approving a batch is safe (no duplicate keys).
-- DEPENDENCIES: 013 (generate_student_secret_key), 015 (enrollment_batches).
-- ============================================================================


-- ── approve_batch(p_batch_id uuid) ───────────────────────────────────────────
CREATE OR REPLACE FUNCTION public.approve_batch(p_batch_id uuid)
RETURNS TABLE (student_id uuid, full_name text, secret_key text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_academy_id uuid;
  v_status     text;
  r            record;
  v_key        text;
BEGIN
  -- 1. AuthZ — caller must be super_admin (read role straight from users).
  IF (SELECT role FROM public.users WHERE id = auth.uid())
       IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may approve enrollment batches'
      USING ERRCODE = '42501';
  END IF;

  -- 2. Load + validate the batch.
  SELECT academy_id, approval_status
    INTO v_academy_id, v_status
  FROM public.enrollment_batches
  WHERE id = p_batch_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enrollment batch % not found', p_batch_id USING ERRCODE = 'P0002';
  END IF;
  IF v_status = 'rejected' THEN
    RAISE EXCEPTION 'Batch % was rejected and cannot be approved', p_batch_id
      USING ERRCODE = '22023';
  END IF;

  -- 3. Flip the batch to active.
  UPDATE public.enrollment_batches
     SET approval_status = 'active',
         approved_at     = NOW(),
         approved_by     = auth.uid(),
         rejection_reason = NULL
   WHERE id = p_batch_id;

  -- 4. Flip every student in the batch to active.
  UPDATE public.users
     SET approval_status  = 'active',
         approved_at      = NOW(),
         approved_by      = auth.uid(),
         rejection_reason = NULL
   WHERE batch_id = p_batch_id
     AND role = 'student';

  -- 5. Mint a key for each student via the SAME individual path, then link the
  --    key to the academy + class so the owner can read it (RLS matches
  --    academy_id). Return the roster for the admin UI.
  FOR r IN
    SELECT u.id AS uid, u.full_name AS name, u.academy_id AS acad, u.academy_class_id AS cls
    FROM public.users u
    WHERE u.batch_id = p_batch_id
      AND u.role = 'student'
    ORDER BY u.full_name ASC
  LOOP
    v_key := public.generate_student_secret_key(r.uid);

    UPDATE public.secret_keys
       SET academy_id       = r.acad,
           academy_class_id = r.cls
     WHERE student_user_id = r.uid;

    student_id := r.uid;
    full_name  := r.name;
    secret_key := v_key;
    RETURN NEXT;
  END LOOP;
END;
$$;


-- ── reject_batch(p_batch_id uuid, p_reason text) ─────────────────────────────
CREATE OR REPLACE FUNCTION public.reject_batch(p_batch_id uuid, p_reason text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_status text;
BEGIN
  IF (SELECT role FROM public.users WHERE id = auth.uid())
       IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may reject enrollment batches'
      USING ERRCODE = '42501';
  END IF;

  SELECT approval_status INTO v_status
  FROM public.enrollment_batches
  WHERE id = p_batch_id;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Enrollment batch % not found', p_batch_id USING ERRCODE = 'P0002';
  END IF;

  UPDATE public.enrollment_batches
     SET approval_status  = 'rejected',
         rejection_reason = p_reason
   WHERE id = p_batch_id;

  UPDATE public.users
     SET approval_status  = 'rejected',
         rejection_reason = p_reason
   WHERE batch_id = p_batch_id
     AND role = 'student';
END;
$$;


-- ── Grants (mirror approve_account / reject_account) ─────────────────────────
REVOKE ALL ON FUNCTION public.approve_batch(uuid)       FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reject_batch(uuid, text)  FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.approve_batch(uuid)      TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_batch(uuid, text) TO authenticated;

NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK (manual):
--   DROP FUNCTION IF EXISTS public.approve_batch(uuid);
--   DROP FUNCTION IF EXISTS public.reject_batch(uuid, text);
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
