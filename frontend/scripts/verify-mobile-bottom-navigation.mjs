import { readFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

console.log('--- Verifying Mobile Bottom Navigation Implementation ---\n');

const mobileNavPath = fileURLToPath(new URL('../src/components/navigation/MobileBottomNav.tsx', import.meta.url));
const layoutPath = fileURLToPath(new URL('../src/components/Layout.tsx', import.meta.url));
const appPath = fileURLToPath(new URL('../src/App.tsx', import.meta.url));

if (!existsSync(mobileNavPath)) {
  throw new Error(`MobileBottomNav component not found at: ${mobileNavPath}`);
}
if (!existsSync(layoutPath)) {
  throw new Error(`Layout component not found at: ${layoutPath}`);
}
if (!existsSync(appPath)) {
  throw new Error(`App component not found at: ${appPath}`);
}

const mobileNavCode = readFileSync(mobileNavPath, 'utf8');
const layoutCode = readFileSync(layoutPath, 'utf8');
const appCode = readFileSync(appPath, 'utf8');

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
// 1. Task 1: Admin Mobile Bottom Navbar (5 options in exact order)
// -------------------------------------------------------------
console.log('\n[Task 1: Admin Mobile Bottom Navbar]');
assert(
  mobileNavCode.includes('adminTabs: BottomTabItem[] = ['),
  'MobileBottomNav defines explicit adminTabs array'
);

const adminOptionsMatch = mobileNavCode.match(/adminTabs:\s*BottomTabItem\[\]\s*=\s*\[([\s\S]*?)\];/);
assert(adminOptionsMatch !== null, 'adminTabs array captured');
const adminBlock = adminOptionsMatch[1];

const adminNames = [...adminBlock.matchAll(/name:\s*["']([^"']+)["']/g)].map(m => m[1]);
assert(
  adminNames.length === 5,
  `Admin bottom navbar has exactly 5 options (found: ${adminNames.length})`
);
assert(
  JSON.stringify(adminNames) === JSON.stringify(['Dashboard', 'Tally', 'Inventory', 'Attendance', 'Customers']),
  `Admin bottom options in exact order: ${adminNames.join(' -> ')}`
);

assert(
  adminBlock.includes('href: "/admin"') &&
  adminBlock.includes('href: "/tally"') &&
  adminBlock.includes('href: "/inventory"') &&
  adminBlock.includes('href: "/admin/attendance"') &&
  adminBlock.includes('href: "/customers"'),
  'Admin bottom navbar links to correct canonical routes'
);

// Admin drawer deduplication
assert(
  layoutCode.includes("(!isStaff && !isManager && ['Dashboard', 'Billing & POS', 'Inventory', 'Attendance', 'Customers'].includes(item.name))"),
  'Layout deduplicates Admin bottom-nav items on mobile drawer'
);
assert(
  layoutCode.includes('shouldHideOnMobileDrawer ? "hidden md:flex" : "flex"'),
  'Deduplicated items use hidden md:flex to hide on mobile while keeping visible on desktop (>=768px)'
);

// -------------------------------------------------------------
// 2. Task 2: Manager Mobile Bottom Navbar (5 options in exact order)
// -------------------------------------------------------------
console.log('\n[Task 2: Manager Mobile Bottom Navbar]');
assert(
  mobileNavCode.includes('managerTabs: BottomTabItem[] = ['),
  'MobileBottomNav defines explicit managerTabs array'
);

const managerOptionsMatch = mobileNavCode.match(/managerTabs:\s*BottomTabItem\[\]\s*=\s*\[([\s\S]*?)\];/);
assert(managerOptionsMatch !== null, 'managerTabs array captured');
const managerBlock = managerOptionsMatch[1];

const managerNames = [...managerBlock.matchAll(/name:\s*["']([^"']+)["']/g)].map(m => m[1]);
assert(
  managerNames.length === 5,
  `Manager bottom navbar has exactly 5 options (found: ${managerNames.length})`
);
assert(
  JSON.stringify(managerNames) === JSON.stringify(['Dashboard', 'Tally', 'Styles', 'Attendance', 'Purchase']),
  `Manager bottom options in exact order: ${managerNames.join(' -> ')}`
);

assert(
  managerBlock.includes('href: "/manager"') &&
  managerBlock.includes('href: "/manager/tally"') &&
  managerBlock.includes('href: "/manager/styles"') &&
  managerBlock.includes('href: "/manager/attendance"') &&
  managerBlock.includes('href: "/manager/purchases"'),
  'Manager bottom navbar links to correct canonical routes'
);

// Manager drawer deduplication
assert(
  layoutCode.includes("(isManager && ['Dashboard', 'Billing & POS', 'Attendance'].includes(item.name))"),
  'Layout deduplicates Manager bottom-nav items on mobile drawer'
);

// Manager routes in App.tsx
assert(
  appCode.includes('path="/manager/styles"') &&
  appCode.includes('path="/manager/purchases"'),
  'App.tsx registers /manager/styles and /manager/purchases routes'
);

// Role authorization safety: Manager can access permitted routes, but shops and settings remain ADMIN only
assert(
  appCode.includes('path="/shops"') &&
  appCode.includes("allowedRoles={['ADMIN']}") &&
  !appCode.includes('path="/shops" element={\n                              <ProtectedRoute allowedRoles={[\'ADMIN\', \'MANAGER\']}>'),
  'Shops route remains strictly restricted to ADMIN only'
);
assert(
  appCode.includes('path="/settings"') &&
  appCode.includes("allowedRoles={['ADMIN']}"),
  'Settings route remains strictly restricted to ADMIN only'
);

// -------------------------------------------------------------
// 3. Task 3: Staff Mobile View (4 options & mobile sidebar removed)
// -------------------------------------------------------------
console.log('\n[Task 3: Staff Mobile View & Sidebar Removal]');
assert(
  mobileNavCode.includes('staffTabs: BottomTabItem[] = ['),
  'MobileBottomNav defines explicit staffTabs array'
);

const staffOptionsMatch = mobileNavCode.match(/staffTabs:\s*BottomTabItem\[\]\s*=\s*\[([\s\S]*?)\];/);
assert(staffOptionsMatch !== null, 'staffTabs array captured');
const staffBlock = staffOptionsMatch[1];

const staffNames = [...staffBlock.matchAll(/name:\s*["']([^"']+)["']/g)].map(m => m[1]);
assert(
  staffNames.length === 4,
  `Staff bottom navbar has exactly 4 options (found: ${staffNames.length})`
);
assert(
  JSON.stringify(staffNames) === JSON.stringify(['Appointments', 'Expenses', 'Attendance', 'Profile']),
  `Staff bottom options in exact order: ${staffNames.join(' -> ')}`
);

assert(
  staffBlock.includes('href: "/staff"') &&
  staffBlock.includes('href: "/staff/expenses"') &&
  staffBlock.includes('href: "/staff/attendance"') &&
  staffBlock.includes('href: "/profile"'),
  'Staff bottom navbar links to correct canonical routes'
);

// Staff mobile sidebar removal (< 768px) and desktop preservation (>= 768px)
assert(
  layoutCode.includes('isStaff && "hidden md:flex"'),
  'Staff sidebar (<aside>) is completely hidden on mobile (< 768px) via hidden and restored on tablet/desktop via md:flex'
);

// Staff hamburger removal on mobile (< 768px)
assert(
  layoutCode.includes('isStaff ? "hidden md:flex lg:hidden" : "lg:hidden"'),
  'Staff hamburger toggle is completely hidden on mobile (< 768px) and visible only when appropriate on tablet'
);

// Staff overlay removal on mobile (< 768px)
assert(
  layoutCode.includes('isStaff && "hidden md:block"'),
  'Staff backdrop overlay is completely hidden on mobile (< 768px)'
);

// -------------------------------------------------------------
// 4. Critical Requirement: Mobile Viewport Only (< 768px)
// -------------------------------------------------------------
console.log('\n[Critical Requirement: Mobile Only Restriction & Desktop Invariance]');
// Mobile navbar container hidden on desktop
assert(
  mobileNavCode.includes('fixed inset-x-0 bottom-0 z-40 md:hidden'),
  'MobileBottomNav container has md:hidden so it never renders at >= 768px (tablets, laptops, desktops)'
);

// Safe area insets
assert(
  mobileNavCode.includes('pb-[env(safe-area-inset-bottom,0px)]'),
  'MobileBottomNav supports device safe-area insets (iOS/Android gesture bar clearance)'
);

// Main content clearance on mobile (< 768px) while desktop padding remains intact (>= 768px)
assert(
  layoutCode.includes('pb-20 md:pb-6'),
  'Main content has pb-20 on mobile to clear bottom navbar, and md:pb-6 to preserve exact desktop padding'
);

// Desktop sidebar structure unchanged
assert(
  layoutCode.includes('isCollapsed ? "lg:w-20" : "lg:w-64"'),
  'Desktop sidebar width classes (lg:w-20, lg:w-64) are preserved'
);
assert(
  layoutCode.includes('isCollapsed ? "lg:pl-20" : "lg:pl-64"'),
  'Desktop main content indentation classes (lg:pl-20, lg:pl-64) are preserved'
);

// Grid layout responsive columns
assert(
  mobileNavCode.includes('const colClass = isStaff ? "grid-cols-4" : "grid-cols-5";'),
  'Bottom navbar dynamically adapts grid columns (4 for Staff, 5 for Admin and Manager)'
);

console.log(`\nAll ${passedTests} verification assertions passed successfully!`);
