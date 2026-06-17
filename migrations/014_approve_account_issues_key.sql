-- ============================================================================
-- 014_approve_account_issues_key.sql
-- PTB Visual Learning Platform — wire secret-key issuance into approval
-- Code Nexus Ltd. | 2026-06-17
-- ----------------------------------------------------------------------------
-- On approval of an INDIVIDUAL student, approve_account now also mints their
-- secret key by calling generate_student_secret_key (migration 013).
--
-- SCOPE / SAFETY:
--   • Only role='student' triggers key generation. academy_owner (and any
--     other role) path is byte-for-byte unchanged.
--   • Signature + RETURNS void are UNCHANGED → the frontend rpc() call and
--     ApprovalQueue.jsx keep working with no edits.
--   • Atomic: generate_student_secret_key is called with PERFORM and its
--     errors are NOT caught, so any failure aborts the whole transaction —
--     we never leave an 'active' student without a key.
--   • Idempotent: generate_student_secret_key returns the existing key if one
--     exists, so re-approving an already-keyed student creates no duplicate.
--
-- Does NOT modify: generate_student_secret_key, reject_account, RLS, UI.
-- IDEMPOTENCY: CREATE OR REPLACE, same signature → no DROP required.
-- ============================================================================

CREATE OR REPLACE FUNCTION public.approve_account(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- DB-level authorization: read the CALLER's role straight from users.
  IF (SELECT role FROM public.users WHERE id = auth.uid())
       IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may approve accounts'
      USING ERRCODE = '42501';  -- insufficient_privilege
  END IF;

  -- Flip the target to active (unchanged behaviour).
  UPDATE public.users
     SET approval_status  = 'active',
         rejection_reason = NULL
   WHERE id = target_user_id;

  -- Issue the secret key for INDIVIDUAL students only. Academy owners (and any
  -- other role) are intentionally skipped. generate_student_secret_key is
  -- idempotent (no duplicate on re-approval) and runs in this same transaction,
  -- so if it raises, the UPDATE above rolls back with it.
  IF (SELECT role FROM public.users WHERE id = target_user_id) = 'student' THEN
    PERFORM public.generate_student_secret_key(target_user_id);
  END IF;
END;
$$;

-- Grant unchanged from 012; re-assert to be safe (no-op if already present).
REVOKE ALL ON FUNCTION public.approve_account(uuid) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.approve_account(uuid) TO authenticated;

NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- ROLLBACK (manual): re-run migration 012 to restore the no-key version.
-- ============================================================================
