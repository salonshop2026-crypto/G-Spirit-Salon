import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

console.log('--- Verifying Mobile Booking Button Visibility & Functionality ---\n');

const bookingPath = fileURLToPath(new URL('../src/pages/Booking.tsx', import.meta.url));
const servicesPagePath = fileURLToPath(new URL('../src/public-ui/pages/ServicesPage.tsx', import.meta.url));
const accountPagePath = fileURLToPath(new URL('../src/public-ui/pages/AccountPage.tsx', import.meta.url));
const mobileNavPath = fileURLToPath(new URL('../src/components/navigation/MobileBottomNav.tsx', import.meta.url));
const mobileTabBarPath = fileURLToPath(new URL('../src/public-ui/components/MobileTabBar.tsx', import.meta.url));
const staffSelectorPath = fileURLToPath(new URL('../src/components/StaffAndTimeSelector.tsx', import.meta.url));

if (!existsSync(bookingPath)) throw new Error(`Booking.tsx not found at: ${bookingPath}`);
if (!existsSync(servicesPagePath)) throw new Error(`ServicesPage.tsx not found at: ${servicesPagePath}`);
if (!existsSync(accountPagePath)) throw new Error(`AccountPage.tsx not found at: ${accountPagePath}`);
if (!existsSync(mobileNavPath)) throw new Error(`MobileBottomNav.tsx not found at: ${mobileNavPath}`);
if (!existsSync(mobileTabBarPath)) throw new Error(`MobileTabBar.tsx not found at: ${mobileTabBarPath}`);
if (!existsSync(staffSelectorPath)) throw new Error(`StaffAndTimeSelector.tsx not found at: ${staffSelectorPath}`);

const bookingCode = readFileSync(bookingPath, 'utf8');
const servicesCode = readFileSync(servicesPagePath, 'utf8');
const accountCode = readFileSync(accountPagePath, 'utf8');
const mobileNavCode = readFileSync(mobileNavPath, 'utf8');
const mobileTabBarCode = readFileSync(mobileTabBarPath, 'utf8');
const staffSelectorCode = readFileSync(staffSelectorPath, 'utf8');

let passedTests = 0;
function assert(condition, message) {
  if (!condition) {
    console.error(`FAILED: ${message}`);
    throw new Error(`Assertion failed: ${message}`);
  }
  console.log(`PASS: ${message}`);
  passedTests++;
}

// -------------------------------------------------------------
// Suite 1: CRM Booking Screens - Sticky Action Bar & Bottom Nav Clearance
// -------------------------------------------------------------
console.log('\n[Suite 1: CRM Booking Screens - Sticky Action Bar & Bottom Nav Clearance]');

assert(
  mobileNavCode.includes('fixed inset-x-0 bottom-0 z-40 md:hidden') && mobileNavCode.includes('h-14'),
  'MobileBottomNav is fixed at bottom with height h-14 (3.5rem / 56px) and z-40'
);

assert(
  bookingCode.includes('bottom-[calc(3.5rem+env(safe-area-inset-bottom,0px)+0.5rem)]'),
  'Booking.tsx sticky bar is elevated with bottom-[calc(3.5rem+env(safe-area-inset-bottom,0px)+0.5rem)], floating above the 3.5rem MobileBottomNav'
);

assert(
  bookingCode.includes('z-50') && bookingCode.includes('md:hidden fixed'),
  'Booking.tsx sticky bar has z-50 (rendering above z-40 bottom nav) and md:hidden'
);

assert(
  bookingCode.includes('pb-36 sm:pb-40 md:pb-5'),
  'Booking.tsx Step 1 CardContent provides pb-36 sm:pb-40 on mobile when services are selected, preventing content from being obscured'
);

assert(
  bookingCode.includes('md:pb-5'),
  'Booking.tsx preserves md:pb-5 on desktop (>=768px), maintaining original desktop spacing'
);
assert(
  bookingCode.includes('hidden md:block mt-6 p-4 sm:p-5 bg-gradient-to-r from-amber-500/15 via-amber-500/10 to-transparent rounded-2xl border-2 border-amber-500 shadow-lg'),
  'Booking.tsx preserves desktop summary bar (>=768px) with unchanged styles and layout'
);

assert(
  bookingCode.includes('xs:hidden') && bookingCode.includes('Book Now →') &&
  bookingCode.includes('hidden xs:inline') && bookingCode.includes('Next: Staff & Time →'),
  'Booking.tsx renders compact "Book Now →" on ultra-narrow screens (<375px) and full "Next: Staff & Time →" on xs+'
);

