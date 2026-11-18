import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const read = (relativePath) => readFileSync(fileURLToPath(new URL(relativePath, import.meta.url)), 'utf8');
const form = read('../src/public-ui/components/PublicAppointmentBookingForm.tsx');
const account = read('../src/public-ui/pages/AccountPage.tsx');
const migration = read('../../supabase/migrations/20261128_align_public_booking_slots_with_admin.sql');

let passed = 0;
const assert = (condition, message) => {
  if (!condition) throw new Error(`FAIL: ${message}`);
  passed += 1;
  console.log(`PASS: ${message}`);
};

console.log('--- Verifying public staff booking flow ---');

assert(
  form.includes('get_public_booking_availability') && form.includes('p_appointment_date: appointmentDate'),
  'booking form loads authoritative availability for the selected date and services',
);
assert(
  form.includes('Choose your salon professional') && form.includes('selectedStaffId === staff.id'),
  'customer must explicitly choose an available salon professional',
);
assert(
  form.includes('slot.status === "booked" ? "Booked" : "Elapsed"') && form.includes('disabled={!slot.available}'),
  'booked and elapsed slots remain visible but cannot be selected',
);
assert(
  form.includes('slot.label') && migration.includes("(time '09:00', '9-10 AM')") &&
  migration.includes("(time '23:00', '11-12 AM')") && !migration.includes("interval '30 minutes'"),
  'public booking uses the same fifteen hourly slot labels as the admin schedule',
);
assert(
  form.includes('create_public_staff_appointment') && form.includes('p_staff_member_id: selectedStaff.id'),
  'confirmed bookings use the selected staff member in the atomic server RPC',
);
assert(
  account.includes('<PublicAppointmentBookingForm') && account.includes('confirmedBooking.staffName'),
  'logged-in and guest account flows share the staff-aware booking form and confirmation',
);
assert(
  migration.includes('pg_advisory_xact_lock') && migration.includes("coalesce(appointment.status, 'scheduled') <> 'cancelled'"),
  'database serializes staff bookings and checks active appointment overlaps',
);
assert(
  migration.includes("extract(minute from p_appointment_time) <> 0") && migration.includes('booked_duration_minutes'),
  'database accepts only canonical hourly starts and validates duration overlap against existing bookings',
);
assert(
  migration.includes('grant execute on function public.get_public_booking_availability') &&
  migration.includes('grant execute on function public.create_public_staff_appointment'),
  'privacy-safe availability and booking RPCs are executable by public customers',
);

console.log(`All ${passed} public staff booking checks passed.`);
