-- ============================================================================
-- 012_fix_approval_rpc_role_check.sql
-- PTB Visual Learning Platform — fix approve_account / reject_account auth gate
-- Code Nexus Ltd. | 2026-06-17
-- ----------------------------------------------------------------------------
-- BUG: 011 gated both RPCs with `auth.current_user_role()`, a function that
--      does NOT exist in this database. Every Approve/Reject click therefore
--      raised: "function auth.current_user_role() does not exist", and the
--      UPDATE never ran.
--
-- FIX: replace the phantom helper with a self-contained role lookup against
--      public.users using auth.uid() — exactly what 011's own header comment
--      already claimed it did ("verified as super_admin directly from
--      users.role ... no external helper dependency").
--
-- Why this is safe inside the function body:
--   • auth.uid() IS a real Supabase function (returns the caller's user id).
--   • Both functions are SECURITY DEFINER with `SET search_path = public`, so
--     the SELECT on public.users bypasses RLS — no recursion, no policy needed.
--
-- Signatures, parameter names, return type, grants: UNCHANGED from 011, so the
-- frontend rpc('approve_account'|'reject_account', {...}) calls keep working.
-- CANONICAL COLUMN: public.users.approval_status. Legacy `status` untouched.
-- IDEMPOTENCY: CREATE OR REPLACE (no signature change → no DROP needed).
-- ============================================================================


-- ── approve_account(target_user_id uuid) ─────────────────────────────────────
CREATE OR REPLACE FUNCTION public.approve_account(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- DB-level authorization: read the caller's role straight from users.
  IF (SELECT role FROM public.users WHERE id = auth.uid())
       IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may approve accounts'
      USING ERRCODE = '42501';  -- insufficient_privilege
  END IF;

  UPDATE public.users
     SET approval_status  = 'active',
         rejection_reason = NULL
   WHERE id = target_user_id;

  -- TODO: issue secret key on approval (logic provided separately)
END;
$$;


-- ── reject_account(reason text, target_user_id uuid) ─────────────────────────
CREATE OR REPLACE FUNCTION public.reject_account(reason text, target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF (SELECT role FROM public.users WHERE id = auth.uid())
       IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may reject accounts'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.users
     SET approval_status  = 'rejected',
         rejection_reason = reason
   WHERE id = target_user_id;
END;
$$;


-- ── re-assert grants (no-op if already present) ──────────────────────────────
REVOKE ALL ON FUNCTION public.approve_account(uuid)        FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reject_account(text, uuid)   FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.approve_account(uuid)      TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_account(text, uuid) TO authenticated;


-- ── reload PostgREST schema cache ────────────────────────────────────────────
NOTIFY pgrst, 'reload schema';


-- ============================================================================
-- DONE.
-- ----------------------------------------------------------------------------
-- ROLLBACK: re-running 011 would restore the broken helper, so there is no
-- meaningful rollback. To remove the functions entirely:
--   DROP FUNCTION IF EXISTS public.approve_account(uuid);
--   DROP FUNCTION IF EXISTS public.reject_account(text, uuid);
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
