import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

console.log('================================================================');
console.log(' SALONIQ CRM: Complete Public Website Booking Flow Verifier');
console.log('================================================================\n');

const homePagePath = fileURLToPath(new URL('../src/public-ui/pages/HomePage.tsx', import.meta.url));
const servicesPagePath = fileURLToPath(new URL('../src/public-ui/pages/ServicesPage.tsx', import.meta.url));
const accountPagePath = fileURLToPath(new URL('../src/public-ui/pages/AccountPage.tsx', import.meta.url));
const appointmentsContextPath = fileURLToPath(new URL('../src/contexts/AppointmentsContext.tsx', import.meta.url));
const migrationPath = fileURLToPath(new URL('../../supabase/migrations/20261023_public_catalog_shop_and_service_pricing.sql', import.meta.url));

if (!existsSync(homePagePath)) throw new Error(`HomePage.tsx not found at: ${homePagePath}`);
if (!existsSync(servicesPagePath)) throw new Error(`ServicesPage.tsx not found at: ${servicesPagePath}`);
if (!existsSync(accountPagePath)) throw new Error(`AccountPage.tsx not found at: ${accountPagePath}`);
if (!existsSync(appointmentsContextPath)) throw new Error(`AppointmentsContext.tsx not found at: ${appointmentsContextPath}`);
if (!existsSync(migrationPath)) throw new Error(`Migration not found at: ${migrationPath}`);

const homeCode = readFileSync(homePagePath, 'utf8');
const servicesCode = readFileSync(servicesPagePath, 'utf8');
const accountCode = readFileSync(accountPagePath, 'utf8');
const appointmentsContextCode = readFileSync(appointmentsContextPath, 'utf8');
const migrationCode = readFileSync(migrationPath, 'utf8');

