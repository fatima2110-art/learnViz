-- ============================================================================
-- 008_unified_approval_status.sql
-- PTB Visual Learning Platform — Unified payment-approval gate
-- Code Nexus Ltd. | 2026-06-16
-- ----------------------------------------------------------------------------
-- Introduces a SINGLE, unified account-approval status shared by both
-- academy_owner accounts and individual student accounts:
--
--     approval_status ∈ ('pending_payment', 'active', 'rejected')
--     DEFAULT 'pending_payment'   (applies to NEW signups only)
--
-- This is a NEW column, deliberately separate from the existing operational
-- `status` column (which carries the active/suspended lifecycle and is wired
-- into RLS via is_active_user()). We do NOT touch `status`, roles, RLS, or the
-- secret_keys / secret_key_auth flow — only additive schema changes here.
--
-- BEHAVIORAL CHANGE: previously academies went `status='active'` immediately on
-- signup (migration 005). With this gate, new academies AND new individual
-- students now land at approval_status='pending_payment' and must be reviewed.
-- Existing rows are back-filled to 'active' — we do NOT migrate live accounts
-- backwards into a pending state.
--
-- New supporting columns:
--   • rejection_reason         TEXT  — why an account was rejected (already
--                                       exists on users; added to academies)
--   • payment_screenshot_path  TEXT  — Supabase Storage object PATH of the
--                                       uploaded payment proof (NOT a public URL)
--
-- IDEMPOTENCY: every statement uses IF NOT EXISTS / DROP IF EXISTS / guarded
-- DO blocks. Safe to re-run on a partially-applied database.
-- DEPENDENCIES: db/01_schema.sql, 001_roles_and_academies.sql,
--               005_simplify_academy_status.sql, 006_user_status_and_approval.sql
-- ============================================================================


-- ============================================================================
-- 1. USERS — add approval_status + payment columns
--    (covers BOTH academy_owner and individual student rows)
-- ============================================================================

-- 1a. Add the columns. rejection_reason already exists from 006; IF NOT EXISTS
--     makes that a harmless no-op while still self-documenting intent here.
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS approval_status         TEXT,
  ADD COLUMN IF NOT EXISTS rejection_reason        TEXT,
  ADD COLUMN IF NOT EXISTS payment_screenshot_path TEXT;

-- 1b. Back-fill existing rows to 'active' BEFORE adding NOT NULL + CHECK.
--     Legacy accounts predate the payment gate; do not push them backwards.
UPDATE public.users SET approval_status = 'active' WHERE approval_status IS NULL;

-- 1c. Default for NEW signups, then enforce NOT NULL.
ALTER TABLE public.users
  ALTER COLUMN approval_status SET DEFAULT 'pending_payment';
ALTER TABLE public.users
  ALTER COLUMN approval_status SET NOT NULL;

-- 1d. Constrain to the unified 3-value set.
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_approval_status_check;
ALTER TABLE public.users
  ADD  CONSTRAINT users_approval_status_check
  CHECK (approval_status IN ('pending_payment', 'active', 'rejected'));


-- ============================================================================
-- 2. ACADEMIES — add the SAME unified approval_status + payment columns
-- ============================================================================

-- 2a. Add the columns (academies has no rejection_reason yet — it only had
--     suspension_reason from 005, which is a separate concern).
ALTER TABLE public.academies
  ADD COLUMN IF NOT EXISTS approval_status         TEXT,
  ADD COLUMN IF NOT EXISTS rejection_reason        TEXT,
  ADD COLUMN IF NOT EXISTS payment_screenshot_path TEXT;

-- 2b. Back-fill existing academies to 'active' (do NOT migrate live tenants
--     backwards into pending_payment).
UPDATE public.academies SET approval_status = 'active' WHERE approval_status IS NULL;

-- 2c. Default for NEW signups = 'pending_payment', then enforce NOT NULL.
--     This is the behavioral change vs. 005 (which set status DEFAULT 'active').
ALTER TABLE public.academies
  ALTER COLUMN approval_status SET DEFAULT 'pending_payment';
ALTER TABLE public.academies
  ALTER COLUMN approval_status SET NOT NULL;

-- 2d. Constrain to the unified 3-value set.
ALTER TABLE public.academies
  DROP CONSTRAINT IF EXISTS academies_approval_status_check;
ALTER TABLE public.academies
  ADD  CONSTRAINT academies_approval_status_check
  CHECK (approval_status IN ('pending_payment', 'active', 'rejected'));


-- ============================================================================
-- 3. INDEXES — approval_status is a hot filter for the review queues
-- ============================================================================
CREATE INDEX IF NOT EXISTS idx_users_approval_status     ON public.users(approval_status);
CREATE INDEX IF NOT EXISTS idx_academies_approval_status ON public.academies(approval_status);


-- ============================================================================
-- DONE.
-- ============================================================================


-- ============================================================================
-- ROLLBACK  (run manually to fully revert this migration)
-- ----------------------------------------------------------------------------
-- Removes everything 008 added. payment_screenshot_path and approval_status are
-- new in this file, so dropping them is lossless w.r.t. prior migrations.
-- NOTE: users.rejection_reason is NOT dropped here — it pre-existed in 006 and
-- is owned by that migration. Drop it only if rolling back 006 as well.
-- ----------------------------------------------------------------------------
-- BEGIN;
--
--   -- users
--   DROP INDEX IF EXISTS idx_users_approval_status;
--   ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_approval_status_check;
--   ALTER TABLE public.users DROP COLUMN IF EXISTS approval_status;
--   ALTER TABLE public.users DROP COLUMN IF EXISTS payment_screenshot_path;
--   -- (leave users.rejection_reason — owned by migration 006)
--
--   -- academies
--   DROP INDEX IF EXISTS idx_academies_approval_status;
--   ALTER TABLE public.academies DROP CONSTRAINT IF EXISTS academies_approval_status_check;
--   ALTER TABLE public.academies DROP COLUMN IF EXISTS approval_status;
--   ALTER TABLE public.academies DROP COLUMN IF EXISTS rejection_reason;
--   ALTER TABLE public.academies DROP COLUMN IF EXISTS payment_screenshot_path;
--
-- COMMIT;
-- ============================================================================