// -------------------------------------------------------------
// Suite 2: Public Website Services Page - Floating Booking Summary Bar
// -------------------------------------------------------------
console.log('\n[Suite 2: Public Website Services Page - Floating Booking Summary Bar]');

assert(
  mobileTabBarCode.includes('fixed inset-x-0 bottom-0 z-40') && mobileTabBarCode.includes('glass-footer'),
  'Public MobileTabBar is fixed at bottom with z-40'
);

assert(
  servicesCode.includes('max-md:bottom-[calc(4.25rem+env(safe-area-inset-bottom,0px))]'),
  'ServicesPage floating bar has max-md:bottom-[calc(4.25rem+env(safe-area-inset-bottom,0px))], floating above the public MobileTabBar'
);

assert(
  servicesCode.includes('z-30 max-md:z-50'),
  'ServicesPage floating bar elevates to max-md:z-50 on mobile (<768px) while strictly retaining original z-30 on desktop'
);

assert(
  servicesCode.includes('bottom-18') &&
  servicesCode.includes('sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[480px]'),
  'ServicesPage retains original desktop positioning classes (bottom-18, sm:w-[480px], sm:left-1/2)'
);

assert(
  servicesCode.includes('max-md:pb-32'),
  'ServicesPage main container adds max-md:pb-32 when services are selected, allowing the last service card to scroll clear'
);
assert(
  servicesCode.includes('pb-6'),
  'ServicesPage retains base pb-6 on desktop, keeping large screens unchanged'
);

assert(
  servicesCode.includes('className="md:hidden">Book Now</span>') &&
  servicesCode.includes('className="hidden md:inline">Book Appointment</span>'),
  'ServicesPage renders compact "Book Now" on mobile and original "Book Appointment" on desktop'
);

assert(
  servicesCode.includes('min-w-0 flex-1') && servicesCode.includes('shrink-0'),
  'ServicesPage floating bar prevents text/button squeeze on narrow mobile viewports'
);

assert(
  servicesCode.includes('to="/account?tab=appointments&booking=1"') &&
  servicesCode.includes('onClick={preparePublicBooking}'),
  'ServicesPage floating bar links to /account?tab=appointments&booking=1 and invokes preparePublicBooking'
);
assert(
  servicesCode.includes("sessionStorage.setItem('saloniq_public_booking_service_ids'"),
  'preparePublicBooking sets saloniq_public_booking_service_ids in sessionStorage'
);

// -------------------------------------------------------------
// Suite 3: Public Account Page - Booking State Synchronization
// -------------------------------------------------------------
console.log('\n[Suite 3: Public Account Page - Booking State Synchronization]');

assert(
  accountCode.includes("sessionStorage.getItem('saloniq_public_booking_service_ids')"),
  'AccountPage reads saloniq_public_booking_service_ids from sessionStorage'
);
assert(
  accountCode.includes('useEffect(() => {') &&
  accountCode.includes('setSelectedBookingIds(ids);') &&
  accountCode.includes('[searchParams]'),
  'AccountPage re-synchronizes selectedBookingIds whenever searchParams changes'
);

assert(
  accountCode.includes('searchParams.get("booking") === "1"') &&
  accountCode.includes('setActiveTab("appointments");'),
  'AccountPage automatically switches activeTab to "appointments" when booking=1 query parameter is set'
);

assert(
  accountCode.includes('if (customerAuth.profile?.name && !bookingName)') &&
  accountCode.includes('setBookingName(customerAuth.profile.name);'),
  'AccountPage automatically pre-fills customer name from auth profile'
);

assert(
  accountCode.includes('selectedBookingIds.length > 0') &&
  accountCode.includes('complete your appointment booking'),
  'AccountPage shows context-aware message informing customer of selected services prior to signing in'
);

assert(
  accountCode.includes("supabase.rpc('create_public_appointment'"),
  'AccountPage preserves create_public_appointment RPC submission'
);

assert(
  accountCode.includes('pb-24 md:pb-10') && accountCode.includes('pb-24 md:pb-12'),
  'AccountPage main containers add pb-24 on mobile (<768px) and preserve md:pb-10/md:pb-12 on desktop (>=768px)'
);

assert(
  accountCode.includes('w-full md:w-auto') && accountCode.includes('Confirm Appointment'),
  'AccountPage appointment form submit button is full-width on mobile (<768px) and md:w-auto on desktop (>=768px)'
);

