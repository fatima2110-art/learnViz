-- ============================================================================
-- 35_simulations.sql — AI-generated, self-contained HTML simulations
-- ----------------------------------------------------------------------------
-- Backs the NEW content engine: each row is ONE published simulation whose
-- `code_payload` is a full self-contained HTML document (internal CSS + JS,
-- with an embedded <div id="visiolab-description">…</div>). The front-end
-- renders code_payload inside a sandboxed <iframe>. Nothing here is executed
-- on the server.
--
-- Additive & non-destructive:
--   • Does NOT alter topics, subjects, chapters, or any existing engine table
--     (animations, generated_sims). Reuses existing topics(chapter_id/title/
--     explanation) and subjects(class_level) exactly as they are.
--   • Mirrors the RLS pattern of db/07_animations.sql and db/34_generated_sims.sql:
--     public read of PUBLISHED rows; super_admin gets full access via an inline
--     users.role='super_admin' check (NOT the stale is_admin(), which matches
--     role='admin').
--
-- Run by hand in the Supabase SQL Editor (numerical order, per db/README.md).
-- Idempotent: safe to re-run (IF NOT EXISTS / DROP … IF EXISTS throughout).
-- ============================================================================

-- ── Table ────────────────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS public.simulations (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id     UUID        NOT NULL REFERENCES public.topics(id)   ON DELETE CASCADE,
  subject_id   UUID        REFERENCES public.subjects(id)          ON DELETE SET NULL,
  class_level  INTEGER     CHECK (class_level BETWEEN 9 AND 12),  -- matches subjects.class_level convention
  code_payload TEXT        NOT NULL,   -- full self-contained HTML document
  description  TEXT,                   -- extracted from <div id="visiolab-description">
  created_by   UUID        REFERENCES public.users(id) ON DELETE SET NULL,
  is_published BOOLEAN     NOT NULL DEFAULT TRUE,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

COMMENT ON TABLE public.simulations IS
  'AI-generated self-contained HTML simulations (code_payload). Rendered client-side inside a sandboxed iframe. Never executed on the server.';

-- Student read path: newest published sim for a topic.
CREATE INDEX IF NOT EXISTS idx_simulations_topic_pub
  ON public.simulations(topic_id, created_at DESC)
  WHERE is_published = TRUE;

-- Admin listing / filtering.
CREATE INDEX IF NOT EXISTS idx_simulations_topic   ON public.simulations(topic_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_simulations_subject ON public.simulations(subject_id);

-- Keep updated_at fresh (reuses the generic trigger fn from 01_schema.sql).
DROP TRIGGER IF EXISTS trg_simulations_set_updated_at ON public.simulations;
CREATE TRIGGER trg_simulations_set_updated_at
  BEFORE UPDATE ON public.simulations
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- ── Row Level Security (mirrors animations / generated_sims) ─────────────────
ALTER TABLE public.simulations ENABLE ROW LEVEL SECURITY;

-- Public: published simulations only (anon + authenticated students).
DROP POLICY IF EXISTS simulations_public_read ON public.simulations;
CREATE POLICY simulations_public_read
  ON public.simulations
  FOR SELECT
  USING (is_published = TRUE);

-- super_admin: full access (read drafts, insert, update/publish, delete).
DROP POLICY IF EXISTS simulations_admin_all ON public.simulations;
CREATE POLICY simulations_admin_all
  ON public.simulations
  FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role = 'super_admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.users u
      WHERE u.id = auth.uid() AND u.role = 'super_admin'
    )
  );

-- ── View: all_simulations (simulations ⨝ topics ⨝ chapters ⨝ subjects) ───────
-- security_invoker = true so the view runs with the CALLER's privileges and the
-- simulations RLS above is honored (PG15+, Supabase default runtime).
DROP VIEW IF EXISTS public.all_simulations;
CREATE VIEW public.all_simulations
  WITH (security_invoker = true) AS
  SELECT
    s.id            AS sim_id,
    t.title         AS topic,
    s.topic_id      AS topic_id,
    subj.name       AS subject,
    subj.id         AS subject_id,
    subj.class_level AS class_level,
    s.code_payload  AS code_payload,
    s.description   AS description,
    s.is_published  AS is_published,
    s.created_at    AS created_at,
    s.updated_at    AS updated_at
  FROM public.simulations s
  JOIN public.topics    t    ON t.id  = s.topic_id
  LEFT JOIN public.chapters ch ON ch.id = t.chapter_id
  LEFT JOIN public.subjects subj ON subj.id = COALESCE(s.subject_id, ch.subject_id);

COMMENT ON VIEW public.all_simulations IS
  'Denormalized read model for simulations joined to topic + subject. Honors simulations RLS (security_invoker).';

-- ============================================================================
-- DONE.
-- ============================================================================
