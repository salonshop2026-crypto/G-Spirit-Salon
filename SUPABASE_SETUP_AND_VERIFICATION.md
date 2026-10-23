# Supabase Setup & Verification Guide â€” G-SPIRIT Salon CRM

**Target Files**:
- Migration: `frontend/supabase_consolidated_migration_SECURE.sql`
- Demo Seed: `frontend/supabase_demo_seed_SECURE.sql`

## Canonical migration sequence

- For a brand-new empty project, use only
  `frontend/supabase_consolidated_migration_SECURE.sql`, followed optionally by
  `frontend/supabase_demo_seed_SECURE.sql` when demo data is explicitly wanted.
- Do not run the `FINAL`, non-secure, root-copy, or older consolidated variants;
  they are duplicate or superseded drafts. The canonical secure files above are
  already tracked in Git.
- Do not rerun the consolidated migration against the existing main project merely
  to update it. Review and apply narrowly scoped operational migrations instead.
- The role-retirement order is
  `supabase_remove_superadmin_and_convert_admin.sql` first, then
  `supabase_retire_superadmin_role.sql`. Both require separate manual approval and
  verification. Neither script is executed by application startup or deployment.
- `frontend/supabase_styles_migration.sql` is a feature migration for installations
  that predate the consolidated schema. Do not apply it after the consolidated
  migration without first verifying the target objects and policies.

---

## 1. Summary of Issues Found & Fixed

### A. Missing `profiles` Columns in Insert Grant
- **Issue**: The previous migration executed `GRANT INSERT (id, user_name, full_name, email, role, shop_id, phone_number, photo_url, gender, preferred_services) ON public.profiles TO authenticated;`. However, `gender` and `preferred_services` were omitted from the table definition, causing a fatal SQL syntax error on clean PostgreSQL instances (`ERROR: column "gender" of relation "profiles" does not exist`).
- **Fix**: Added `gender text check (gender in ('male','female','other'))` and `preferred_services text[] not null default '{}'` to `public.profiles` (`CREATE TABLE` and `ALTER TABLE`), aligning the schema with customer registration flows and validating the column-level grant.

### B. Device Privacy on Notification Reads & Dismissals
- **Issue**: `user_notification_reads` and `user_notification_dismissals` previously allowed `(auth.uid() IS NULL AND user_id IS NULL AND device_id IS NOT NULL)` on SELECT. Because any arbitrary string satisfied `device_id IS NOT NULL`, any unauthenticated visitor could scrape the read history and dismissal state of all guest devices.
- **Fix**: Revoked all direct table access from `anon` and `public` (`REVOKE ALL FROM anon, public;`). Database access is strictly restricted to authenticated users for their own rows (`user_id = auth.uid()`). Public guest notification state is maintained client-side in browser `localStorage` (`saloniq_user_reads_v4` and `saloniq_user_dismissals_v4`), preserving 100% of the UI experience without database scraping risks.

### C. Public `shops` & `staff_members` Data Leakage
- **Issue**: Unrestricted table-level SELECT on `public.shops` and `public.staff_members` exposed manager credentials (`manager_id`, `manager_name`, `manager_phone`, `manager_email`), owner details, and staff identity document paths to anonymous visitors.
- **Fix**:
  - `public.shops`: Revoked table SELECT from `anon`. Granted column-level SELECT on public business fields only: `id, shop_name, address, phone_number, email, logo_url, is_available, opening_hours, rating, created_at, updated_at`.
  - `public.staff_members`: Revoked table SELECT from `anon`. Granted column-level SELECT on public booking fields only: `id, shop_id, name, role, photo, available, specialties, rating, next_available, working_start, working_end, created_at`. Sensitive columns (`aadhaar_doc_url`, `aadhaar_number`, `pan_doc_url`, `pan_number`, `credits`, `credit_history`, `staff_type`, `user_name`, `profile_user_id`) cannot be queried anonymously.

