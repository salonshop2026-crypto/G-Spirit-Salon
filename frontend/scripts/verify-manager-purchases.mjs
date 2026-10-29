import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = file => fs.readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
const compile = source => ts.transpileModule(source, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true,
} }).outputText;
let branch = 1, listener, value, cursor = 0, effects = [], nextEffects = [], ids = 0;
const states = [], requests = [];
const react = {
  createContext: () => ({ Provider: 'provider' }),
  createElement: (_, props) => { value = props.value; },
  useState: initial => {
    const index = cursor++;
    if (!(index in states)) states[index] = typeof initial === 'function' ? initial() : initial;
    return [states[index], next => { states[index] = typeof next === 'function' ? next(states[index]) : next; }];
  },
  useEffect: (fn, deps) => {
    const index = cursor++;
    if (!effects[index] || deps.some((dep, i) => dep !== effects[index].deps[i])) {
      effects[index]?.cleanup?.();
      nextEffects.push(() => { effects[index] = { deps, cleanup: fn() }; });
    }
  },
};
const database = { from: table => {
  assert.equal(table, 'purchases');
  const request = { filters: [] };
  requests.push(request);
  const query = {
    select: () => { request.action = 'select'; return query; },
    insert: row => { request.action = 'insert'; request.row = row; return query; },
    update: row => { request.action = 'update'; request.row = row; return query; },
    delete: () => { request.action = 'delete'; return query; },
    eq: (key, val) => { request.filters.push([key, val]); return query; },
    order: async () => ({ data: request.filters.some(([key, val]) => key === 'shop_id' && val === 1)
      ? [{ id: 'existing', invoice_number: 'MAIN-1', supplier_name: 'Supplier', total_amount: 100, paid_amount: 0 }] : [], error: null }),
    then: resolve => Promise.resolve({ error: null }).then(resolve),
  };
  return query;
} };
const exports = {};
vm.runInNewContext(compile(read('contexts/PurchasesContext.tsx')), {
  exports, console, localStorage: { setItem: () => {} },
  require: name => name === 'react' ? react : name === '@/lib/supabase' ? {
    supabase: database, isSupabaseConfigured: true,
  } : {
    createId: () => `new-${++ids}`, getActiveShopIdSync: () => branch,
    subscribeToActiveShop: fn => { listener = fn; return () => {}; },
    reportPersistenceError: (_, error) => { throw error; },
  },
});
function render() { cursor = 0; exports.PurchasesProvider({ children: null }); nextEffects.splice(0).forEach(fn => fn()); }
const flush = async () => { for (let i = 0; i < 8; i++) await Promise.resolve(); };
render(); await flush(); render();
assert.equal(value.purchases.length, 1);
branch = 2; listener(branch); render();
assert.equal(value.purchases.length, 0, 'Previous branch purchases disappear immediately');
await flush(); render();
assert.equal(value.purchases.length, 0, 'Empty branch does not retain previous invoices');
const purchase = await value.addPurchase({ invoiceNumber: 'BRANCH-2', supplierName: 'Supplier', supplierPhone: '',
  purchaseDate: '2026-10-29', items: [], totalAmount: 100, paidAmount: 100, paymentMode: 'Cash', paymentHistory: [] });
render();
assert.equal(requests.find(request => request.action === 'insert').row.shop_id, 2);
assert.equal(value.purchases[0].shopId, 2);
await value.updatePurchase(purchase.id, { notes: 'Updated' });
await value.deletePurchase(purchase.id);
for (const action of ['update', 'delete']) {
  assert.ok(requests.find(request => request.action === action).filters.some(([key, val]) => key === 'shop_id' && val === 2));
}

// Execute the actual receipt function with identically named items in two shops.
const inventory = read('contexts/InventoryContext.tsx');
const receipt = inventory.slice(inventory.indexOf('  const receivePurchaseItems ='), inventory.indexOf('  const sendSupply ='));
let items = [{ id: 'main', name: 'Shampoo', shopId: '1', stock: 10 }, { id: 'branch', name: 'Shampoo', shopId: '2', stock: 3 }];
const receipts = [];
vm.runInNewContext(compile(`${receipt}\nreceivePurchaseItems([{ productName: 'Shampoo', quantity: 5, rate: 20 }]);`), {
  exports: {}, items, activeShopId: 2, isSupabaseConfigured: true, createId: () => 'movement',
  supabase: { from: () => ({ upsert: async row => { receipts.push(row); return { error: null }; } }) },
  setItems: next => { items = next; }, setStockMovements: () => {}, localStorage: { setItem: () => {} },
});
await flush();
assert.equal(items.find(item => item.id === 'main').stock, 10);
assert.equal(items.find(item => item.id === 'branch').stock, 8);
assert.equal(receipts.length, 1);
assert.equal(receipts[0].id, 'branch');
assert.equal(receipts[0].shop_id, 2);
const nav = read('components/Layout.tsx');
assert.match(nav, /name: "Purchase",\s*href: "\/purchases",\s*managerHref: "\/manager\/purchases",\s*icon: ShoppingBag,\s*\}/);
assert.ok(read('App.tsx').includes('path="/manager/purchases"'));
console.log('Manager purchases checks passed: navigation, branch reload/empty state, scoped writes, and inventory isolation.');
