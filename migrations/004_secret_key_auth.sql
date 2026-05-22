-- ============================================================================
-- 004_secret_key_auth.sql
-- PTB Visual Learning Platform — Server-side credential store for secret keys
-- Code Nexus Ltd. | 2026-05-23
-- ----------------------------------------------------------------------------
-- Backs the `login-with-secret-key` edge function. Each row pairs a secret
-- key with the synthetic auth.users credentials used to mint a session:
--
--   secret_keys.key  →  secret_key_auth.{auth_email, auth_password_hash}
--                       │
--                       └─→ auth.signInWithPassword(...) on the server
--
-- IMPORTANT — about "auth_password_hash":
--   Supabase Auth verifies passwords by hashing on its side; it does NOT
--   accept a pre-hashed password. So this column stores the *plaintext*
--   synthetic password (despite the historic column name). One-way hashing
--   here is impossible: we need the original value at every login to call
--   signInWithPassword.
--
-- Why is plaintext acceptable here?
--   • The synthetic password is server-generated, high-entropy, and never
--     leaves the server — students see only the secret key, never these
--     creds.
--   • The table is locked under RLS so no client (anon, authenticated, or
--     even super_admin via PostgREST) can read it. Only `service_role`
--     bypasses RLS, and that key lives in the edge-function environment.
--   • super_admin keeps full access for debugging via SQL Editor (which
--     runs as `postgres`, also bypassing RLS).
--
-- Future hardening:
--   pgcrypto symmetric encryption (`pgp_sym_encrypt` / `pgp_sym_decrypt`)
--   with a key from Supabase Vault. The edge function would call a
--   SECURITY DEFINER helper that decrypts before signInWithPassword. Not
--   doing this now — adds key-rotation infra; not justified for MVP.
--
-- DEPENDENCIES:
--   • 001_roles_and_academies.sql  (public.secret_keys, is_admin())
-- IDEMPOTENCY: IF NOT EXISTS + guarded DO blocks. Safe to re-run.
-- ============================================================================


-- ============================================================================
-- 1. TABLE
-- ============================================================================
-- ON DELETE CASCADE on secret_key_id:
--   When a secret_key is deleted (e.g. tenant tear-down via CASCADE from
--   academies), the matching auth row is dead weight — drop it too.
--   Note this only deletes the secret_key_auth row; the auth.users row for
--   the student survives (purging student data is a separate explicit op).
CREATE TABLE IF NOT EXISTS public.secret_key_auth (
  secret_key_id        UUID         PRIMARY KEY
                                    REFERENCES public.secret_keys(id) ON DELETE CASCADE,
  auth_email           TEXT         NOT NULL UNIQUE,
  auth_password_hash   TEXT         NOT NULL,
  created_at           TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

-- Index on the lookup key. The PK already indexes secret_key_id; this one
-- supports reverse lookups (auth_email → secret_key) which the provisioning
-- flow will eventually need.
CREATE INDEX IF NOT EXISTS idx_secret_key_auth_email
  ON public.secret_key_auth(auth_email);


-- ============================================================================
-- 2. ROW LEVEL SECURITY
-- ============================================================================
-- Strategy: lock the table down completely for client traffic. Only the
-- service_role (bypasses RLS) and super_admin (via is_admin()) can touch it.
--
-- The edge function uses service_role, so its access doesn't depend on any
-- policy below. The single policy here exists so a super_admin can poke at
-- the table from SQL Editor for debugging.

ALTER TABLE public.secret_key_auth ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS super_admin_full_access_secret_key_auth ON public.secret_key_auth;
CREATE POLICY super_admin_full_access_secret_key_auth
  ON public.secret_key_auth
  FOR ALL
  USING      (public.is_admin())
  WITH CHECK (public.is_admin());

-- Deliberately NO policies for anon, authenticated students, or academy
-- owners. With RLS enabled and no matching policy, every query they run
-- returns zero rows / fails — which is the intent.


-- ============================================================================
-- DONE — next migration:
--   005_secret_key_provisioning.sql  (helper to atomically create a student
--                                     auth.users row + secret_key_auth row;
--                                     called by the academy_owner dashboard)
-- ============================================================================