### D. Store Order & Pricing Integrity
- **Issue**: Public store orders trusted client-submitted `total_amount`, item prices, and `payment_status`. An anonymous client could spoof item prices (e.g. â‚¹0.01 for a â‚¹1,200 product) or declare an unpaid order as `completed`.
- **Fix**:
  - Added BEFORE INSERT/UPDATE trigger `trg_validate_store_order_item` on `public.store_order_items`:
    - Enforces `quantity > 0` and parent order `order_status = 'pending'`.
    - Enforces catalog match: binds `price` directly to `store_products.price`.
    - Enforces branch consistency: verifies `store_products.shop_id = store_orders.shop_id`.
  - Added AFTER INSERT/UPDATE/DELETE trigger `trg_sync_store_order_total` on `public.store_order_items` to compute `store_orders.total_amount` as the server-calculated sum of all items.
  - Added BEFORE INSERT trigger `trg_validate_store_order_header` on `public.store_orders`: forces `order_status := 'pending'` and `payment_status := 'pending'` on public order submissions.
  - Revoked `UPDATE` and `DELETE` on `store_orders` and `store_order_items` from `anon, public`.

### E. Profile Privilege Protection & Manager Boundaries
- **Issue**: Table-level UPDATE grant risked non-admin users modifying `role`, `shop_id`, `is_active`, `staff_id`, `rating`, or verified government identity documents. Branch managers could also delete their shop or reassign `manager_id`.
- **Fix**:
  - Hardened BEFORE UPDATE trigger `trg_enforce_profile_privilege_protection` on `public.profiles`: blocks self-elevation, shop reassignment, and government ID tampering. Restricts managers strictly to staff/customers in their own shop without role elevation permissions.
  - Split `shops` management into `shops_admin_manage_policy` (full control) and `shops_manager_update_policy` (UPDATE only for own branch).
  - Added BEFORE UPDATE trigger `trg_enforce_shops_update_protection` on `public.shops`: prevents managers from altering `manager_id`, `owner_name`, `rating`, `id`, or `created_at`.

### F. Trusted Demo Account Reconciliation
- **Issue**: Hardcoding emails and automatically assigning `SUPER_ADMIN` or `MANAGER` roles upon user registration created a severe privilege escalation vector if public signups registered with those demo email addresses.
- **Fix**: Redesigned `public.reconcile_demo_profiles(p_require_email_confirmation boolean default true)`: verifies `email_confirmed_at IS NOT NULL` on `auth.users`, revoked from `public, anon, authenticated`, and restricted strictly to `service_role` and `postgres`.

### G. Identity Sequence Synchronization in Demo Seed
- **Issue**: Inserting explicit IDs for `public.shops` (1â€“7) and `public.services` (1â€“31) left identity sequences unaligned, causing subsequent table inserts to fail with unique constraint violations.
- **Fix**: Appended `setval` calls for `public.shops` and `public.services` identity sequences at the end of the demo seed script.

### H. Storage Bucket Privacy & Object Policies
- **Issue**: Missing explicit UPDATE policies on `storage.objects` for `styles-showcase` and `private_documents`.
- **Fix**: Configured explicit SELECT, INSERT, UPDATE, and DELETE policies across all 3 buckets (`styles-showcase`, `services`, `private_documents`). Enforced `public = false` on `private_documents` with folder isolation (`shop_<shop_id>/...`).

---

## 2. Execution Order for a Brand New Supabase Project

```mermaid
flowchart TD
    Step1["Step 1: Execute Schema Migration<br/>supabase_consolidated_migration_SECURE.sql"] --> Step2["Step 2: Execute Demo Seed<br/>supabase_demo_seed_SECURE.sql"]
    Step2 --> Step3["Step 3: Create Auth Users<br/>Supabase Dashboard -> Authentication"]
    Step3 --> Step4["Step 4: Run Trusted Reconciliation<br/>SELECT public.reconcile_demo_profiles(true);"]
    Step4 --> Step5["Step 5: Configure Application .env<br/>Connect Frontend & Backend"]
```

