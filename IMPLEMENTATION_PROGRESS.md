# SALONIQ production integration progress

Updated: 2026-10-23

## Verified in this pre-deployment audit

- No migration, live DDL/DML, RLS change, credential rotation, or deployment was
  performed.
- The frontend targets Supabase project `poplkfmtyfwtabjkohnu`; required URL,
  publishable key, and API URL variables are present locally (values not recorded).
- The backend uses the Sydney session pooler on port 5432, database `postgres`, the
  project-qualified username, PostgreSQL driver, and required SSL mode. The local
  credential variables are present and `.env` is ignored.
- A Spring context run with `ddl-auto=none` authenticated to PostgreSQL, initialized
  Hibernate against PostgreSQL 17.11, and completed without schema writes.
- The live read-only audit found exactly one matching auth user and linked profile
  for the scoped account, currently `SUPER_ADMIN`, active, and linked to an existing
  shop. No other `SUPER_ADMIN` profile was found.
- `profiles_role_check` currently permits `SUPER_ADMIN`, `ADMIN`, `MANAGER`, `STAFF`,
  and `CUSTOMER`. The target conversion therefore affects exactly one row; the
  retirement migration affects zero data rows and replaces one check constraint.
- 31 live RLS policies and 5 database functions still mention `SUPER_ADMIN` together
  with `ADMIN`. They do not block conversion because the ADMIN branch remains, but
  their dead legacy branches should be removed later only through a separately
  reviewed RLS migration.
- Frontend and backend now keep `profiles.role` authoritative. MANAGER additionally
  requires a matching `shops.manager_id`; STAFF requires a matching
  `staff_members(profile_user_id, shop_id)`. Production session restoration no
  longer applies demo username/route role heuristics.
- Demo authentication remains development-only and maps owner/superadmin helpers to
  ordinary ADMIN. Production bundle scanning rejects known demo token/credential
  markers.

## Migration review and order

1. Back up/record the target UUID and current profile row, and run the read-only
   preflight queries again immediately before execution.
2. Execute `supabase_remove_superadmin_and_convert_admin.sql` by explicit approval.
   It is transactional, exact-email plus exact-auth-UUID scoped, checks one auth row
   and one linked profile, rejects unexpected roles/concurrent changes, and is
   idempotent when the target is already ADMIN.
3. Verify the committed target role, auth link, shop link, active state, and that the
   global `SUPER_ADMIN` count is zero.
4. Run real ADMIN/MANAGER/STAFF staging login and cross-shop RLS tests from
   `STAGING_AUTHORIZATION_CHECKLIST.md`.
5. Execute `supabase_retire_superadmin_role.sql` only after step 3 and separate
   approval. It locks `profiles`, requires zero legacy rows, transactionally replaces
   and validates the constraint, and is safe to rerun.
6. Update consolidated/baseline schema files so a future rebuild cannot reintroduce
   `SUPER_ADMIN`, then separately review removal of legacy RLS/function branches.
7. Configure production secrets/origins, deploy backend before frontend, run smoke
   tests, and monitor authentication failures.

Rollback before retirement: in a reviewed transaction, update only the captured
target UUID from ADMIN back to SUPER_ADMIN. Rollback after retirement must first
restore the previous role constraint, then restore only that UUID. Never use a
blanket role update. PostgreSQL transaction rollback protects both scripts before
commit; post-commit verification queries are read-only and cannot undo a commit.

## Test results

- Frontend TypeScript and production build: PASS. A 2.9 MB minified chunk warning
  remains; it is a performance concern, not a build failure.
- Production bundle safety test: PASS.
- Backend compilation and full suite: PASS, 10 tests, 0 failures/errors. This includes
  the live Spring/PostgreSQL context, missing-token/legacy-login rejection, CORS, and
  six authoritative role/shop resolver tests.
- Frontend lint: FAIL, 280 errors and 52 warnings across the pre-existing codebase.
  Important findings include conditional React hooks and many baseline typing/global
  configuration violations. This is a release-quality blocker even though TypeScript
  compilation passes.
- Real Supabase Auth login for ADMIN/MANAGER/STAFF: NOT RUN; no authorized staging
  credentials were available. Cross-shop write rejection is likewise not claimed.

## Production configuration status

Required and locally present: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`,
`VITE_API_URL`, `SUPABASE_DB_URL`, `SUPABASE_DB_USER`, `SUPABASE_DB_PASSWORD`, and
`SUPABASE_DB_DRIVER`.

Before deployment, explicitly set `APP_CORS_ALLOWED_ORIGINS` to the production
frontend origin. `SUPABASE_JWKS_URL` and `SUPABASE_JWT_ISSUER` are absent locally but
currently have correct project-specific defaults; set them explicitly in production
to prevent accidental project drift. Keep `VITE_ENABLE_DEMO_AUTH` false or unset.
Push variables are required only if remote web push is enabled. Mail variables are
required only if retired legacy mail endpoints are deliberately restored. A custom
`LOG_PATH` is optional. `LEGACY_JWT_SECRET` should remain absent.

## JWT rotation/deployment guidance

Active authentication uses Supabase asymmetric signing keys and JWKS, not the legacy
application secret. Deploy and verify JWKS/issuer-based backend validation before
removing any old secret. Supabase signing-key rotation should retain an overlap where
old and new public keys are available, allow at least the maximum access-token TTL,
then retire the old key after monitoring; coordinate the exact rotation in the
Supabase dashboard. Removing the unused legacy secret does not affect Supabase
sessions, but any still-deployed legacy-token consumer would reject its sessions.
Inventory those consumers first; use a dual-verification grace release if continuity
is required, otherwise schedule the cutover and communicate re-login.

## Remaining blockers

- Resolve the frontend lint baseline, prioritizing conditional-hook violations.
- Obtain dedicated staging accounts/fixtures and complete every item in the staging
  authorization checklist.
- Set explicit production CORS, issuer, and JWKS configuration in the deployment
  secret manager.
- Review and approve each migration separately in the order above.
- Align consolidated schema files and later remove dead legacy RLS/function role
  branches without broadening access.
