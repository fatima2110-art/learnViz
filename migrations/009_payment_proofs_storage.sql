-- ============================================================================
-- 009_payment_proofs_storage.sql
-- PTB Visual Learning Platform — Private storage bucket for payment proofs
-- Code Nexus Ltd. | 2026-06-16
-- ----------------------------------------------------------------------------
-- Creates a PRIVATE Supabase Storage bucket `payment-proofs` and RLS policies
-- on storage.objects scoped to that bucket. Pairs with migration 008, which
-- added users/academies.payment_screenshot_path (the Storage object PATH).
--
-- Path convention (enforced by policy):
--     {auth.uid()}/<filename>      e.g.  9f3c.../proof.png
--   The first folder segment MUST equal the uploader's uid. This is how each
--   row is bound to its owner — there is no `owner` column dependency.
--
-- Access model:
--   • A user may INSERT / SELECT / UPDATE / DELETE ONLY objects under their own
--     `{uid}/` prefix.
--   • A super_admin (public.is_admin(), patched to role='super_admin' in 003)
--     may SELECT every object in the bucket — for reviewing payment proofs.
--   • No public reads: the bucket is private, and there is NO policy granting
--     anon/other-user access. Reads happen via short-lived SIGNED URLs only.
--
-- IDEMPOTENCY: bucket insert is ON CONFLICT DO NOTHING; every policy is
-- DROP POLICY IF EXISTS then CREATE. Safe to re-run.
-- SCOPE: every policy below is filtered by `bucket_id = 'payment-proofs'`, so
-- existing buckets and their policies are untouched.
-- DEPENDENCIES: 003_rls_multi_tenant.sql (is_admin → super_admin)
-- ============================================================================


-- ============================================================================
-- 1. BUCKET — private, no public access
-- ============================================================================
-- public=false  → objects are not served anonymously; access requires either an
--                 RLS-authorized request or a signed URL.
INSERT INTO storage.buckets (id, name, public)
VALUES ('payment-proofs', 'payment-proofs', false)
ON CONFLICT (id) DO NOTHING;

-- Defensive: if the bucket somehow already existed as public, force it private.
UPDATE storage.buckets SET public = false WHERE id = 'payment-proofs';


-- ============================================================================
-- 2. RLS POLICIES on storage.objects  (scoped to this bucket only)
-- ============================================================================
-- storage.objects already has RLS enabled by Supabase; we only add policies.
-- The owner check uses the first path segment:
--     (storage.foldername(name))[1] = auth.uid()::text
-- storage.foldername('uid/proof.png') = {'uid'}, so [1] is the uid segment.

-- ── 2a. INSERT — user can upload only under their own {uid}/ prefix ──────────
DROP POLICY IF EXISTS "payment_proofs_insert_own" ON storage.objects;
CREATE POLICY "payment_proofs_insert_own"
  ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ── 2b. SELECT — user reads own files; super_admin reads all in bucket ───────
DROP POLICY IF EXISTS "payment_proofs_select_own_or_admin" ON storage.objects;
CREATE POLICY "payment_proofs_select_own_or_admin"
  ON storage.objects
  FOR SELECT
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (
      (storage.foldername(name))[1] = auth.uid()::text
      OR public.is_admin()
    )
  );

-- ── 2c. UPDATE — user may replace/overwrite only their own files ─────────────
--     (Supabase upsert performs an UPDATE; without this, re-uploading fails.)
DROP POLICY IF EXISTS "payment_proofs_update_own" ON storage.objects;
CREATE POLICY "payment_proofs_update_own"
  ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  )
  WITH CHECK (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- ── 2d. DELETE — user may remove only their own files ────────────────────────
DROP POLICY IF EXISTS "payment_proofs_delete_own" ON storage.objects;
CREATE POLICY "payment_proofs_delete_own"
  ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'payment-proofs'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- NOTE: No policy grants `anon` or cross-user access. Anyone without a matching
-- {uid}/ prefix (and who is not a super_admin) sees zero rows → no public reads.


-- ============================================================================
-- DONE.
-- ============================================================================


-- ============================================================================
-- ROLLBACK  (run manually to fully revert this migration)
-- ----------------------------------------------------------------------------
-- BEGIN;
--   DROP POLICY IF EXISTS "payment_proofs_insert_own"          ON storage.objects;
--   DROP POLICY IF EXISTS "payment_proofs_select_own_or_admin" ON storage.objects;
--   DROP POLICY IF EXISTS "payment_proofs_update_own"          ON storage.objects;
--   DROP POLICY IF EXISTS "payment_proofs_delete_own"          ON storage.objects;
--   -- Remove the bucket ONLY if it is empty; delete its objects first otherwise.
--   -- DELETE FROM storage.objects WHERE bucket_id = 'payment-proofs';
--   DELETE FROM storage.buckets WHERE id = 'payment-proofs';
-- COMMIT;
-- ============================================================================