### Step 1: Execute Schema Migration
1. Log in to your new Supabase project dashboard.
2. Navigate to **SQL Editor** -> **New query**.
3. Paste the contents of `supabase_consolidated_migration_SECURE.sql`.
4. Click **Run**.
5. *Expected Result*: Successful execution creating extensions, 22 CRM tables, foreign keys, indexes, trigger functions, RLS policies, Storage buckets, and Realtime publications.

### Step 2: Execute Demo Data Seed
1. In the **SQL Editor**, open another **New query**.
2. Paste the contents of `supabase_demo_seed_SECURE.sql`.
3. Click **Run**.
4. *Expected Result*: Seeds 7 salon branches, 31 catalog services, staff members, customers, appointments, products, tallies, and synchronizes sequences.

### Step 3: Create Supabase Auth Accounts
Navigate to **Authentication** -> **Users** -> **Add user** -> **Create user** for each required account:

| Email | Role | Assigned Shop | Initial Password | Auto Confirm Email |
|---|---|---|---|---|
| `admin@gmail.com` | ADMIN | All Branches (pending business-rule confirmation) | Set securely in Dashboard | Checked (True) |
| `manager1@saloniq.demo` | MANAGER | Shop 1 (Koregaon Park) | Set securely in Dashboard | Checked (True) |
| `manager2@saloniq.demo` | MANAGER | Shop 2 (FC Road) | Set securely in Dashboard | Checked (True) |
| `priyanka@saloniq.demo` | STAFF | Shop 1 (Koregaon Park) | Set securely in Dashboard | Checked (True) |
| `rahul@saloniq.demo` | STAFF | Shop 1 (Koregaon Park) | Set securely in Dashboard | Checked (True) |
| `deepak@saloniq.demo` | STAFF | Shop 2 (FC Road) | Set securely in Dashboard | Checked (True) |
| `sunita@saloniq.demo` | STAFF | Shop 1 (Koregaon Park) | Set securely in Dashboard | Checked (True) |
| `meera@saloniq.demo` | STAFF | Shop 2 (FC Road) | Set securely in Dashboard | Checked (True) |

> [!IMPORTANT]
> Always check **Auto Confirm Email** when creating these users in the dashboard. If you did not auto-confirm email or are testing in local development without email verification, run `SELECT public.reconcile_demo_profiles(false);`. Otherwise, run `SELECT public.reconcile_demo_profiles(true);`.

### Step 4: Run Trusted Role & Profile Reconciliation
In the **SQL Editor**, run:
```sql
-- Pass false if accounts were created without confirmed email, or true to require verified email:
select public.reconcile_demo_profiles(false);
```
*Result*: Links the verified `auth.users(id)` to `public.profiles`, assigns their roles, assigns `shops.manager_id`, and connects `staff_members.profile_user_id`.

---

## 3. Required Supabase Dashboard Configuration

### Authentication Settings
1. Navigate to **Authentication** -> **Providers** -> **Email**.
   - Enable Email Provider: **ON**.
   - Confirm Email: **Recommended ON** for production.
2. Navigate to **Authentication** -> **URL Configuration**.
   - Site URL: `https://www.gspiritsalon.com`.
   - Redirect URLs: Add the exact production recovery URL `https://www.gspiritsalon.com/reset-password`.
   - Keep `http://localhost:3000/reset-password` only for local development.

### Storage Settings
Verify under **Storage** -> **Buckets**:
- `styles-showcase`: Public bucket (**ON**).
- `services`: Public bucket (**ON**).
- `private_documents`: Private bucket (**OFF**). Allowed MIME types: PDF, JPEG, PNG, WEBP. Max file size: 5MB.

### Database Realtime
Verify under **Database** -> **Replication**:
- Publication `supabase_realtime` must include:
  - `public.styles_showcase`
  - `public.hero_banners`
  - `public.public_notifications`
  - `public.appointments`

---

## 4. Required Environment Variables

