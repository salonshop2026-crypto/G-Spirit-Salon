# SALONIQ staging authentication and authorization checklist

Run this only against an isolated staging Supabase project. Do not use service-role
credentials in the browser or in this checklist. Never paste tokens into logs or
commit test credentials.

## Fixtures

Create approved, disposable staging fixtures for two shops (`A` and `B`) and these
Supabase Auth users with matching `public.profiles` UUIDs:

- active `ADMIN` (a nullable shop is allowed);
- active `MANAGER_A` with `profiles.shop_id=A` and `shops.manager_id=user UUID`;
- active `STAFF_A` with `profiles.shop_id=A` and a matching
  `staff_members(profile_user_id, shop_id)` row;
- equivalent manager/staff users for shop B;
- inactive user; shopless manager; manager with a mismatched `shops.manager_id`;
- staff user with a missing or cross-shop `staff_members` link.

Record fixture UUIDs and row IDs in a secure test vault. Apply and remove fixtures
only through a separately approved staging seed/cleanup process.

## Real login and backend token tests

For ADMIN, MANAGER_A, and STAFF_A:

1. Log in through the normal UI with the account's email and password.
2. Confirm Supabase Auth returns a session and the UI resolves the role from
   `public.profiles`; manager/staff relationship validation must also pass.
3. In browser developer tools, confirm API calls target the configured
   `VITE_API_URL` and send `Authorization: Bearer <Supabase access token>`.
4. Call `GET /api/auth/me`; expect 200, the fixture UUID, the authoritative role,
   and the expected shop. Do not copy the token into test output.
5. Repeat with no token, a malformed token, an expired token, and a token from a
   different Supabase project; expect 401.
6. Try a wrong password; expect login failure and no stored authenticated user.
7. Try inactive, shopless manager/staff, and mismatched relationship fixtures;
   expect rejection. ADMIN may be shopless by design.

## RLS isolation tests

Use the public anon key plus each user's access token against Supabase REST. Test
every shop-owned table used by the CRM, including appointments, customers,
expenses, inventory, purchases, services, staff, store orders, and notifications.

For MANAGER_A and STAFF_A:

- own-shop SELECT returns only authorized rows;
- an explicit shop-B filter returns no rows (or 403, per policy);
- INSERT/UPDATE/DELETE targeting shop B is rejected and changes zero rows;
- attempts to change a row's `shop_id` from A to B are rejected;
- equivalent shop-B accounts cannot read or mutate shop-A fixtures.

For ADMIN, verify the deliberately approved cross-shop scope. Capture HTTP status,
row count, and post-test readback. Use disposable staging rows only and verify the
cleanup separately. A UI-hidden control is not proof of RLS enforcement.

## Demo-auth production rejection

1. Build with production mode and `VITE_ENABLE_DEMO_AUTH=false` (or unset).
2. Run `npm run test:production-safety`.
3. Attempt all demo usernames and local manager/staff credentials; each must fail.
4. Confirm no mock token is created and no demo password/token signature is present
   in built JavaScript. Demo helpers may work only in Vite development mode with
   the explicit ignored local variables.

## Pass criteria

All positive logins, `/api/auth/me`, negative-token cases, relationship failures,
and cross-shop RLS reads/writes must behave as above. Preserve redacted evidence.
Do not mark end-to-end authentication or tenant isolation verified until every
role has been tested with real staging credentials.
