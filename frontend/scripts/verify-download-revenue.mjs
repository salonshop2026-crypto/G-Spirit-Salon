import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const dates = require('date-fns');
const source = fs.readFileSync(new URL('../src/components/DownloadDataTab.tsx', import.meta.url), 'utf8');
const code = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true },
}).outputText;
const date = dates.format(new Date(), 'yyyy-MM-dd');

function report({ branch = 1, monthly = false, transactions = [], orders = [], appointments = [] } = {}) {
  let result;
  let stateIndex = 0;
  const react = {
    useState: init => [stateIndex++ === 0 && monthly ? 'monthly' : typeof init === 'function' ? init() : init, () => {}],
    useEffect: () => {}, useCallback: fn => fn,
    useMemo: fn => { result = fn(); return result; }, createElement: () => null,
  };
  const modules = {
    react, 'date-fns': dates,
    '@/contexts/AppointmentsContext': { useAppointments: () => ({ appointments }) },
    '@/contexts/TallyContext': { useTally: () => ({ tallyItems: transactions }) },
    '@/contexts/StoreContext': { useStore: () => ({ orders }) },
    '@/contexts/StaffContext': { useStaff: () => ({ employees: [] }) },
    '@/contexts/ServicesContext': { useServices: () => ({ services: [] }) },
    '@/contexts/CustomersContext': { useCustomers: () => ({ customers: [] }) },
    '@/contexts/InventoryContext': { useInventory: () => ({ items: [] }) },
    '@/services/salonDataService': { getActiveShopIdSync: () => branch },
  };
  const exports = {};
  vm.runInNewContext(code, {
    exports, require: name => modules[name] || new Proxy({}, { get: () => () => null }),
  });
  exports.DownloadDataTab();
  return result.stats;
}
const paid = { id: 'paid', date, shopId: '1', paymentStatus: 'completed', totalCost: 230, services: [] };
const order = { id: 'order', shopId: 1, orderDate: date, totalAmount: 390, paymentStatus: 'pending', orderStatus: 'pending' };
const unpaidAppointment = { id: 'unpaid', date, shopId: '1', status: 'completed', paymentStatus: 'pending', total: 620, serviceIds: [] };
for (const monthly of [false, true]) {
  const input = { monthly, transactions: [paid], orders: [order], appointments: [unpaidAppointment] };
  assert.equal(report(input).totalRevenue, 230, 'Unpaid orders and completed-but-unpaid appointments add no revenue');
  assert.equal(report({ ...input, orders: [{ ...order, paymentStatus: 'completed' }] }).totalRevenue, 620);
  assert.equal(report({ ...input, orders: [{ ...order, paymentStatus: 'completed', orderStatus: 'cancelled' }] }).totalRevenue, 230);
  assert.equal(report({ ...input, branch: 2 }).totalRevenue, 0, 'Other branch revenue is excluded');
  assert.equal(report({ monthly }).totalRevenue, 0, 'Empty branch has zero revenue');
  assert.equal(report({ ...input, transactions: [{ ...paid, paymentStatus: 'pending' }] }).totalRevenue, 0);
  assert.equal(report({ ...input, orders: [{ ...order, shopId: undefined, paymentStatus: 'completed' }] }).totalRevenue, 230, 'Unscoped cached orders are excluded');
  assert.equal(report({ ...input, transactions: [{ ...paid, date: '2000-01-01' }], orders: [] }).totalRevenue, 0);
}
console.log('Download revenue checks passed: 16/16 (daily and monthly).');
