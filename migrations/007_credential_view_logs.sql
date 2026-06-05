-- ============================================================================
-- 007_credential_view_logs.sql
-- PTB Visual Learning Platform — Audit log for secret-key credential views
-- Code Nexus Ltd. | 2026-05-23
-- ----------------------------------------------------------------------------
-- Every time an academy_owner opens the credentials modal for an existing
-- student (i.e. re-fetches the secret key), we drop a row here. Purposes:
--
--   • Compliance: students can ask "who has seen my key?" — the owner can
--     answer truthfully.
--   • Forensics: if a student's key leaks, we can see whether ops viewed it
--     and when, narrowing the leak window.
--   • Light deterrent: owners know views are logged.
--
-- DEPENDENCIES:
--   • 001_roles_and_academies.sql  (public.users, get_my_academy_id)
--   • 003_rls_multi_tenant.sql     (is_admin, get_my_academy_id helpers)
--
-- IDEMPOTENCY: IF NOT EXISTS / DROP IF EXISTS throughout. Safe to re-run.
-- ============================================================================


-- ============================================================================
-- 1. TABLE
-- ============================================================================
-- CASCADE on both FKs: if a student or viewer row is deleted out from under
-- this table, drop the log rows too — keeping orphans serves no purpose and
-- would just complicate FK integrity. The audit story for deleted users is
-- "no log rows survive" — acceptable for MVP; future hardening can replace
-- with SET NULL + an explicit `deleted_user_name` snapshot column.
CREATE TABLE IF NOT EXISTS public.credential_view_logs (
  id           UUID         PRIMARY KEY DEFAULT gen_random_uuid(),
  student_id   UUID         NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  viewed_by    UUID         NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  viewed_at    TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_credential_view_logs_student
  ON public.credential_view_logs(student_id);

CREATE INDEX IF NOT EXISTS idx_credential_view_logs_viewer
  ON public.credential_view_logs(viewed_by);


-- ============================================================================
-- 2. RLS
-- ============================================================================

ALTER TABLE public.credential_view_logs ENABLE ROW LEVEL SECURITY;

-- super_admin: full access (incident investigation, exports)
DROP POLICY IF EXISTS super_admin_full_access_credential_view_logs ON public.credential_view_logs;
CREATE POLICY super_admin_full_access_credential_view_logs
  ON public.credential_view_logs
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

-- academy_owner — INSERT (only for students inside their academy, viewed_by = self)
DROP POLICY IF EXISTS academy_owner_view_logs_insert ON public.credential_view_logs;
CREATE POLICY academy_owner_view_logs_insert
  ON public.credential_view_logs
  FOR INSERT
  WITH CHECK (
    viewed_by = auth.uid()
    AND EXISTS (
      SELECT 1 FROM public.users s
      WHERE s.id         = credential_view_logs.student_id
        AND s.academy_id = public.get_my_academy_id()
    )
  );

-- academy_owner — SELECT logs for their own students only
DROP POLICY IF EXISTS academy_owner_view_logs_select ON public.credential_view_logs;
CREATE POLICY academy_owner_view_logs_select
  ON public.credential_view_logs
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users s
      WHERE s.id         = credential_view_logs.student_id
        AND s.academy_id = public.get_my_academy_id()
    )
  );

-- Students cannot read this table directly. Future work: a SECURITY DEFINER
-- function `get_my_view_history()` they can call to see their own audit trail.


-- ============================================================================
-- DONE — next migration:
--   008_admin_audit_log.sql  (super_admin moderation actions → audit trail)
-- ============================================================================
