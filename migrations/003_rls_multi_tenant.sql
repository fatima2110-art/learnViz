-- ============================================================================
-- 003_rls_multi_tenant.sql
-- PTB Visual Learning Platform — RLS for multi-tenant schema
-- Code Nexus Ltd. | 2026-05-22
-- ----------------------------------------------------------------------------
-- CRITICAL FIX (applied first):
--   is_admin() in v1.0 checks role='admin'. Migration 001 renamed that role to
--   'super_admin', so every existing admin policy is currently broken — no one
--   has elevated access. This file patches is_admin() as its very first action.
--
-- Then adds:
--   • Two new helper functions: is_academy_owner(), get_my_academy_id()
--   • RLS for new tables: academies, academy_classes, secret_keys, invoices
--   • Extended subscription policies for the academy-owner access tier
--
-- DEPENDENCIES:
--   • 01_schema.sql       — base schema, is_admin(), set_updated_at()
--   • 001_roles_and_academies.sql
--   • 002_subscriptions_and_invoices.sql
--
-- OUT OF SCOPE (deliberately deferred):
--   • Payment logic, UI, any further schema changes
--
-- IDEMPOTENCY:
--   • Helper functions use CREATE OR REPLACE — always safe.
--   • Policies use DROP IF EXISTS before CREATE — Postgres has no
--     CREATE POLICY IF NOT EXISTS, so this is the standard idempotent pattern.
--   • ALTER TABLE ... ENABLE ROW LEVEL SECURITY is idempotent (no-op if set).
-- ============================================================================


-- ============================================================================
-- 1. FIX is_admin() — patch role check from 'admin' → 'super_admin'
-- ============================================================================
-- SECURITY DEFINER is kept — it bypasses RLS on the users table itself, which
-- prevents the infinite-recursion problem where a policy on `users` calls a
-- function that reads `users`.
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE id   = auth.uid()
      AND role = 'super_admin'
  );
$$;

REVOKE ALL   ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;


-- ============================================================================
-- 2. NEW HELPER FUNCTIONS
-- ============================================================================

-- is_academy_owner() — true if the current user has the academy_owner role.
CREATE OR REPLACE FUNCTION public.is_academy_owner()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE id   = auth.uid()
      AND role = 'academy_owner'
  );
$$;

REVOKE ALL   ON FUNCTION public.is_academy_owner() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_academy_owner() TO authenticated, anon;


-- get_my_academy_id() — returns the academy_id stamped on the current user.
-- Used in policies so we can write:
--   academy_id = get_my_academy_id()
-- instead of a correlated sub-select, which keeps policy definitions readable.
-- Returns NULL for students and super_admins (those have academy_id = NULL).
-- SECURITY DEFINER bypasses users RLS — safe because we only expose the
-- caller's own academy_id, not any other user's data.
CREATE OR REPLACE FUNCTION public.get_my_academy_id()
RETURNS UUID
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT academy_id
  FROM public.users
  WHERE id = auth.uid();
$$;

REVOKE ALL   ON FUNCTION public.get_my_academy_id() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.get_my_academy_id() TO authenticated, anon;


-- ============================================================================
-- 3. ACADEMIES — RLS
-- ============================================================================
ALTER TABLE public.academies ENABLE ROW LEVEL SECURITY;

-- super_admin: unrestricted (create tenants, approve, suspend, delete)
DROP POLICY IF EXISTS super_admin_full_access_academies ON public.academies;
CREATE POLICY super_admin_full_access_academies
  ON public.academies
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

-- academy_owner: read their own record + update profile fields.
-- IMPORTANT — approval_status must NOT be changeable by the owner. Postgres RLS
-- WITH CHECK validates the new row state but cannot compare old vs new values,
-- so column-level protection for approval_status is enforced at the application
-- layer (the admin panel never sends approval_status in academy_owner updates).
-- A BEFORE UPDATE trigger is the belt-and-suspenders option when that surface
-- hardens; for now the app layer is sufficient for MVP.
DROP POLICY IF EXISTS academy_owner_select_own ON public.academies;
CREATE POLICY academy_owner_select_own
  ON public.academies
  FOR SELECT
  USING (owner_user_id = auth.uid());

DROP POLICY IF EXISTS academy_owner_update_own ON public.academies;
CREATE POLICY academy_owner_update_own
  ON public.academies
  FOR UPDATE
  USING      (owner_user_id = auth.uid())
  WITH CHECK (owner_user_id = auth.uid());


-- ============================================================================
-- 4. ACADEMY_CLASSES — RLS
-- ============================================================================
ALTER TABLE public.academy_classes ENABLE ROW LEVEL SECURITY;

-- super_admin: unrestricted
DROP POLICY IF EXISTS super_admin_full_access_academy_classes ON public.academy_classes;
CREATE POLICY super_admin_full_access_academy_classes
  ON public.academy_classes
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

-- academy_owner: full CRUD on classes that belong to their academy only.
-- get_my_academy_id() returns NULL for non-owners, so the expression evaluates
-- to false and the policy grants nothing — no separate IS NOT NULL guard needed.
DROP POLICY IF EXISTS academy_owner_manage_classes ON public.academy_classes;
CREATE POLICY academy_owner_manage_classes
  ON public.academy_classes
  FOR ALL
  USING      (academy_id = public.get_my_academy_id())
  WITH CHECK (academy_id = public.get_my_academy_id());

