-- ============================================================================
-- 005_simplify_academy_status.sql
-- PTB Visual Learning Platform — Simplify academy status + academy self-signup
-- Code Nexus Ltd. | 2026-05-23
-- ----------------------------------------------------------------------------
-- Changes:
--   1. Rename academies.approval_status → status
--   2. Collapse 4-value enum to 2: 'active' | 'suspended'
--   3. Add suspension_reason (TEXT, nullable), suspended_at (TIMESTAMPTZ, nullable)
--   4. Add city (TEXT, nullable), description (TEXT, nullable)  — needed for signup
--   5. Recreate index after column rename
--   6. Add INSERT policy on academies for academy_owner self-signup
--
-- Data migration:
--   'pending'  → 'active'    (unreviewed = admit; no approval gate)
--   'approved' → 'active'
--   'rejected' → 'suspended'
--   'suspended' stays 'suspended'
--
-- RLS NOTE — policies from 003_rls_multi_tenant.sql do NOT reference the
-- approval_status column name in their USING / WITH CHECK expressions, so no
-- policy SQL changes are required. This file adds only the missing INSERT
-- policy that the academy self-signup flow needs.
--
-- IDEMPOTENCY: guarded DO blocks + IF NOT EXISTS / IF EXISTS. Safe to re-run.
-- DEPENDENCIES: 001_roles_and_academies.sql, 003_rls_multi_tenant.sql
-- ============================================================================


-- ============================================================================
-- 1. RENAME + SIMPLIFY STATUS COLUMN
-- ============================================================================

-- 1a. Drop the old CHECK constraint (named by Postgres after table+column).
--     We must do this before updating values, because 'active' / 'suspended'
--     aren't in the old ('pending','approved','rejected','suspended') set.
--     Strictly speaking both sets share 'suspended', but the UPDATE below
--     produces 'active' which the old constraint would reject.
ALTER TABLE public.academies
  DROP CONSTRAINT IF EXISTS academies_approval_status_check;

-- 1b. Rename the column.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public'
      AND table_name   = 'academies'
      AND column_name  = 'approval_status'
  ) THEN
    ALTER TABLE public.academies RENAME COLUMN approval_status TO status;
  END IF;
END $$;

-- 1c. Migrate existing data BEFORE adding the new constraint.
UPDATE public.academies SET status = 'active'    WHERE status IN ('pending', 'approved');
UPDATE public.academies SET status = 'suspended'  WHERE status = 'rejected';
-- rows already 'suspended' need no change

-- 1d. Add the simplified constraint.
ALTER TABLE public.academies
  DROP CONSTRAINT IF EXISTS academies_status_check;
ALTER TABLE public.academies
  ADD  CONSTRAINT academies_status_check
  CHECK (status IN ('active', 'suspended'));

-- 1e. Change the column default so new rows are 'active' automatically.
ALTER TABLE public.academies
  ALTER COLUMN status SET DEFAULT 'active';


-- ============================================================================
-- 2. ADD SUSPENSION + SIGNUP COLUMNS
-- ============================================================================

ALTER TABLE public.academies
  ADD COLUMN IF NOT EXISTS suspension_reason  TEXT,
  ADD COLUMN IF NOT EXISTS suspended_at       TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS city               TEXT,
  ADD COLUMN IF NOT EXISTS description        TEXT;


-- ============================================================================
-- 3. REPAIR INDEX
-- ============================================================================
-- The index from 001 was created as:
--   CREATE INDEX IF NOT EXISTS idx_academies_status ON public.academies(approval_status);
-- PostgreSQL automatically tracks the rename, so the index is still valid,
-- but to avoid any catalog confusion we drop + recreate with the clean name.

DROP INDEX IF EXISTS idx_academies_status;
CREATE INDEX IF NOT EXISTS idx_academies_status ON public.academies(status);


-- ============================================================================
-- 4. RLS — ADD INSERT POLICY FOR ACADEMY SELF-SIGNUP
-- ============================================================================
-- The academy_owner INSERT policy is missing from 003 because at that point
-- academies were only created by super_admin. Now academy_owners create their
-- own record during signup. The policy constrains:
--   • owner_user_id must equal the calling user (can't create for someone else)
--   • status must be 'active' (owner cannot sign up as suspended)
-- The super_admin INSERT path is already covered by super_admin_full_access_academies.

DROP POLICY IF EXISTS academy_owner_insert_own ON public.academies;
CREATE POLICY academy_owner_insert_own
  ON public.academies
  FOR INSERT
  WITH CHECK (
    owner_user_id = auth.uid()
    AND status    = 'active'
  );


-- ============================================================================
-- DONE — next migration:
--   006_secret_key_provisioning.sql  (atomic helper to create a student
--                                     auth.users row + secret_key_auth row;
--                                     called by the academy_owner dashboard)
-- ============================================================================
