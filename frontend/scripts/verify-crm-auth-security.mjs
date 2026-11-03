import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const read = file => fs.readFileSync(new URL(`../src/${file}`, import.meta.url), 'utf8');
const source = read('services/crmSession.ts');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText;
let tests = 0;
async function resolve(options = {}) {
  const calls = [];
  const identity = { id: 'verified-user', email: 'real@example.com', user_metadata: { role: 'ADMIN' } };
  const session = { access_token: 'verified-access-token', user: identity, expires_at: Date.now() / 1000 + 3600 };
  const profile = { id: identity.id, role: 'ADMIN', is_active: true, user_name: 'real', ...options.profile };
  const exports = {};
  const supabase = {
    auth: {
      getSession: async () => ({ data: { session: options.noSession ? null : { ...session, ...options.session } }, error: options.sessionError }),
      getUser: async token => { calls.push(['getUser', token]); return { data: { user: options.wrongIdentity ? { id: 'another-user' } : identity }, error: options.identityError }; },
    },
    from: table => {
      const filters = [];
      calls.push([table, filters]);
      const query = { select: () => query, eq: (key, value) => { filters.push([key, value]); return query; },
        maybeSingle: async () => ({ data: table === 'profiles' ? options.noProfile ? null : profile
          : options.noAssignment ? null : table === 'shops' ? { id: 2 } : { id: 'staff-2', name: 'Stylist', shop_id: 2 }, error: options.databaseError }) };
      return query;
    },
  };
  vm.runInNewContext(compiled, { exports, require: () => ({ supabase, isSupabaseConfigured: !options.unconfigured }) });
  return { result: await exports.resolveCrmSession(), calls };
}
for (const options of [{ unconfigured: true }, { noSession: true }, { wrongIdentity: true }, { noProfile: true },
  { profile: { is_active: false } }, { profile: { is_active: null } }, { profile: { role: 'CUSTOMER' } },
  { profile: { role: 'MANAGER' } }, { profile: { role: 'STAFF', shop_id: -1 } },
  { profile: { role: 'STAFF', shop_id: 'invalid' } }, { session: { expires_at: 0 } },
  { profile: { role: 'MANAGER', shop_id: 2 }, noAssignment: true },
  { profile: { role: 'STAFF', shop_id: 2 }, noAssignment: true }]) {
  assert.equal((await resolve(options)).result, null); tests++;
}
for (const field of ['identityError', 'sessionError', 'databaseError']) {
  await assert.rejects(() => resolve({ [field]: new Error('Unavailable') }), /Unavailable/); tests++;
}
const admin = await resolve();
assert.equal(admin.result.user.role, 'ADMIN');
assert.equal(admin.calls[0][0], 'getUser'); tests++;
const manager = await resolve({ profile: { role: 'MANAGER', shop_id: 2 } });
assert.equal(manager.result.user.shopId, 2);
assert.ok(manager.calls.find(call => call[0] === 'shops')[1].some(([key, value]) => key === 'manager_id' && value === 'verified-user')); tests++;
const staff = await resolve({ profile: { role: 'STAFF', shop_id: 2 } });
assert.equal(staff.result.user.staffId, 'staff-2'); tests++;
const injected = await resolve({ profile: { role: 'CUSTOMER' } });
assert.equal(injected.result, null, 'Editable metadata cannot grant ADMIN access'); tests++;
const auth = read('contexts/AuthContext-Loginpage.tsx');
assert.ok(!auth.includes('createMockToken') && !auth.includes('passToTry') && !auth.includes('isKnownAdminDemo'));
assert.ok(!auth.includes("localStorage.getItem('user')"));
assert.ok(auth.includes('signInWithPassword(phone ? { phone, password } : { email: loginId, password })')); tests++;
const supabaseClient = read('lib/supabase.ts');
assert.ok(supabaseClient.includes('storageKey: `gspirit-${supabasePortalScope}-auth`'));
const portalStorage = read('lib/portalAuthStorage.ts');
for (const scope of ['public', 'admin', 'manager', 'staff']) {
  assert.ok(portalStorage.includes(`'${scope}'`), `Missing isolated ${scope} auth scope`);
}
assert.ok(auth.includes("portalCompatibilityKey('user')")); tests++;
const storage = read('services/storageService.ts').split('export async function uploadShowcaseImage')[0];
assert.ok(storage.includes('resolveCrmSession()'));
assert.ok(!storage.includes('user_metadata') && !storage.includes('localStorage.getItem')); tests++;
console.log(`CRM authentication security checks passed: ${tests}/${tests}. No live sign-ins or account changes performed.`);

// Exercise the actual provider's login contract with isolated SDK doubles.
let exposed;
let releaseValidation;
let validation = async () => manager.result;
const loginCalls = [];
const react = {
  createContext: () => ({ Provider: 'provider' }), createElement: (_, props) => { exposed = props.value; },
  useState: initial => [initial, () => {}], useCallback: fn => fn, useRef: value => ({ current: value }), useEffect: () => {},
};
const providerExports = {};
vm.runInNewContext(ts.transpileModule(auth, { compilerOptions: {
  module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true,
} }).outputText, {
  exports: providerExports, console, React: react,
  localStorage: { setItem: () => {}, removeItem: () => {}, getItem: () => { throw new Error('Cached identity must not be read'); } },
  require: name => name === 'react' ? react : name === '@/lib/supabase' ? {
    isSupabaseConfigured: true, supabase: { auth: {
      signInWithPassword: async credentials => { loginCalls.push(credentials); return { error: null }; },
      signOut: async () => {},
    } },
  } : name === '@/services/crmSession' ? { resolveCrmSession: () => validation() }
    : name === '@/utils/phoneLogin' ? { normalizeIndianPhone: value => { const digits=value.replace(/\D/g,''); const local=digits.length===12&&digits.startsWith('91')?digits.slice(2):digits; return /^[6-9]\d{9}$/.test(local)?'+91'+local:null; } }
    : name === '@/lib/portalAuthStorage' ? { portalCompatibilityKey: key => `gspirit:manager:${key}` }
    : { setTrustedUserShop: () => {} },
});
providerExports.AuthProvider({ children: null });
const result = await exposed.login(' real@example.com ', ' password with spaces ');
assert.equal(result.success, true);
assert.equal(result.data.role, 'MANAGER', 'Existing login screens receive the verified role');
assert.equal(loginCalls[0].email, 'real@example.com');
assert.equal(loginCalls[0].password, ' password with spaces ', 'Password is never rewritten or trimmed');
assert.equal((await exposed.login('9876543210', 'staff-password')).success, true);
assert.equal(loginCalls[1].phone, '+919876543210', 'Staff can sign in with their mobile number');
assert.equal((await exposed.login('admin', 'anything')).success, false);
assert.equal(loginCalls.length, 2, 'Bare demo aliases do not become privileged accounts');
validation = () => new Promise(resolve => { releaseValidation = resolve; });
const pending = exposed.login('real@example.com', 'real-password');
for (let i = 0; i < 8 && !releaseValidation; i++) await Promise.resolve();
assert.equal(typeof releaseValidation, 'function');
exposed.logout();
releaseValidation(manager.result);
assert.equal((await pending).success, false, 'An in-flight login cannot undo logout');
console.log('Provider login checks passed: verified role response, exact password, rejected aliases, and logout race.');
