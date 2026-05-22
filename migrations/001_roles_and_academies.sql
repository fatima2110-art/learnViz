-- ============================================================================
-- 001_roles_and_academies.sql
-- PTB Visual Learning Platform — Schema migration: 3-tier roles + academies
-- Code Nexus Ltd. | 2026-05-22
-- ----------------------------------------------------------------------------
-- Adds multi-tenant academy support on top of the v1.0 schema:
--   • Promotes users.role from 2-tier (student/admin) to 3-tier
--     (student / academy_owner / super_admin)
--   • Introduces academies (tenants) + academy_classes (cohorts within a tenant)
--   • Introduces secret_keys — one-time codes a super_admin generates and an
--     academy_owner hands to a student so the student's account can be created
--     and bound to the correct academy+class.
--
-- IDEMPOTENCY: every CREATE/ALTER uses IF NOT EXISTS or a guarded DO block.
-- Safe to re-run on a partially-applied database.
--
-- DEPENDENCIES: 01_schema.sql must have been applied first
-- (public.users, public.set_updated_at(), pgcrypto extension).
-- RLS policies and subscriptions changes are deliberately out of scope here —
-- they ship in their own migration files.
-- ============================================================================


-- ============================================================================
-- 1. USERS — extend with academy linkage and broaden the role check
-- ============================================================================

-- 1a. Add new profile/linkage columns. full_name already exists in v1.0; the
--     IF NOT EXISTS guard makes the statement a no-op on existing installs and
--     a useful safety net on any future fresh install that omits it.
ALTER TABLE public.users
  ADD COLUMN IF NOT EXISTS full_name        TEXT,
  ADD COLUMN IF NOT EXISTS phone            TEXT,
  ADD COLUMN IF NOT EXISTS academy_id       UUID,
  ADD COLUMN IF NOT EXISTS academy_class_id UUID;

-- 1b. Drop the OLD role CHECK constraint first, then migrate data, then
--     re-add the new constraint. Order matters: the UPDATE below writes
--     'super_admin' which the old CHECK ('student','admin') would reject.
ALTER TABLE public.users
  DROP CONSTRAINT IF EXISTS users_role_check;

-- 1c. Now safe to migrate: 'admin' → 'super_admin'.
--     'student' rows are unaffected. 'academy_owner' is a brand-new tier
--     created via the admin onboarding flow (no historical rows to migrate).
UPDATE public.users
   SET role = 'super_admin'
 WHERE role = 'admin';

-- 1d. Re-add the CHECK with the full 3-tier set.
ALTER TABLE public.users
  ADD  CONSTRAINT users_role_check
  CHECK (role IN ('super_admin', 'academy_owner', 'student'));


-- ============================================================================
-- 2. ACADEMIES — tenant table
-- ============================================================================
-- ON DELETE choice for academies.owner_user_id → users.id : RESTRICT
--   Deleting the owner's user row while their academy still exists would leave
--   the tenant ownerless. Force the caller to reassign or delete the academy
--   first. CASCADE would silently nuke the whole tenant; SET NULL would leave
--   a tenant with no recoverable owner. RESTRICT keeps the operator honest.
CREATE TABLE IF NOT EXISTS public.academies (
  id               UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  name             TEXT         NOT NULL,
  owner_user_id    UUID         NOT NULL REFERENCES public.users(id) ON DELETE RESTRICT,
  approval_status  TEXT         NOT NULL DEFAULT 'pending'
                                CHECK (approval_status IN ('pending','approved','rejected','suspended')),
  logo_url         TEXT,
  primary_color    TEXT,
  contact_email    TEXT         NOT NULL,
  contact_phone    TEXT         NOT NULL,
  created_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  updated_at       TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- bump updated_at on every UPDATE (reuses the v1.0 helper)
DROP TRIGGER IF EXISTS trg_academies_set_updated_at ON public.academies;
CREATE TRIGGER trg_academies_set_updated_at
  BEFORE UPDATE ON public.academies
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();


-- ============================================================================
-- 3. ACADEMY_CLASSES — cohorts inside a tenant (e.g. "Class 9 Morning")
-- ============================================================================
-- ON DELETE choice for academy_classes.academy_id → academies.id : CASCADE
--   Classes are subordinate to their academy and have no meaning without it.
--   When a super_admin removes a tenant entirely, the cohorts go with it.
CREATE TABLE IF NOT EXISTS public.academy_classes (
  id          UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  academy_id  UUID         NOT NULL REFERENCES public.academies(id) ON DELETE CASCADE,
  grade       INTEGER      NOT NULL CHECK (grade BETWEEN 9 AND 12),
  name        TEXT         NOT NULL,
  created_at  TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);


-- ============================================================================
-- 4. USERS → academy/class FKs (deferred until tenant tables exist)
-- ============================================================================
-- ON DELETE choice for users.academy_id → academies.id : RESTRICT
--   Conservative default. Deleting an academy with active student/owner rows
--   should be a deliberate, multi-step admin action (revoke keys, archive
--   progress, then drop the tenant). CASCADE was considered — it would purge
--   every student account when a tenant is removed, which is the cleanest
--   GDPR-style data-purge story but is catastrophic if triggered by mistake.
--   We pick RESTRICT now; revisit when a "purge tenant" admin action is built.
--
-- ON DELETE choice for users.academy_class_id → academy_classes.id : SET NULL
--   Cohorts get reshuffled (e.g. mid-year section rename). Losing the student
--   record because their class was renamed/deleted is unacceptable; clearing
--   the cohort pointer and letting the owner reassign is fine.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_academy_id_fkey'
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_academy_id_fkey
      FOREIGN KEY (academy_id) REFERENCES public.academies(id) ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'users_academy_class_id_fkey'
  ) THEN
    ALTER TABLE public.users
      ADD CONSTRAINT users_academy_class_id_fkey
      FOREIGN KEY (academy_class_id) REFERENCES public.academy_classes(id) ON DELETE SET NULL;
  END IF;
