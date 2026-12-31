import assert from 'node:assert/strict';
import fs from 'node:fs';

const dashboard = fs.readFileSync(new URL('../src/pages/Index.tsx', import.meta.url), 'utf8');
const layout = fs.readFileSync(new URL('../src/components/Layout.tsx', import.meta.url), 'utf8');

const brief = fs.readFileSync(new URL('../src/components/OwnerBrief.tsx', import.meta.url), 'utf8');
assert.match(brief, /const appointmentSlide: Slide = .*title: 'Salon Appointments Revenue'.*summary: salon/);
assert.match(brief, /if \(manager\) return <ManagerBrief .*appointmentSlide=\{appointmentSlide\}/);
assert.match(brief, /const slides = \[\s*appointmentSlide,\s*\{ title: 'Store Sales Revenue'.*summary: store/);
assert.match(brief, /const slides: Slide\[\] = \[\s*appointmentSlide,\s*\{ title: 'Appointments'/);
for (const period of ['today','week','month','year']) assert.ok(brief.includes("['" + period + "',"));
assert.ok(dashboard.includes('!isAdmin && !isManagerView && revenueCardsVisible') && !dashboard.includes('store-revenue-heading'));
assert.ok(!dashboard.includes('View More Stats') && !dashboard.includes('Hide Extra Stats'), 'legacy hidden cards are removed');
assert.ok(dashboard.includes("item.paymentStatus === 'completed'") && dashboard.includes('collectionDay(item)'), 'appointment revenue uses completed persisted payments');
assert.ok(dashboard.includes("order.paymentStatus === 'completed'") && dashboard.includes("order.orderStatus !== 'cancelled'") && dashboard.includes('storeCollectionDay(order)'), 'store revenue uses completed non-cancelled persisted orders');
assert.ok(dashboard.includes('sameBranch(item, reportingShopId)') && dashboard.includes('sameBranch(order, reportingShopId)'), 'both revenue groups are branch-scoped');

assert.ok(layout.includes("Today's Appointments") && layout.includes('todayAppointmentsCount'), 'header exposes today appointment count');
assert.ok(layout.includes('Pending Payments') && layout.includes('pendingPaymentAmount'), 'header exposes pending payment amount');
assert.ok(layout.includes("'/manager/booking'") && layout.includes("'/admin/booking'"), 'appointment header card routes by role');
assert.ok(layout.includes("'/manager/tally'") && layout.includes("'/admin/tally'"), 'pending payment header card routes by role');

console.log('Admin/manager dashboard revenue rows and header status card checks passed.');