let passedTests = 0;
function assert(condition, message) {
  if (!condition) {
    console.error(`✖ FAIL: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`✔ PASS: ${message}`);
  passedTests++;
}

// -------------------------------------------------------------
// Suite 1: Home Page Service Cards Navigation & Pre-Selection
// -------------------------------------------------------------
console.log('\n--- 1. Home Page Service Selection Navigation ---');

assert(
  homeCode.includes('to: `/services?selected=${encodeURIComponent(s.id)}&serviceName=${encodeURIComponent(s.name)}&gender=${encodeURIComponent(g)}`'),
  'dynamicGenderCatalog links each live service card with encoded service and gender details'
);

assert(
  homeCode.includes('selected=srv-color-full') &&
  homeCode.includes('selected=srv-styling-ironing') &&
  homeCode.includes('selected=srv-skin-facial') &&
  homeCode.includes('selected=srv-massage-regular-oil'),
  'Featured women fallback service cards link to canonical service IDs'
);

assert(
  homeCode.includes('selected=srv-haircut-men-dry') &&
  homeCode.includes('selected=srv-shave-beardshape') &&
  homeCode.includes('selected=srv-cleanup-dtan') &&
  homeCode.includes('selected=srv-massage-regular-oil'),
  'Featured men fallback service cards link to canonical service IDs'
);

// -------------------------------------------------------------
// Suite 2: Services Page Query Parsing & Selection Persistence
// -------------------------------------------------------------
console.log('\n--- 2. Services Page Auto-Selection & State Persistence ---');

assert(
  servicesCode.includes('useSearchParams') && servicesCode.includes('searchParams.get("selected")'),
  'ServicesPage parses URL query parameters for "selected"'
);

assert(
  servicesCode.includes('sessionStorage.getItem(\'saloniq_public_booking_services_cache\')') ||
  servicesCode.includes('sessionStorage.getItem(\'saloniq_public_booking_service_ids\')'),
  'ServicesPage hydrates selected services from sessionStorage on load'
);

assert(
  servicesCode.includes('sessionStorage.setItem(\'saloniq_public_booking_service_ids\', JSON.stringify(ids))'),
  'ServicesPage keeps saloniq_public_booking_service_ids in sync on selection changes'
);

assert(
  servicesCode.includes('handledParamRef') &&
  servicesCode.includes('found.genderApplicable === \'Women\'') &&
  servicesCode.includes('setGender(\'Women\')') &&
  servicesCode.includes('setGender(\'Men\')'),
  'ServicesPage automatically switches gender tab to match the selected treatment'
);

assert(
  servicesCode.includes('setSelectedServices((prev) => {') &&
  servicesCode.includes('toast.success(`Selected ${cardItem.name}'),
  'ServicesPage automatically adds matched service to selection and alerts customer'
);

// -------------------------------------------------------------
// Suite 3: Account Page Guest & Member Booking Flow
// -------------------------------------------------------------
console.log('\n--- 3. Account Page Guest & Member Booking Flow ---');

assert(
  accountCode.includes('bookingPhone') && accountCode.includes('setBookingPhone'),
  'AccountPage maintains customer booking phone state'
);

assert(
  accountCode.includes('phoneToUse.length < 8') &&
  accountCode.includes('Please enter a valid 10-digit mobile number.'),
  'AccountPage validates mobile number before submitting public appointment'
);

assert(
  accountCode.includes('POPULAR_TIME_SLOTS') &&
  accountCode.includes('Select Time Slot:'),
  'AccountPage provides quick-select salon time slots (9 AM - 8 PM)'
);

assert(
  accountCode.includes('toDatabaseTime(bookingTime)'),
  'AccountPage formats time to database format via toDatabaseTime'
);

assert(
  accountCode.includes('guestTab === "book"') &&
  accountCode.includes('Book as Guest') &&
  accountCode.includes('Sign In First'),
  'AccountPage supports guest booking without forcing unauthenticated customers to log in'
);

assert(
  accountCode.includes('confirmedBooking') &&
  accountCode.includes('Appointment Confirmed!') &&
  accountCode.includes('Reference:'),
  'AccountPage renders appointment confirmation card with reference ID upon success'
);

assert(
  accountCode.includes('new CustomEvent(\'saloniq_appointment_created\''),
  'AccountPage dispatches saloniq_appointment_created window event upon booking'
);

// -------------------------------------------------------------
// Suite 4: Admin Dashboard Real-Time Synchronization
// -------------------------------------------------------------
console.log('\n--- 4. Admin Dashboard Real-Time Synchronization ---');

assert(
  appointmentsContextCode.includes('supabase\n      .channel(`public:appointments:${activeShopId}`)') ||
  (appointmentsContextCode.includes('channel(`public:appointments:') &&
   appointmentsContextCode.includes('postgres_changes') &&
   appointmentsContextCode.includes('void loadAppointments()')),
  'AppointmentsContext subscribes to Supabase Realtime channel for live appointment changes'
);

assert(
  appointmentsContextCode.includes('window.addEventListener(\'saloniq_appointment_created\', handleAppointmentCreated)'),
  'AppointmentsContext listens to local saloniq_appointment_created event for instant UI reload'
);

assert(
  appointmentsContextCode.includes('window.addEventListener(\'visibilitychange\', handleVisibilityChange)') &&
  appointmentsContextCode.includes('window.addEventListener(\'focus\', handleVisibilityChange)'),
  'AppointmentsContext refreshes appointments automatically on window focus and visibility change'
);

// -------------------------------------------------------------
// Suite 5: Database Server-Side Authority & Main Branch Isolation
// -------------------------------------------------------------
console.log('\n--- 5. Database Authority & Main Branch Isolation ---');

assert(
  migrationCode.includes('target_shop_id := public.resolve_public_catalog_shop_id()'),
  'Database RPC dynamically resolves server-authoritative main catalog shop'
);

assert(
  migrationCode.includes('from public.services') &&
  migrationCode.includes('where shop_id = target_shop_id and is_active = true and id = any(p_service_ids)'),
  'Database RPC validates service active status and calculates totals strictly on the server'
);

assert(
  migrationCode.includes('grant execute on function public.create_public_appointment(bigint[], text, text, date, time, text) to anon, authenticated'),
  'Database RPC create_public_appointment is authorized for both anon (guests) and authenticated members'
);

console.log(`\n================================================================`);
console.log(` ALL ${passedTests} PUBLIC BOOKING FLOW CHECKS PASSED SUCCESSFULLY!`);
console.log(`================================================================\n`);
