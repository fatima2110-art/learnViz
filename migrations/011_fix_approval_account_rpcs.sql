-- ============================================================================
-- 011_fix_approval_account_rpcs.sql
-- PTB Visual Learning Platform — approve_account / reject_account RPCs
-- Code Nexus Ltd. | 2026-06-16
-- ----------------------------------------------------------------------------
-- Fixes: "Could not find the function public.approve_account(target_user_id)"
--        "Could not find the function public.reject_account(reason, target_user_id)"
--
-- Creates the two RPCs the super_admin dashboard already calls, with the EXACT
-- signatures and parameter NAMES PostgREST matches against (matched by name —
-- do NOT rename or reorder):
--   • public.approve_account(target_user_id uuid)
--   • public.reject_account(reason text, target_user_id uuid)
--
-- Both are SECURITY DEFINER and verify the caller is super_admin INSIDE the
-- function via auth.current_user_role() — UI checks are not trusted.
--
-- CANONICAL COLUMN: public.users.approval_status
--   CHECK already allows ('pending_payment','active','rejected') — NOT modified.
--   The legacy `status` column is dead and is deliberately left untouched.
--
-- SCOPE: these two functions only. No constraint, RLS, role, `status`, or
-- secret_keys change (beyond the TODO comment).
-- IDEMPOTENCY: DROP IF EXISTS + CREATE OR REPLACE. Safe to re-run.
-- ============================================================================


-- ── Step 1 — drop any prior versions / overloads ─────────────────────────────
-- Argument-type list is part of a function's identity, so (uuid,text) and
-- (text,uuid) are DIFFERENT functions. Drop every shape we might have shipped
-- so only the canonical signatures below remain and PostgREST isn't ambiguous.
DROP FUNCTION IF EXISTS public.approve_account(uuid);
DROP FUNCTION IF EXISTS public.reject_account(text, uuid);
DROP FUNCTION IF EXISTS public.reject_account(uuid, text);


-- ── Step 2 — approve_account(target_user_id uuid) ────────────────────────────
CREATE OR REPLACE FUNCTION public.approve_account(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- DB-level authorization: trust the database, not the UI.
  IF auth.current_user_role() IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may approve accounts'
      USING ERRCODE = '42501';  -- insufficient_privilege
  END IF;

  -- Operate ONLY on approval_status. Works for academy_owner and student rows
  -- alike — both live in public.users and are matched by id.
  UPDATE public.users
     SET approval_status  = 'active',
         rejection_reason = NULL
   WHERE id = target_user_id;

  -- TODO: issue secret key on approval (logic provided separately)
END;
$$;


-- ── Step 3 — reject_account(reason text, target_user_id uuid) ────────────────
-- Param order matches what the dashboard sends: reject_account(reason, target_user_id).
CREATE OR REPLACE FUNCTION public.reject_account(reason text, target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF auth.current_user_role() IS DISTINCT FROM 'super_admin' THEN
    RAISE EXCEPTION 'Only super_admin may reject accounts'
      USING ERRCODE = '42501';
  END IF;

  UPDATE public.users
     SET approval_status  = 'rejected',
         rejection_reason = reason
   WHERE id = target_user_id;
END;
$$;


-- ── Step 4 — execution grants ────────────────────────────────────────────────
-- The in-function role gate is the real restriction; expose to authenticated.
REVOKE ALL ON FUNCTION public.approve_account(uuid)        FROM PUBLIC;
REVOKE ALL ON FUNCTION public.reject_account(text, uuid)   FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.approve_account(uuid)      TO authenticated;
GRANT EXECUTE ON FUNCTION public.reject_account(text, uuid) TO authenticated;


-- ── Step 5 — reload PostgREST schema cache so the error clears ───────────────
NOTIFY pgrst, 'reload schema';


-- ── Step 6 — confirm both functions now exist with the right signatures ──────
-- Expected:
--   approve_account | target_user_id uuid
--   reject_account  | reason text, target_user_id uuid
SELECT proname, pg_get_function_identity_arguments(oid)
  FROM pg_proc
 WHERE proname IN ('approve_account', 'reject_account');


-- ============================================================================
-- DONE.
-- ----------------------------------------------------------------------------
-- ROLLBACK (manual):
--   DROP FUNCTION IF EXISTS public.approve_account(uuid);
--   DROP FUNCTION IF EXISTS public.reject_account(text, uuid);
--   NOTIFY pgrst, 'reload schema';
-- ============================================================================