### Frontend (`frontend/.env`)
```env
# Supabase Public API Configuration (Safe for client browsers)
VITE_SUPABASE_URL=https://<your-project-id>.supabase.co
VITE_SUPABASE_ANON_KEY=eyJh...<your-anon-key>

# Application Configuration
VITE_API_URL=http://localhost:8080/api
```

> [!CAUTION]
> Never place the Supabase `service_role` key in `frontend/.env` or any client-side file. The `service_role` key bypasses Row Level Security and must only be stored in secure backend server environments.

### Spring Boot Backend (`backend/.env` or `application.properties`)
```properties
# Spring Boot Database Connection (Direct PostgreSQL JDBC)
SUPABASE_DB_URL=jdbc:postgresql://<session-pooler-host>:5432/postgres?sslmode=require
SUPABASE_DB_USER=postgres.<your-project-id>
SUPABASE_DB_PASSWORD=<your-database-password>
SUPABASE_DB_DRIVER=org.postgresql.Driver

# Hibernate DDL configuration
spring.jpa.hibernate.ddl-auto=none
spring.jpa.show-sql=false

# Application Security
jwt.secret=${LEGACY_JWT_SECRET:}
server.port=8080
```

---

## 5. Post-Migration Verification Checklist & SQL Test Suite

Run these tests in the Supabase **SQL Editor** to confirm that security policies, constraints, and data isolation are working as intended.

### Check 1: Verify All 22 CRM Tables & RLS Status
```sql
select
  t.table_name,
  p.rowsecurity as rls_enabled,
  count(c.column_name) as column_count
from information_schema.tables t
join pg_tables p on p.tablename = t.table_name and p.schemaname = 'public'
join information_schema.columns c on c.table_name = t.table_name and c.table_schema = 'public'
where t.table_schema = 'public'
  and t.table_name in (
    'shops', 'profiles', 'services', 'staff_members', 'customers', 'appointments',
    'inventory_items', 'inventory_in_use', 'store_products', 'store_orders',
    'store_order_items', 'tally_items', 'expenses', 'purchases', 'staff_expenses',
    'styles_showcase', 'customer_saved_styles', 'hero_banners', 'public_notifications',
    'user_notification_reads', 'user_notification_dismissals', 'push_subscriptions', 'profile_private_documents', 'staff_private_documents'
  )
group by t.table_name, p.rowsecurity
order by t.table_name;
```
- **Expected Result**: 24 rows returned (22 CRM operational tables + 2 secure private document registry tables); `rls_enabled` is `true` for all tables.

### Check 2: Verify Anonymous Notification Privacy
```sql
set role anon;
-- Should return 0 rows or permission denied
select * from public.user_notification_reads;
select * from public.user_notification_dismissals;
reset role;
```
- **Expected Result**: 0 rows or permission denied.

### Check 3: Verify Anonymous Shop Data Columns (No Manager Leak)
```sql
set role anon;
-- Allowed public columns
select id, shop_name, address, opening_hours from public.shops limit 2;

-- Denied administrative columns (Must fail with permission denied)
select manager_id, manager_phone, manager_email from public.shops limit 2;
reset role;
```
- **Expected Result**: Public query succeeds; query targeting `manager_phone` fails with `permission denied for column manager_phone of relation shops`.

### Check 4: Verify Anonymous Staff Data Columns (No Aadhaar/PAN Leak)
```sql
set role anon;
-- Allowed public booking columns
select id, name, role, available, specialties from public.staff_members limit 2;

-- Denied private columns (Must fail with permission denied)
select aadhaar_number, pan_number, phone_number, credits from public.staff_members limit 2;
reset role;
```
- **Expected Result**: Public booking columns succeed; query targeting `aadhaar_number` fails with `permission denied for column aadhaar_number of relation staff_members`.

