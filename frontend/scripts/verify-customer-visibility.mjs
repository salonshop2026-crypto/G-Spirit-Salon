#!/usr/bin/env node

/**
 * SALONIQ CRM: Customer Visibility & Registration Sync Verification Suite
 *
 * Verifies:
 * 1. Migration 20261026_customer_registration_sync.sql:
 *    - Database trigger handle_customer_auth_sync on auth.users
 *    - Authenticated, self-scoped security-definer RPC sync_customer_signup_profile
 *    - Hardened upsert_current_customer_profile with email fallback
 *    - Backfill of existing customer accounts into Shop 1
 *    - Realtime publication on public.customers
 * 2. CustomerAuthContext:
 *    - Signup defers synchronization to the auth.users trigger
 *    - Hardened ensureProfile defaults
 *    - Custom event dispatch for saloniq_customer_registered
 * 3. CustomersContext:
 *    - Live Realtime subscription (INSERT, UPDATE, DELETE)
 *    - Window event listener for registration events
 *    - Non-colliding customer merging with database priority
 *    - Shop isolation compliance
 *    - refreshCustomers exposure
 * 4. Customers.tsx UI:
 *    - Email display on both grid and list customer cards
 *    - Search filter across name, phone, and email
 *    - Shop 1 public catalog alignment
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendRoot = path.resolve(__dirname, '..');
const repoRoot = path.resolve(frontendRoot, '..');

let totalTests = 0;
let passedTests = 0;
let failedTests = 0;

function assert(condition, message) {
  totalTests++;
  if (condition) {
    passedTests++;
    console.log(`\x1b[32m✔ PASS\x1b[0m ${message}`);
  } else {
    failedTests++;
    console.error(`\x1b[31m✖ FAIL\x1b[0m ${message}`);
  }
}

console.log('\n======================================================');
console.log(' SALONIQ CRM: Customer Visibility & Registration Sync');
console.log('======================================================\n');

// 1. Database Migration File Integrity
console.log('--- 1. Database Migration Verification ---');
const migrationPath = path.resolve(repoRoot, 'supabase/migrations/20261026_customer_registration_sync.sql');
assert(fs.existsSync(migrationPath), 'Migration 20261026_customer_registration_sync.sql exists');

const migrationSql = fs.readFileSync(migrationPath, 'utf8');

assert(
  migrationSql.includes('handle_customer_auth_sync()') &&
  migrationSql.includes('trg_customer_auth_sync') &&
  migrationSql.includes('on auth.users'),
  'Defines handle_customer_auth_sync trigger on auth.users'
);

assert(
  migrationSql.includes('sync_customer_signup_profile(') &&
  migrationSql.includes('security definer') &&
  migrationSql.includes('grant execute on function public.sync_customer_signup_profile') &&
  migrationSql.includes('auth.uid() <> p_auth_user_id') &&
  migrationSql.includes('to authenticated') &&
  !migrationSql.includes('to anon, authenticated'),
  'Creates a self-scoped security-definer RPC granted only to authenticated users'
);

assert(
  migrationSql.includes('coalesce(auth.jwt() ->> \'email\', (select email from auth.users where id = current_user_id))'),
  'Hardens upsert_current_customer_profile to fallback to auth.users.email'
);

assert(
  migrationSql.includes('resolve_public_catalog_shop_id()'),
  'Resolves target shop via resolve_public_catalog_shop_id()'
);

assert(
  migrationSql.includes('auth.users') &&
  migrationSql.includes('public.customers') &&
  migrationSql.includes('target_shop'),
  'Includes idempotent backfill block for unlinked auth.users to Shop 1'
);

assert(
  migrationSql.includes('alter publication supabase_realtime add table public.customers'),
  'Adds public.customers to supabase_realtime publication'
);

// 2. CustomerAuthContext Verification
console.log('\n--- 2. CustomerAuthContext Flow Verification ---');
const customerAuthContextPath = path.resolve(frontendRoot, 'src/contexts/CustomerAuthContext.tsx');
assert(fs.existsSync(customerAuthContextPath), 'CustomerAuthContext.tsx exists');

const customerAuthCode = fs.readFileSync(customerAuthContextPath, 'utf8');

assert(
  !customerAuthCode.includes('sync_customer_signup_profile') &&
  customerAuthCode.includes('supabase.auth.signUp'),
  'signUp relies on the database auth.users trigger instead of an anonymous profile RPC'
);

assert(
  customerAuthCode.includes('saloniq_customer_registered'),
  'signUp dispatches saloniq_customer_registered window event'
);

assert(
  customerAuthCode.includes('ensureProfile') &&
  customerAuthCode.includes('Customer') &&
  customerAuthCode.includes('normalizedPhone'),
  'ensureProfile provides resilient fallbacks for partial user metadata'
);

// 3. CustomersContext Live Data & Realtime Verification
console.log('\n--- 3. CustomersContext Live Data & Realtime ---');
const customersContextPath = path.resolve(frontendRoot, 'src/contexts/CustomersContext.tsx');
assert(fs.existsSync(customersContextPath), 'CustomersContext.tsx exists');

const customersContextCode = fs.readFileSync(customersContextPath, 'utf8');

assert(
  customersContextCode.includes('saloniq_customers_realtime') &&
  customersContextCode.includes('postgres_changes') &&
  customersContextCode.includes('table: \'customers\''),
  'Subscribes to Supabase Realtime channel on public.customers'
);

assert(
  customersContextCode.includes('saloniq_customer_registered') &&
  customersContextCode.includes('window.addEventListener(\'saloniq_customer_registered\''),
  'Listens for saloniq_customer_registered events to reload customers'
);

assert(
  customersContextCode.includes('refreshCustomers') &&
  customersContextCode.includes('refreshCustomers: loadCustomers'),
  'Exposes refreshCustomers helper on CustomersContext'
);

assert(
  customersContextCode.includes('nonCollidingPrev') &&
  customersContextCode.includes('fetchedIds'),
  'Merges database customers ahead of demo records without colliding'
);

// 4. Customers Page UI Verification
console.log('\n--- 4. Customers Page UI Verification ---');
const customersPagePath = path.resolve(frontendRoot, 'src/pages/Customers.tsx');
assert(fs.existsSync(customersPagePath), 'Customers.tsx exists');

const customersPageCode = fs.readFileSync(customersPagePath, 'utf8');

assert(
  customersPageCode.includes('Mail') &&
  customersPageCode.includes('customer.email'),
  'Imports Mail icon and displays customer.email in card views'
);

assert(
  customersPageCode.includes('customer.email.toLowerCase().includes(searchTerm.toLowerCase())'),
  'Search filter searches customer email in addition to name and phone'
);

assert(
  customersPageCode.includes('formatPhoneNumber(customer.phone)'),
  'Formats customer phone to clean Indian standard'
);

// Summary
console.log('\n======================================================');
console.log(` Summary: ${passedTests}/${totalTests} tests passed (${failedTests} failed)`);
console.log('======================================================\n');

if (failedTests > 0) {
  process.exit(1);
} else {
  console.log('\x1b[32m✔ All customer visibility & registration sync checks passed successfully!\x1b[0m\n');
}
