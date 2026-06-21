-- ============================================================================
-- PTB Visual Learning Platform — engine2 animations storage
-- db/07_animations.sql
-- ----------------------------------------------------------------------------
-- NEW table for the additive engine2 JSON-driven animation engine. This does
-- NOT alter any existing table. Run it by hand in the Supabase SQL Editor.
--
-- One row = one generated animation spec for a topic. The superadmin generates
-- drafts (status='draft'); a later phase flips the chosen one to 'published'.
-- Students read ONLY status='published'.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.animations (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  topic_id   UUID        NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  spec       JSONB       NOT NULL,
  status     TEXT        NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','published')),
  model      TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Fast lookup of the published spec for a topic (student read path).
CREATE INDEX IF NOT EXISTS idx_animations_topic_pub
  ON public.animations(topic_id)
  WHERE status = 'published';

-- General per-topic listing (admin draft browsing).
CREATE INDEX IF NOT EXISTS idx_animations_topic
  ON public.animations(topic_id, created_at DESC);


-- ============================================================================
-- ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------
--   • Anyone (anon + authenticated) may read PUBLISHED specs.
--   • super_admin gets full access (read drafts, insert, update/publish, delete).
--
-- The super_admin check is written inline rather than reusing the legacy
-- is_admin() helper, which checks role='admin' (stale — the live app uses
-- role='super_admin').
-- ============================================================================

ALTER TABLE public.animations ENABLE ROW LEVEL SECURITY;

-- Public: published specs only
CREATE POLICY animations_public_read
  ON public.animations
  FOR SELECT
  USING (status = 'published');

-- super_admin: everything
CREATE POLICY animations_admin_all
  ON public.animations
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

-- ============================================================================
-- DONE.
-- ============================================================================
