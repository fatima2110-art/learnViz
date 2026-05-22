-- ============================================================================
-- 002_subscriptions_and_invoices.sql
-- PTB Visual Learning Platform — Subscriptions rework + invoices
-- Code Nexus Ltd. | 2026-05-22
-- ----------------------------------------------------------------------------
-- Reshapes the v1.0 single-tier `subscriptions` table to support:
--   • Individual-student tier  (PKR 150 / month, 3-day trial)
--   • Academy tier             (PKR 5000 base + PKR 80/student / month,
--                               14-day trial)
--   • Monthly + annual billing cycles (annual = 10× monthly)
--   • A richer lifecycle: trial → active → past_due → cancelled / expired
--   • Students whose subscription is paid by their academy (paid_by_academy_id)
--
-- Adds `invoices` for the manual-verification payment flow (bank transfer /
-- JazzCash / EasyPaisa — verified by a super_admin via the admin panel).
--
-- DEPENDENCIES:
--   • 01_schema.sql  (public.subscriptions, public.users)
--   • 001_roles_and_academies.sql  (public.academies, super_admin role)
--
-- OUT OF SCOPE (deliberately deferred):
--   • Payment-integration logic   — application layer
--   • RLS policies for invoices   — ships in 003_rls_multi_tenant.sql
--   • UI                          — separate concern
--
-- IDEMPOTENCY: guarded with IF NOT EXISTS / DO blocks. Safe to re-run.
-- ============================================================================


-- ============================================================================
-- 1. SUBSCRIPTIONS — extend columns
-- ============================================================================
-- The legacy `plan_type` column ('free' | 'monthly' | 'yearly') is kept in
-- place to preserve historical reporting; new code should read `tier` and
-- `billing_cycle`. A future migration can drop `plan_type` once dashboards
-- have migrated. `amount_pkr` already exists in v1.0 — re-asserted via
-- IF NOT EXISTS as a safety net for fresh installs that skipped v1.0.

ALTER TABLE public.subscriptions
  ADD COLUMN IF NOT EXISTS tier                  TEXT,
  ADD COLUMN IF NOT EXISTS billing_cycle         TEXT,
  ADD COLUMN IF NOT EXISTS trial_ends_at         TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS current_period_start  TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS current_period_end    TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS academy_id            UUID,
  ADD COLUMN IF NOT EXISTS paid_by_academy_id    UUID,
  ADD COLUMN IF NOT EXISTS student_count         INTEGER,
  ADD COLUMN IF NOT EXISTS amount_pkr            INTEGER;


-- ----------------------------------------------------------------------------
-- 1a. Backfill new columns from legacy data BEFORE applying new constraints.
-- ----------------------------------------------------------------------------
-- Every historical row was an individual student paying directly.
UPDATE public.subscriptions
   SET tier = 'individual_student'
 WHERE tier IS NULL;

-- plan_type → billing_cycle map. 'free' rows have no real billing cycle; we
-- leave billing_cycle NULL for them (and keep the column nullable so the
-- legacy 'free' rows remain queryable without a synthetic value).
UPDATE public.subscriptions
   SET billing_cycle = CASE plan_type
                         WHEN 'monthly' THEN 'monthly'
                         WHEN 'yearly'  THEN 'annual'
                         ELSE NULL
                       END
 WHERE billing_cycle IS NULL;

-- Map legacy starts_at/expires_at onto the new period window so reporting
-- across the boundary stays consistent.
UPDATE public.subscriptions
   SET current_period_start = COALESCE(current_period_start, starts_at),
       current_period_end   = COALESCE(current_period_end,   expires_at)
 WHERE current_period_start IS NULL
    OR current_period_end   IS NULL;


-- ----------------------------------------------------------------------------
-- 1b. Replace the status CHECK constraint with the 5-value lifecycle.
-- ----------------------------------------------------------------------------
-- v1.0 status values ('active','expired','cancelled') are all members of the
-- new set, so no data migration is needed — just the constraint swap.
ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_status_check;

ALTER TABLE public.subscriptions
  ADD  CONSTRAINT subscriptions_status_check
  CHECK (status IN ('trial','active','past_due','cancelled','expired'));


-- ----------------------------------------------------------------------------
-- 1c. Add CHECK constraints on the new enum columns.
-- ----------------------------------------------------------------------------
ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_tier_check;
ALTER TABLE public.subscriptions
  ADD  CONSTRAINT subscriptions_tier_check
  CHECK (tier IN ('individual_student','academy'));

ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_billing_cycle_check;
ALTER TABLE public.subscriptions
  ADD  CONSTRAINT subscriptions_billing_cycle_check
  CHECK (billing_cycle IS NULL OR billing_cycle IN ('monthly','annual'));


-- ----------------------------------------------------------------------------
-- 1d. Foreign keys for the new academy columns.
-- ----------------------------------------------------------------------------
-- ON DELETE choices:
--   subscriptions.academy_id → academies.id : RESTRICT
--     An academy subscription IS the tenant's billing record. Don't allow the
--     tenant to be silently nuked while a subscription row references it —
--     force the operator to cancel/expire the subscription first so audit
--     trails (invoices, payment refs) remain linkable.
--
--   subscriptions.paid_by_academy_id → academies.id : SET NULL
--     This is the "my academy paid for me" pointer on a student row. If the
--     academy disappears, downgrade the student to a self-paid subscription
--     row (status will typically flip to 'past_due' via app logic) rather
--     than deleting the student's subscription entirely.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'subscriptions_academy_id_fkey'
  ) THEN
    ALTER TABLE public.subscriptions
      ADD CONSTRAINT subscriptions_academy_id_fkey
      FOREIGN KEY (academy_id) REFERENCES public.academies(id) ON DELETE RESTRICT;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'subscriptions_paid_by_academy_id_fkey'
  ) THEN
    ALTER TABLE public.subscriptions
      ADD CONSTRAINT subscriptions_paid_by_academy_id_fkey
      FOREIGN KEY (paid_by_academy_id) REFERENCES public.academies(id) ON DELETE SET NULL;
  END IF;
