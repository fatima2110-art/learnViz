-- ============================================================================
-- 015_enrollment_batches.sql
-- PTB Visual Learning Platform — Academy lump-sum enrollment batches
-- Code Nexus Ltd. | 2026-06-18
-- ----------------------------------------------------------------------------
-- An academy student is an INDIVIDUAL student that the academy OWNER enrolls on
-- the student's behalf, using the student's REAL email. The only structural
-- difference from the individual flow is that students are grouped into a BATCH:
--   • ONE payment screenshot covers the whole batch.
--   • A super_admin approves/rejects the batch AS A UNIT — every student in it
--     flips to approval_status='active' together and every secret key is minted
--     at once (via the SAME generate_student_secret_key path individuals use).
--
-- This migration is ADDITIVE only:
--   1. users.age              — collected on the enrollment form (nullable).
--   2. users.batch_id         — links an academy-enrolled student to its batch.
--                               Individual students keep batch_id = NULL.
--   3. enrollment_batches     — one row per (owner submission = payment proof =
--                               approval decision).
--   4. Indexes on the two new FK-ish columns.
--   5. RLS:  super_admin full access + academy_owner SELECT-own on
--            enrollment_batches; a NEW academy_owner SELECT policy on
--            public.users so an owner can list THEIR OWN students (needed by the
--            "My Students" table). No existing policy is weakened.
--
-- CANONICAL approval column reused verbatim: approval_status
--   ∈ ('pending_payment','active','rejected'). Legacy `status` is NOT a gate.
--
-- IDEMPOTENCY: IF NOT EXISTS / DROP POLICY IF EXISTS / guarded DO blocks.
-- DEPENDENCIES: 001 (academies, users.academy_id), 003 (get_my_academy_id,
--               is_academy_owner, is_admin), 006 (users.grade/status/approved_*),
--               008 (users.approval_status).
-- ============================================================================


-- ============================================================================
-- 1. USERS — new columns: age + batch_id
-- ============================================================================

ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS age      INTEGER,
  ADD COLUMN IF NOT EXISTS batch_id UUID;

-- Loose sanity bound on age (students are class 9–12, but keep it forgiving).
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_age_check;
ALTER TABLE public.users
  ADD  CONSTRAINT users_age_check
  CHECK (age IS NULL OR age BETWEEN 5 AND 120);


-- ============================================================================
-- 2. ENROLLMENT_BATCHES — one row per owner submission
-- ----------------------------------------------------------------------------
-- ON DELETE choices:
--   academy_id  → academies.id : CASCADE  (a batch is meaningless without its
--                                          tenant; matches secret_keys/classes).
--   created_by  → users.id     : SET NULL (preserve the batch audit row even if
--                                          the owner account is later purged).
--   approved_by → users.id     : SET NULL (same reasoning for the approver).
-- approval_status reuses the unified 3-value set so the super_admin queue can
-- filter on 'pending_payment' exactly like individual students.
-- ============================================================================
CREATE TABLE IF NOT EXISTS public.enrollment_batches (
  id                 UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  academy_id         UUID        NOT NULL REFERENCES public.academies(id) ON DELETE CASCADE,
  created_by         UUID                 REFERENCES public.users(id)     ON DELETE SET NULL,
  payment_proof_path TEXT        NOT NULL,
  approval_status    TEXT        NOT NULL DEFAULT 'pending_payment'
                                 CHECK (approval_status IN ('pending_payment','active','rejected')),
  student_count      INTEGER     NOT NULL DEFAULT 0 CHECK (student_count >= 0),
  rejection_reason   TEXT,
  approved_at        TIMESTAMPTZ,
  approved_by        UUID                 REFERENCES public.users(id)     ON DELETE SET NULL,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 3. USERS.batch_id FK (deferred until enrollment_batches exists)
-- ----------------------------------------------------------------------------
-- ON DELETE SET NULL: deleting a batch must not cascade-delete the students; it
-- just unlinks them (an academy-enrolled student is still a real account).
-- ============================================================================
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_batch_id_fkey'
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_batch_id_fkey
      FOREIGN KEY (batch_id) REFERENCES public.enrollment_batches(id) ON DELETE SET NULL;
  END IF;
END $$;


-- ============================================================================
-- 4. INDEXES
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_users_batch_id              ON public.users(batch_id);
CREATE INDEX IF NOT EXISTS idx_enrollment_batches_academy  ON public.enrollment_batches(academy_id);
CREATE INDEX IF NOT EXISTS idx_enrollment_batches_status   ON public.enrollment_batches(approval_status);


-- ============================================================================
-- 5. RLS — enrollment_batches
-- ----------------------------------------------------------------------------
-- Writes (create batch, approve, reject) happen via the service-role edge
-- function and SECURITY DEFINER RPCs, which bypass RLS — so owners get SELECT
-- only here (they must never be able to flip their own batch to 'active').
-- ============================================================================
ALTER TABLE public.enrollment_batches ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS super_admin_full_access_enrollment_batches ON public.enrollment_batches;
CREATE POLICY super_admin_full_access_enrollment_batches
  ON public.enrollment_batches
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

-- academy_owner: read ONLY their own academy's batches. get_my_academy_id()
-- returns NULL for non-owners, so this grants nothing outside the tenant.
DROP POLICY IF EXISTS academy_owner_select_enrollment_batches ON public.enrollment_batches;
CREATE POLICY academy_owner_select_enrollment_batches
  ON public.enrollment_batches
  FOR SELECT
  USING (
    public.is_academy_owner()
    AND academy_id = public.get_my_academy_id()
  );


-- ============================================================================
-- 6. RLS — academy_owner may SELECT their OWN students on public.users
-- ----------------------------------------------------------------------------
-- ADDITIVE: existing users policies (student_own_data, admin_full_access_users)
-- are untouched. The is_academy_owner() guard is essential — without it a
-- student (who also carries an academy_id) would match `academy_id =
-- get_my_academy_id()` and could read every classmate's row. With the guard the
-- expression is false for students, so they see only their own row as before.
-- ============================================================================
DROP POLICY IF EXISTS academy_owner_select_students ON public.users;
CREATE POLICY academy_owner_select_students
  ON public.users
  FOR SELECT
  USING (
    public.is_academy_owner()
    AND role = 'student'
    AND academy_id = public.get_my_academy_id()
  );


NOTIFY pgrst, 'reload schema';

-- ============================================================================
-- DONE — next: 016_batch_approval_rpcs.sql (approve_batch / reject_batch).
-- ----------------------------------------------------------------------------
-- ROLLBACK (manual):
--   BEGIN;
--     DROP POLICY IF EXISTS academy_owner_select_students            ON public.users;
--     DROP POLICY IF EXISTS academy_owner_select_enrollment_batches  ON public.enrollment_batches;
--     DROP POLICY IF EXISTS super_admin_full_access_enrollment_batches ON public.enrollment_batches;
--     ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_batch_id_fkey;
--     DROP INDEX IF EXISTS idx_users_batch_id;
--     DROP INDEX IF EXISTS idx_enrollment_batches_academy;
--     DROP INDEX IF EXISTS idx_enrollment_batches_status;
--     DROP TABLE IF EXISTS public.enrollment_batches;
--     ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_age_check;
--     ALTER TABLE public.users DROP COLUMN IF EXISTS batch_id;
--     ALTER TABLE public.users DROP COLUMN IF EXISTS age;
--   COMMIT;
-- ============================================================================