END $$;


-- ============================================================================
-- 5. SECRET_KEYS — single-use enrolment codes
-- ============================================================================
-- Workflow:
--   super_admin generates N keys for a given (academy, class)
--      → academy_owner distributes one key to each student
--      → student redeems key during signup; row gets student_user_id stamped
--        and is considered consumed (status stays 'active' but is single-use
--        by the redemption flow; 'revoked' is used when an owner cancels an
--        unredeemed key).
--
-- ON DELETE choices:
--   academy_id        → academies.id        : CASCADE
--     Keys belong to the tenant; if the tenant is gone they have no meaning.
--   academy_class_id  → academy_classes.id  : CASCADE
--     Same reasoning — a key targeted at a deleted cohort is unredeemable.
--   student_user_id   → users.id            : SET NULL
--     Preserve the audit trail of "this key was issued and consumed" even
--     after the student account is purged. CASCADE would erase enrolment
--     history; SET NULL keeps the row as a tombstone for reporting.
CREATE TABLE IF NOT EXISTS public.secret_keys (
  id                UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  key               TEXT         NOT NULL UNIQUE
                                 CHECK (char_length(key) = 16),
  academy_id        UUID         NOT NULL REFERENCES public.academies(id)       ON DELETE CASCADE,
  academy_class_id  UUID         NOT NULL REFERENCES public.academy_classes(id) ON DELETE CASCADE,
  student_user_id   UUID                  REFERENCES public.users(id)           ON DELETE SET NULL,
  status            TEXT         NOT NULL DEFAULT 'active'
                                 CHECK (status IN ('active','revoked')),
  created_at        TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  revoked_at        TIMESTAMPTZ
);


-- ============================================================================
-- 6. INDEXES — every FK + the secret_keys lookup hot path
-- ============================================================================
-- Postgres does NOT auto-index the referencing side of a FK; without these,
-- cascading deletes and join filters on these columns do sequential scans.

CREATE INDEX IF NOT EXISTS idx_users_academy_id            ON public.users(academy_id);
CREATE INDEX IF NOT EXISTS idx_users_academy_class_id      ON public.users(academy_class_id);

CREATE INDEX IF NOT EXISTS idx_academies_owner             ON public.academies(owner_user_id);
CREATE INDEX IF NOT EXISTS idx_academies_status            ON public.academies(approval_status);

CREATE INDEX IF NOT EXISTS idx_academy_classes_academy     ON public.academy_classes(academy_id);

CREATE INDEX IF NOT EXISTS idx_secret_keys_key             ON public.secret_keys(key);
CREATE INDEX IF NOT EXISTS idx_secret_keys_academy         ON public.secret_keys(academy_id);
CREATE INDEX IF NOT EXISTS idx_secret_keys_class           ON public.secret_keys(academy_class_id);
CREATE INDEX IF NOT EXISTS idx_secret_keys_student         ON public.secret_keys(student_user_id);
CREATE INDEX IF NOT EXISTS idx_secret_keys_status          ON public.secret_keys(status);


-- ============================================================================
-- DONE — next migrations:
--   002_subscriptions_per_academy.sql  (subscription model rework)
--   003_rls_multi_tenant.sql           (RLS policies for the new tables)
-- ============================================================================