// -------------------------------------------------------------
// Suite 4: Step 3 Confirmation Buttons Mobile Stacking & Desktop Layout
// -------------------------------------------------------------
console.log('\n[Suite 4: Step 3 Confirmation Buttons Mobile Stacking & Desktop Invariance]');

assert(
  bookingCode.includes('flex flex-col-reverse md:flex-row md:justify-between items-stretch md:items-center gap-2.5 md:gap-0 mt-6'),
  'Step 3 action buttons container stacks vertically on mobile (<768px) and restores exact horizontal justify-between at md: (>=768px)'
);

assert(
  bookingCode.includes('w-full md:w-auto h-10 md:h-9') && bookingCode.includes('← Back to Staff & Time'),
  'Step 3 "← Back to Staff & Time" button is full-width on mobile (<768px) and auto-width at md: (>=768px)'
);

assert(
  bookingCode.includes('w-full md:w-auto px-4 md:px-8 h-11 md:h-10 text-xs sm:text-sm md:text-sm') && bookingCode.includes('Confirm Appointment ✓'),
  'Step 3 "Confirm Appointment ✓" button is full-width with px-4 on mobile (<768px) and auto-width with px-8 at md: (>=768px)'
);

assert(
  bookingCode.includes('space-y-6 p-4 md:p-6 pt-5 pb-24 md:pb-6'),
  'Step 3 CardContent provides p-4 pb-24 on mobile (<768px) and restores md:p-6 md:pb-6 at md: (>=768px)'
);

// -------------------------------------------------------------
// Suite 5: Booking Top-Level Segmented Tabs (320px/360px Usability)
// -------------------------------------------------------------
console.log('\n[Suite 5: Booking Top-Level Segmented Tabs Usability & Desktop Invariance]');

assert(
  bookingCode.includes('grid grid-cols-4 gap-0.5 xs:gap-1 md:gap-1.5 max-w-full overflow-x-auto no-scrollbar'),
  'Booking top tabs keep clean 4-column layout with compact mobile gaps and md:gap-1.5 on desktop'
);

assert(
  bookingCode.includes('hidden xs:inline-block md:inline-block'),
  'Booking tab icons are hidden on ultra-narrow viewports (<375px) so all four labels fit without truncation, and shown at md: on desktop'
);

assert(
  bookingCode.includes('text-[10px] xs:text-[11px] md:text-sm font-bold'),
  'Booking tab typography scales cleanly from mobile to md: desktop'
);

assert(
  bookingCode.includes('className="md:hidden">Book</span>') &&
  bookingCode.includes('className="hidden md:inline">Book Appointment</span>'),
  'Booking tab Book renders compact "Book" on mobile and "Book Appointment" at md: on desktop'
);

assert(
  bookingCode.includes('className="md:hidden">Today</span>') &&
  bookingCode.includes('className="hidden md:inline">Today\'s Appointments</span>'),
  'Booking tab Today renders compact "Today" on mobile and "Today\'s Appointments" at md: on desktop'
);

assert(
  bookingCode.includes('className="md:hidden">Upcoming</span>') &&
  bookingCode.includes('className="hidden md:inline">Upcoming Appointments</span>'),
  'Booking tab Upcoming renders compact "Upcoming" on mobile and "Upcoming Appointments" at md: on desktop'
);

assert(
  bookingCode.includes('className="md:hidden">History</span>') &&
  bookingCode.includes('className="hidden md:inline">Appointments History</span>'),
  'Booking tab History renders compact "History" on mobile and "Appointments History" at md: on desktop'
);

// -------------------------------------------------------------
// Suite 6: Mobile Bottom Scroll Clearance in Steps 2 & 3
// -------------------------------------------------------------
console.log('\n[Suite 6: Mobile Bottom Scroll Clearance in Steps 2 & 3]');

assert(
  bookingCode.includes('CardContent className="pt-5 pb-24 md:pb-6"'),
  'Step 2 CardContent has pb-24 on mobile (<768px) and md:pb-6 on desktop (>=768px)'
);

assert(
  bookingCode.includes('flex flex-wrap items-center gap-2') &&
  bookingCode.includes('flex flex-wrap items-center gap-1.5 bg-muted/60'),
  'Step 2 date header controls allow flex-wrap to prevent horizontal overflow on narrow mobile screens'
);

assert(
  staffSelectorCode.includes('min-w-28 md:min-w-32'),
  'StaffAndTimeSelector action buttons have min-w-28 on mobile (<768px) and md:min-w-32 on desktop (>=768px)'
);

console.log(`\n========================================`);
console.log(`All ${passedTests} tests passed successfully!`);
console.log(`========================================\n`);