### Check 5: Verify Store Order Price Tamper Protection
```sql
set role anon;
-- 1. Insert test order header
insert into public.store_orders (
  id, shop_id, order_number, customer_name, customer_phone, total_amount, order_status, payment_status
) values (
  'a0000000-0000-4000-8000-000000000001', 1, 'ORD-VERIFY-01', 'Test Client', '+91 99999 00000', 0, 'pending', 'pending'
);

-- 2. Insert line item with spoofed price â‚¹0.50 (Catalog price is â‚¹850.00)
insert into public.store_order_items (
  id, order_id, product_id, product_name, price, quantity
) values (
  'b0000000-0000-4000-8000-000000000001',
  'a0000000-0000-4000-8000-000000000001',
  '00000000-0000-4000-8000-000000000401', -- Argan Hair Serum (â‚¹850.00)
  'Professional Argan Hair Serum',
  0.50,
  3
);

-- 3. Verify server override and total calculation
select price, quantity from public.store_order_items where id = 'b0000000-0000-4000-8000-000000000001';
select total_amount, order_status, payment_status from public.store_orders where id = 'a0000000-0000-4000-8000-000000000001';
reset role;
```
- **Expected Result**:
  - `price` is automatically corrected to `850.00`.
  - `total_amount` is automatically calculated as `2550.00` (`850.00 * 3`).
  - `order_status` and `payment_status` remain `pending`.

### Check 6: Verify Identity Sequence Alignment
```sql
-- Attempt inserting a new shop without explicit ID
insert into public.shops (shop_name, address, opening_hours)
values ('Test Branch Hinjawadi', 'Phase 1, Hinjawadi, Pune', '10:00 AM - 08:00 PM')
returning id, shop_name;
```
- **Expected Result**: Inserts successfully with `id >= 8` without unique constraint collisions.

---

## 6. How to Verify Shop-Level Data Isolation & Private Storage

### Testing Shop Isolation Between Managers
```sql
-- Simulate Manager 1 (Shop 1 - Koregaon Park)
set role authenticated;
set request.jwt.claim.sub = '00000000-0000-4000-8000-000000000002';

-- Query customers: should only return Shop 1 customers
select shop_id, count(*) from public.customers group by shop_id;

-- Attempt updating Shop 2 appointment (Must affect 0 rows or fail)
update public.appointments
set status = 'completed'
where shop_id = 2;

-- Attempt altering Shop 1 manager assignment (Must fail via trigger)
update public.shops
set manager_id = '00000000-0000-4000-8000-000000000999'
where id = 1;
reset role;
```
- **Expected Outcome**:
  - Only `shop_id = 1` rows are returned.
  - Updates on other shops affect `0 rows`.
  - Altering `manager_id` throws: `ERROR: Unauthorized: Branch managers cannot alter shop manager assignment`.

### Testing Private Storage Bucket Isolation
```sql
-- Anonymous attempt to list private identity documents
set role anon;
select name from storage.objects where bucket_id = 'private_documents';
reset role;
```
- **Expected Outcome**: Returns `0 rows`. Anonymous users cannot list or download files from `private_documents`.

---

## 7. Limitations & Staging Notes

1. **Spring Boot Table Auto-Creation**: The Spring Boot backend uses `spring.jpa.hibernate.ddl-auto=update`. When Spring Boot starts up, Hibernate will automatically create the 7 complementary backend tables (`shop_info`, `shop_user`, `user_auth`, `service_info`, `materials`, `material_transaction`, `password_reset_otp`). If your environment disables DDL generation, run the optional backend DDL block provided in Section 2 of the final report.
2. **Cloudinary Integration**: When implementing Cloudinary for public image uploads, store uploaded asset URLs directly into the existing `photo_url`, `image_url`, and `photo` columns across `services`, `store_products`, `hero_banners`, and `styles_showcase`. No database schema changes are required for Cloudinary integration.
3. **Password Security**: Never insert raw passwords directly into `auth.users` via SQL. Always use the Supabase Dashboard UI or the Supabase Admin API (`supabase.auth.admin.createUser`) to ensure cryptographic hashing via bcrypt.
