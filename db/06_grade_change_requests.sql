-- ============================================================================
-- 06_grade_change_requests.sql
-- Students request a class_level change; admins approve/reject.
-- Run in Supabase SQL Editor.
-- ============================================================================

CREATE TABLE IF NOT EXISTS public.grade_change_requests (
  id              UUID        PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID        NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  current_grade   INT         NOT NULL,
  requested_grade INT         NOT NULL,
  reason          TEXT,
  status          TEXT        NOT NULL DEFAULT 'pending'
                    CHECK (status IN ('pending','approved','rejected')),
  admin_note      TEXT,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  resolved_at     TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_grade_change_requests_user
  ON public.grade_change_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_grade_change_requests_status
  ON public.grade_change_requests(status);

ALTER TABLE public.grade_change_requests ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Users can view own requests"   ON public.grade_change_requests;
DROP POLICY IF EXISTS "Users can insert own requests" ON public.grade_change_requests;
DROP POLICY IF EXISTS "Admins manage all requests"    ON public.grade_change_requests;

CREATE POLICY "Users can view own requests"
  ON public.grade_change_requests
  FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own requests"
  ON public.grade_change_requests
  FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Admins get full access (uses the existing is_admin() SECURITY DEFINER helper
-- from 01_schema.sql so the policy avoids recursion on public.users).
CREATE POLICY "Admins manage all requests"
  ON public.grade_change_requests
  FOR ALL
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