END $$;


-- ----------------------------------------------------------------------------
-- 1e. Cross-column sanity check: an academy-tier row MUST carry academy_id;
--     an individual_student row MUST NOT.
-- ----------------------------------------------------------------------------
-- Skipped for legacy rows by allowing both nullable in the historical case,
-- but enforced going forward via this conditional CHECK.
ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_tier_academy_consistency;
ALTER TABLE public.subscriptions
  ADD  CONSTRAINT subscriptions_tier_academy_consistency
  CHECK (
    (tier = 'academy'             AND academy_id IS NOT NULL) OR
    (tier = 'individual_student'  AND academy_id IS NULL)     OR
    tier IS NULL  -- tolerate any pre-migration nulls; new inserts NOT NULL via app
  );

-- student_count only makes sense on academy-tier rows.
ALTER TABLE public.subscriptions
  DROP CONSTRAINT IF EXISTS subscriptions_student_count_check;
ALTER TABLE public.subscriptions
  ADD  CONSTRAINT subscriptions_student_count_check
  CHECK (
    (tier = 'academy' AND student_count IS NOT NULL AND student_count >= 0) OR
    (tier <> 'academy' AND student_count IS NULL)                           OR
    tier IS NULL
  );


-- ============================================================================
-- 2. INVOICES — manual-verification payment receipts
-- ============================================================================
-- invoice_number format: VL-YYYY-NNNNN (e.g. VL-2026-00001). Generated by the
-- application at insert time — not by a sequence here, because Pakistani bank-
-- transfer reconciliation flows want predictable per-year numbering that we
-- can reset on Jan 1 if needed.
--
-- ON DELETE choices:
--   subscription_id → subscriptions.id : RESTRICT
--     Invoices are accounting records. Deleting a subscription should never
--     silently delete its invoices — force the operator to archive/export
--     first. (FY audits in PK are strict; we don't want lost paper trails.)
--   user_id         → users.id        : RESTRICT
--     Same audit-trail reasoning. If a student account must be purged, the
--     invoices need explicit handling (anonymise or export, then delete).
--   academy_id      → academies.id    : RESTRICT
--     Same as above for tenant-level invoices.
--   verified_by     → users.id        : SET NULL
--     If the super_admin who verified an invoice is later removed, keep the
--     invoice but null out the verifier (the verified_at timestamp survives).
CREATE TABLE IF NOT EXISTS public.invoices (
  id                 UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number     TEXT         NOT NULL UNIQUE
                                  CHECK (invoice_number ~ '^VL-[0-9]{4}-[0-9]{5}$'),
  subscription_id    UUID         NOT NULL REFERENCES public.subscriptions(id) ON DELETE RESTRICT,
  user_id            UUID         NOT NULL REFERENCES public.users(id)         ON DELETE RESTRICT,
  academy_id         UUID                  REFERENCES public.academies(id)     ON DELETE RESTRICT,
  amount_pkr         INTEGER      NOT NULL CHECK (amount_pkr > 0),
  payment_method     TEXT         NOT NULL,
  payment_reference  TEXT         NOT NULL,
  status             TEXT         NOT NULL DEFAULT 'pending'
                                  CHECK (status IN ('pending','verified','rejected')),
  issued_at          TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
  verified_at        TIMESTAMPTZ,
  verified_by        UUID                  REFERENCES public.users(id)         ON DELETE SET NULL,

  -- A verified/rejected row must carry verified_at; a pending row must not.
  CONSTRAINT invoices_verified_at_consistency CHECK (
    (status = 'pending'  AND verified_at IS NULL) OR
    (status IN ('verified','rejected') AND verified_at IS NOT NULL)
  )
);


-- ============================================================================
-- 3. INDEXES
-- ============================================================================
-- Subscription-side new indexes (the existing idx_subs_user_status stays).
CREATE INDEX IF NOT EXISTS idx_subs_tier            ON public.subscriptions(tier);
CREATE INDEX IF NOT EXISTS idx_subs_academy         ON public.subscriptions(academy_id);
CREATE INDEX IF NOT EXISTS idx_subs_paid_by_academy ON public.subscriptions(paid_by_academy_id);
CREATE INDEX IF NOT EXISTS idx_subs_period_end      ON public.subscriptions(current_period_end);
CREATE INDEX IF NOT EXISTS idx_subs_trial_end       ON public.subscriptions(trial_ends_at)
  WHERE status = 'trial';

-- Invoice indexes — issued_at DESC matches the "recent invoices" admin view.
CREATE INDEX IF NOT EXISTS idx_invoices_subscription ON public.invoices(subscription_id);
CREATE INDEX IF NOT EXISTS idx_invoices_user         ON public.invoices(user_id);
CREATE INDEX IF NOT EXISTS idx_invoices_academy      ON public.invoices(academy_id);
CREATE INDEX IF NOT EXISTS idx_invoices_status       ON public.invoices(status);
CREATE INDEX IF NOT EXISTS idx_invoices_issued       ON public.invoices(issued_at DESC);


-- ============================================================================
-- DONE — next migration:
--   003_rls_multi_tenant.sql  (RLS for academies, academy_classes,
--                              secret_keys, invoices + reshape subscription
--                              policies for the academy-pays-for-student case)
-- ============================================================================
