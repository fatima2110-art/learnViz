-- ============================================================================
-- 34_generated_sims.sql — AI-authored, human-approved simulation models
-- ----------------------------------------------------------------------------
-- Backs the admin "Generate New Simulation" feature. Each row is ONE approved
-- simulation: a pure-JS model class (stored as text) that follows the universal
-- model interface, plus its default params and the invariants its author
-- declared and verified before approval.
--
-- Trust model:
--   • model_code is NEVER executed on the server or in the app thread. It runs
--     only inside a sandboxed Web Worker, client-side, and only after it passed
--     static validation + invariant checks and a human approved it.
--   • A row existing here means "a super_admin approved this exact code".
--
-- Run by hand in the Supabase SQL Editor (numerical order, per db/README.md).
-- Idempotent: safe to re-run (uses IF NOT EXISTS / DROP … IF EXISTS throughout),
-- so a partial earlier run can be completed by simply running it again.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.generated_sims (
  sim_key             TEXT        PRIMARY KEY,        -- unique slug, e.g. 'heat-spread'
  label               TEXT        NOT NULL,           -- human title, e.g. 'Heat Spread'
  model_code          TEXT        NOT NULL,           -- the pure-JS model class source
  default_params      JSONB       NOT NULL DEFAULT '{}'::jsonb,   -- { key: {value,min,max,step,label} }
  declared_invariants JSONB       NOT NULL DEFAULT '[]'::jsonb,   -- [{ id, label, ... }]
  draw_spec_version   INTEGER     NOT NULL DEFAULT 1, -- draw-primitive vocabulary version getState() targets
  created_by          UUID        REFERENCES public.users(id) ON DELETE SET NULL,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  version             INTEGER     NOT NULL DEFAULT 1  -- bumped on re-approval of the same sim_key
);

COMMENT ON TABLE public.generated_sims IS
  'AI-authored, human-approved simulation model classes. model_code runs only in a client-side Web Worker sandbox.';

-- Keep updated_at fresh on re-approval (reuses the generic trigger fn from 01_schema.sql).
DROP TRIGGER IF EXISTS trg_generated_sims_set_updated_at ON public.generated_sims;
CREATE TRIGGER trg_generated_sims_set_updated_at
  BEFORE UPDATE ON public.generated_sims
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ── Row Level Security ──────────────────────────────────────────────────────
-- Public read (mirrors topics: students will load approved sims by sim_key).
-- Writes restricted to admins. NOTE: we check role IN ('admin','super_admin')
-- directly rather than via is_admin() — is_admin() only matches role='admin',
-- but this platform's content admin is role='super_admin'. Checking both keeps
-- the policy correct regardless of which role convention a deployment uses.
ALTER TABLE public.generated_sims ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS generated_sims_public_read ON public.generated_sims;
CREATE POLICY generated_sims_public_read
  ON public.generated_sims
  FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS generated_sims_admin_write ON public.generated_sims;
CREATE POLICY generated_sims_admin_write
  ON public.generated_sims
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role IN ('admin', 'super_admin')
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid()
        AND u.role IN ('admin', 'super_admin')
    )
  );

CREATE INDEX IF NOT EXISTS idx_generated_sims_created_at ON public.generated_sims(created_at DESC);

-- ── Wire simulations into topics ────────────────────────────────────────────
-- 1. Allow animation_type = 'simulation' alongside the existing template kinds.
--    The original CHECK was created inline, so its name is the Postgres default
--    (topics_animation_type_check); drop-if-exists then recreate with the new
--    value so this migration is safe to run once on an existing table.
ALTER TABLE public.topics
  DROP CONSTRAINT IF EXISTS topics_animation_type_check;

ALTER TABLE public.topics
  ADD CONSTRAINT topics_animation_type_check
  CHECK (animation_type IN ('chemistry','math','physics','biology','generic','simulation'));

-- 2. When a topic IS a simulation, sim_key points at the sim to run. Plain TEXT,
--    NOT a FK: it may reference a built-in sim (e.g. 'diffusion') that lives in
--    code, not in generated_sims, so a foreign key would wrongly reject those.
ALTER TABLE public.topics
  ADD COLUMN IF NOT EXISTS sim_key TEXT;

COMMENT ON COLUMN public.topics.sim_key IS
  'When animation_type = simulation, the registry key of the sim to run (built-in or generated_sims).';
