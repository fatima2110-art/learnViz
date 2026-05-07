-- ============================================================================
-- PTB Visual Learning Platform — Supabase SQL Schema v1.0
-- Code Nexus Ltd. | April 2026
-- ----------------------------------------------------------------------------
-- Run this file FIRST, before any seed file.
-- It creates all 7 core tables, RLS policies (public reads, student own-data,
-- admin full access), helper functions, indexes, and updated_at triggers.
-- ============================================================================

-- ── EXTENSIONS ──────────────────────────────────────────────────────────────
CREATE EXTENSION IF NOT EXISTS pgcrypto;  -- for gen_random_uuid()


-- ============================================================================
-- TABLES
-- ============================================================================

-- USERS — extends Supabase auth.users with profile data
CREATE TABLE public.users (
  id          UUID        PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email       TEXT        NOT NULL UNIQUE,
  full_name   TEXT,
  role        TEXT        NOT NULL DEFAULT 'student' CHECK (role IN ('student','admin')),
  avatar_url  TEXT,
  class_level INTEGER     CHECK (class_level BETWEEN 9 AND 12),
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- SUBJECTS — top-level curriculum categories per class level (9–12)
CREATE TABLE public.subjects (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  name        TEXT        NOT NULL,
  name_ur     TEXT,
  class_level INTEGER     NOT NULL CHECK (class_level BETWEEN 9 AND 12),
  icon_url    TEXT,
  color_hex   TEXT        DEFAULT '#2E86AB',
  description TEXT,
  is_active   BOOLEAN     DEFAULT TRUE,
  order_index INTEGER     DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- CHAPTERS — units inside a subject
CREATE TABLE public.chapters (
  id          UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id  UUID        NOT NULL REFERENCES public.subjects(id) ON DELETE CASCADE,
  title       TEXT        NOT NULL,
  title_ur    TEXT,
  description TEXT,
  order_index INTEGER     DEFAULT 0,
  is_active   BOOLEAN     DEFAULT TRUE,
  created_at  TIMESTAMPTZ DEFAULT NOW()
);

-- TOPICS — leaf-level lessons; carry the animation_json payload
CREATE TABLE public.topics (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  chapter_id      UUID        NOT NULL REFERENCES public.chapters(id) ON DELETE CASCADE,
  title           TEXT        NOT NULL,
  title_ur        TEXT,
  explanation     TEXT        NOT NULL,
  explanation_ur  TEXT,
  animation_json  JSONB,
  animation_type  TEXT        CHECK (animation_type IN ('chemistry','math','physics','biology','generic')),
  is_premium      BOOLEAN     DEFAULT FALSE,
  order_index     INTEGER     DEFAULT 0,
  thumbnail_url   TEXT,
  duration_secs   INTEGER     DEFAULT 60,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- SUBSCRIPTIONS — premium plan tracking
CREATE TABLE public.subscriptions (
  id             UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id        UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  plan_type      TEXT        NOT NULL DEFAULT 'free' CHECK (plan_type IN ('free','monthly','yearly')),
  status         TEXT        NOT NULL DEFAULT 'active' CHECK (status IN ('active','expired','cancelled')),
  starts_at      TIMESTAMPTZ DEFAULT NOW(),
  expires_at     TIMESTAMPTZ,
  payment_method TEXT,
  amount_pkr     INTEGER,
  created_at     TIMESTAMPTZ DEFAULT NOW()
);

-- USER_PROGRESS — per-(user,topic) state
CREATE TABLE public.user_progress (
  id           UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID        NOT NULL REFERENCES public.users(id)  ON DELETE CASCADE,
  topic_id     UUID        NOT NULL REFERENCES public.topics(id) ON DELETE CASCADE,
  watched      BOOLEAN     DEFAULT FALSE,
  read         BOOLEAN     DEFAULT FALSE,
  watch_count  INTEGER     DEFAULT 0,
  completed_at TIMESTAMPTZ,
  created_at   TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE (user_id, topic_id)
);

-- ANALYTICS_EVENTS — append-only behavioural log
CREATE TABLE public.analytics_events (
  id         UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID        REFERENCES public.users(id)  ON DELETE SET NULL,
  topic_id   UUID        REFERENCES public.topics(id) ON DELETE SET NULL,
  event_type TEXT        NOT NULL,
  metadata   JSONB       DEFAULT '{}'::jsonb,
  session_id TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);


-- ============================================================================
-- HELPER FUNCTIONS
-- ============================================================================

-- is_admin() — checks if the current authenticated user has role='admin'.
-- SECURITY DEFINER lets it bypass RLS so it can be safely called from policies
-- (including the policy on users itself) without recursion.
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
    WHERE id = auth.uid()
      AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;


-- set_updated_at() — generic BEFORE UPDATE trigger that bumps updated_at.
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;


-- ============================================================================
-- TRIGGERS
-- ============================================================================

CREATE TRIGGER trg_users_set_updated_at
  BEFORE UPDATE ON public.users
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER trg_topics_set_updated_at
  BEFORE UPDATE ON public.topics
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();


-- ============================================================================
-- ROW LEVEL SECURITY
-- ----------------------------------------------------------------------------
-- Strategy:
--   • Content tables (subjects, chapters, topics) are publicly readable so
--     anonymous landing-page visitors can browse the catalog.
--   • User-owned tables (users, user_progress, subscriptions, analytics_events)
--     restrict access to the row owner via auth.uid().
--   • Admins (role='admin') get unrestricted read/write on every table via
--     a dedicated admin_full_access policy that calls is_admin().
-- ============================================================================

ALTER TABLE public.users             ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subjects          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chapters          ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.topics            ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_progress     ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.analytics_events  ENABLE ROW LEVEL SECURITY;


-- ── USERS ───────────────────────────────────────────────────────────────────
CREATE POLICY student_own_data
  ON public.users
  FOR ALL
  USING      (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY admin_full_access_users
  ON public.users
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ── SUBJECTS (public read) ──────────────────────────────────────────────────
CREATE POLICY content_public_subjects
  ON public.subjects
  FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY admin_full_access_subjects
  ON public.subjects
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ── CHAPTERS (public read) ──────────────────────────────────────────────────
CREATE POLICY chapters_public
  ON public.chapters
  FOR SELECT
  USING (is_active = TRUE);

CREATE POLICY admin_full_access_chapters
  ON public.chapters
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ── TOPICS (public read) ────────────────────────────────────────────────────
CREATE POLICY topics_public
  ON public.topics
  FOR SELECT
  USING (TRUE);

CREATE POLICY admin_full_access_topics
  ON public.topics
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ── SUBSCRIPTIONS ───────────────────────────────────────────────────────────
CREATE POLICY student_own_subs
  ON public.subscriptions
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY admin_full_access_subscriptions
  ON public.subscriptions
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ── USER_PROGRESS ───────────────────────────────────────────────────────────
CREATE POLICY student_own_progress
  ON public.user_progress
  FOR ALL
  USING      (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY admin_full_access_user_progress
  ON public.user_progress
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ── ANALYTICS_EVENTS ────────────────────────────────────────────────────────
-- Students may insert their own events and read them back; admins see all.
CREATE POLICY student_own_analytics_select
  ON public.analytics_events
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY student_own_analytics_insert
  ON public.analytics_events
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY admin_full_access_analytics_events
  ON public.analytics_events
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());


-- ============================================================================
-- INDEXES
-- ============================================================================

CREATE INDEX idx_topics_chapter    ON public.topics(chapter_id);
CREATE INDEX idx_chapters_subject  ON public.chapters(subject_id);
CREATE INDEX idx_progress_user     ON public.user_progress(user_id);
CREATE INDEX idx_analytics_user    ON public.analytics_events(user_id);
CREATE INDEX idx_analytics_date    ON public.analytics_events(created_at DESC);

-- Auxiliary indexes that pay for themselves on common lookups
CREATE INDEX idx_subjects_class    ON public.subjects(class_level)         WHERE is_active = TRUE;
CREATE INDEX idx_topics_premium    ON public.topics(is_premium);
CREATE INDEX idx_progress_topic    ON public.user_progress(topic_id);
CREATE INDEX idx_subs_user_status  ON public.subscriptions(user_id, status);


-- ============================================================================
-- DONE — proceed to 02_seed_class9_subjects.sql
-- ============================================================================
