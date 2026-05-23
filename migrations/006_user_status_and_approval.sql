-- ============================================================================
-- 006_user_status_and_approval.sql
-- PTB Visual Learning Platform — Individual student approval workflow
-- Code Nexus Ltd. | 2026-05-23
-- ----------------------------------------------------------------------------
-- Adds an account-level approval gate for individual (non-academy) students:
--   • New column users.status ∈ ('pending_approval', 'active', 'suspended')
--   • Audit columns approved_at / approved_by / rejection_reason
--   • New column users.grade (9–12) — set at signup, used by future class routing
--
-- Behavioral contract:
--   • Academy-bound students bypass this gate — their account is created by the
--     login-with-secret-key flow with status='active' (academies have already
--     pre-paid / pre-approved their cohort).
--   • Individual self-signups land at status='pending_approval'. A super_admin
--     flips them to 'active' from the admin panel (UI shipped in a later step).
--   • Existing rows are back-filled to 'active' so nobody is locked out.
--
-- RLS strategy:
--   A new helper is_active_user() returns true iff the caller's row has
--   status='active'. We OR this into the existing self-access policies on
--   subscriptions, user_progress, and analytics_events so that a pending user
--   can still SELECT their own users row (needed by the /student/pending screen
--   to poll for approval) but cannot read anything else they would normally
--   have access to as a student.
--
--   We deliberately do NOT add the active gate to:
--     • public.users          — pending users must see their own row to poll.
--     • subjects/chapters/topics — public read regardless of auth state.
--   super_admin's `is_admin()` policies are untouched and continue to bypass.
--
-- DEPENDENCIES: db/01_schema.sql, 001_roles_and_academies.sql
-- IDEMPOTENCY: guarded with IF NOT EXISTS, DROP IF EXISTS, and DO blocks.
-- ============================================================================


-- ============================================================================
-- 1. NEW COLUMNS ON users
-- ============================================================================

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS status            TEXT,
  ADD COLUMN IF NOT EXISTS approved_at       TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS approved_by       UUID,
  ADD COLUMN IF NOT EXISTS rejection_reason  TEXT,
  ADD COLUMN IF NOT EXISTS grade             INTEGER,
  ADD COLUMN IF NOT EXISTS city              TEXT;

-- approved_by → users.id (SET NULL on delete so an approver leaving the org
-- doesn't cascade-delete every student row they ever approved).
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_approved_by_fkey'
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_approved_by_fkey
      FOREIGN KEY (approved_by) REFERENCES public.users(id) ON DELETE SET NULL;
  END IF;
END $$;


-- ============================================================================
-- 2. BACKFILL EXISTING ROWS BEFORE ADDING CONSTRAINTS
-- ============================================================================
-- Everyone who already has an account predates the approval gate; treat them
-- as active. Without this, the NOT NULL + CHECK below would fail on legacy
-- rows where status IS NULL.

UPDATE public.users SET status = 'active' WHERE status IS NULL;


-- ============================================================================
-- 3. DEFAULT + NOT NULL + CHECK
-- ============================================================================

ALTER TABLE public.users
  ALTER COLUMN status SET DEFAULT 'active';

ALTER TABLE public.users
  ALTER COLUMN status SET NOT NULL;

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_status_check;
ALTER TABLE public.users
  ADD  CONSTRAINT users_status_check
  CHECK (status IN ('pending_approval', 'active', 'suspended'));

ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_grade_check;
ALTER TABLE public.users
  ADD  CONSTRAINT users_grade_check
  CHECK (grade IS NULL OR grade BETWEEN 9 AND 12);


-- ============================================================================
-- 4. INDEXES
-- ============================================================================

CREATE INDEX IF NOT EXISTS idx_users_status ON public.users(status);
CREATE INDEX IF NOT EXISTS idx_users_grade  ON public.users(grade);


-- ============================================================================
-- 5. HELPER FUNCTION — is_active_user()
-- ============================================================================
-- Used by RLS policies to gate access for pending/suspended accounts.
-- SECURITY DEFINER bypasses RLS on the users table, preventing the
-- recursion problem where a policy on users calls a function that reads users.

CREATE OR REPLACE FUNCTION public.is_active_user()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.users
    WHERE id     = auth.uid()
      AND status = 'active'
  );
$$;

REVOKE ALL    ON FUNCTION public.is_active_user() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_active_user() TO authenticated, anon;


-- ============================================================================
-- 6. RLS — gate student data behind is_active_user()
-- ============================================================================
-- Pending users keep self-SELECT on public.users (policy student_own_data in
-- 01_schema.sql is unchanged) so the /student/pending screen can poll.
-- The four policies below ensure they can't reach any other row of theirs.

-- ── subscriptions ───────────────────────────────────────────────────────────
DROP POLICY IF EXISTS student_own_subs ON public.subscriptions;
CREATE POLICY student_own_subs
  ON public.subscriptions
  FOR SELECT
  USING (
    auth.uid() = user_id
    AND public.is_active_user()
  );


-- ── user_progress ───────────────────────────────────────────────────────────
DROP POLICY IF EXISTS student_own_progress ON public.user_progress;
CREATE POLICY student_own_progress
  ON public.user_progress
  FOR ALL
  USING (
    auth.uid() = user_id
    AND public.is_active_user()
  )
  WITH CHECK (
    auth.uid() = user_id
    AND public.is_active_user()
  );


-- ── analytics_events ────────────────────────────────────────────────────────
DROP POLICY IF EXISTS student_own_analytics_select ON public.analytics_events;
CREATE POLICY student_own_analytics_select
  ON public.analytics_events
  FOR SELECT
  USING (
    auth.uid() = user_id
    AND public.is_active_user()
  );

DROP POLICY IF EXISTS student_own_analytics_insert ON public.analytics_events;
CREATE POLICY student_own_analytics_insert
  ON public.analytics_events
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id
    AND public.is_active_user()
  );


-- ============================================================================
-- DONE — next migration:
--   007_admin_approval_actions.sql  (SECURITY DEFINER RPC for super_admin to
--                                    approve / reject pending students with
--                                    an audit row in admin_actions)
-- ============================================================================