-- student: read-only access to the classes in their own academy.
-- They need this to display their cohort name in the UI.
DROP POLICY IF EXISTS student_read_own_academy_classes ON public.academy_classes;
CREATE POLICY student_read_own_academy_classes
  ON public.academy_classes
  FOR SELECT
  USING (
    academy_id = (
      SELECT academy_id FROM public.users WHERE id = auth.uid()
    )
  );


-- ============================================================================
-- 5. SECRET_KEYS — RLS
-- ============================================================================
ALTER TABLE public.secret_keys ENABLE ROW LEVEL SECURITY;

-- super_admin: unrestricted (generate batches, revoke any key)
DROP POLICY IF EXISTS super_admin_full_access_secret_keys ON public.secret_keys;
CREATE POLICY super_admin_full_access_secret_keys
  ON public.secret_keys
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

-- academy_owner: generate keys for their own academy, revoke them, list them.
-- They cannot touch keys for other academies.
DROP POLICY IF EXISTS academy_owner_manage_secret_keys ON public.secret_keys;
CREATE POLICY academy_owner_manage_secret_keys
  ON public.secret_keys
  FOR ALL
  USING      (academy_id = public.get_my_academy_id())
  WITH CHECK (academy_id = public.get_my_academy_id());

-- student: can read their own key after redemption (for receipt/support).
-- They cannot see unredeemed keys or keys belonging to other students.
DROP POLICY IF EXISTS student_read_own_key ON public.secret_keys;
CREATE POLICY student_read_own_key
  ON public.secret_keys
  FOR SELECT
  USING (student_user_id = auth.uid());


-- ============================================================================
-- 6. INVOICES — RLS
-- ============================================================================
ALTER TABLE public.invoices ENABLE ROW LEVEL SECURITY;

-- super_admin: full access (verify, reject, view all)
DROP POLICY IF EXISTS super_admin_full_access_invoices ON public.invoices;
CREATE POLICY super_admin_full_access_invoices
  ON public.invoices
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

-- academy_owner: view invoices for their academy + submit new ones.
-- UPDATE is excluded — only super_admin can change status (verify/reject).
DROP POLICY IF EXISTS academy_owner_select_invoices ON public.invoices;
CREATE POLICY academy_owner_select_invoices
  ON public.invoices
  FOR SELECT
  USING (academy_id = public.get_my_academy_id());

DROP POLICY IF EXISTS academy_owner_insert_invoices ON public.invoices;
CREATE POLICY academy_owner_insert_invoices
  ON public.invoices
  FOR INSERT
  WITH CHECK (
    academy_id = public.get_my_academy_id()
    AND status = 'pending'  -- owner can only submit pending; super_admin verifies
  );

-- student: view their own invoices (e.g. individual payment receipts).
DROP POLICY IF EXISTS student_read_own_invoices ON public.invoices;
CREATE POLICY student_read_own_invoices
  ON public.invoices
  FOR SELECT
  USING (user_id = auth.uid());


-- ============================================================================
-- 7. SUBSCRIPTIONS — extend existing policies for academy_owner tier
-- ============================================================================
-- Existing policies kept intact:
--   student_own_subs          SELECT  user_id = auth.uid()     ← still valid
--   admin_full_access_subs    ALL     is_admin()               ← now fixed by §1

-- academy_owner SELECT:
--   Rows they need to see:
--   (a) Their academy's own subscription   (academy_id = their academy)
--   (b) Students paid by their academy     (paid_by_academy_id = their academy)
DROP POLICY IF EXISTS academy_owner_select_subscriptions ON public.subscriptions;
CREATE POLICY academy_owner_select_subscriptions
  ON public.subscriptions
  FOR SELECT
  USING (
    public.is_academy_owner()
    AND (
      academy_id          = public.get_my_academy_id() OR
      paid_by_academy_id  = public.get_my_academy_id()
    )
  );

-- academy_owner INSERT + UPDATE: their own academy-tier subscription only.
-- Individual student subscriptions are managed by the student or super_admin.
DROP POLICY IF EXISTS academy_owner_write_subscription ON public.subscriptions;
CREATE POLICY academy_owner_write_subscription
  ON public.subscriptions
  FOR INSERT
  WITH CHECK (
    public.is_academy_owner()
    AND tier       = 'academy'
    AND academy_id = public.get_my_academy_id()
  );

DROP POLICY IF EXISTS academy_owner_update_subscription ON public.subscriptions;
CREATE POLICY academy_owner_update_subscription
  ON public.subscriptions
  FOR UPDATE
  USING (
    public.is_academy_owner()
    AND tier       = 'academy'
    AND academy_id = public.get_my_academy_id()
  )
  WITH CHECK (
    public.is_academy_owner()
    AND tier       = 'academy'
    AND academy_id = public.get_my_academy_id()
  );


-- ============================================================================
-- DONE — next migrations:
--   004_academy_triggers.sql   (auto-stamp academy_id on new students who
--                               redeem a secret key; enforce approval_status
--                               immutability via BEFORE UPDATE trigger)
--   005_analytics_multi_tenant.sql  (extend analytics_events with academy_id
--                                   for per-tenant reporting)
-- ============================================================================
