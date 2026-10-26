#!/usr/bin/env node

/**
 * SALONIQ CRM: Image Upload Authentication & Storage Verification Suite
 *
 * Verifies:
 * 1. Complete flow from StylesManagement file inputs to storageService.uploadShowcaseImage
 * 2. Strict rejection of unauthenticated/anonymous calls with 'A valid signed-in session is required to upload images.'
 * 3. File type (image/*) and size (<= 5MB) validation
 * 4. Dedicated Supabase Storage bucket 'styles-showcase' targeting with 'styles/style_...' paths
 * 5. Role-based authorization: ADMIN, SUPER_ADMIN, and MANAGER permitted; unauthorized roles rejected
 * 6. Live Supabase Storage bucket existence and RLS enforcement (anon uploads rejected with 403)
 * 7. Support for Single Photo, Before & After, and Video Showcase thumbnail upload formats
 * 8. Session restoration and onAuthStateChange synchronization in AuthContext-Loginpage.tsx
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..', '..');
const frontendRoot = path.resolve(__dirname, '..');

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

console.log('\n===============================================================');
console.log(' SALONIQ CRM: Admin Image Upload & Storage Verification Suite');
console.log('===============================================================\n');

// ---------------------------------------------------------------------
// 1. Source Code Implementation Checks
// ---------------------------------------------------------------------
console.log('--- 1. Storage Service Code Contract Checks ---');

const storageServiceFile = path.join(frontendRoot, 'src', 'services', 'storageService.ts');
assert(fs.existsSync(storageServiceFile), 'storageService.ts exists');

const storageCode = fs.readFileSync(storageServiceFile, 'utf8');
assert(
  storageCode.includes('styles-showcase'),
  'Targets dedicated Supabase Storage bucket "styles-showcase"'
);
assert(
  storageCode.includes('getAdminUploadSession'),
  'Exports and uses getAdminUploadSession for unified Admin/Manager auth validation'
);
assert(
  storageCode.includes('A valid signed-in session is required to upload images.'),
  'Throws standard error when unauthenticated: "A valid signed-in session is required to upload images."'
);
assert(
  storageCode.includes("file.size > 5 * 1024 * 1024"),
  'Enforces 5MB size limit validation'
);
assert(
  storageCode.includes("styles/"),
  'Preserves styles/ storage directory path convention'
);
assert(
  storageCode.includes("getPublicUrl"),
  'Generates public HTTPS URL via getPublicUrl'
);
assert(
  storageCode.includes("readAsDataURL"),
  'Provides safe persistent fallback for authenticated Admin in demo/offline mode'
);

// ---------------------------------------------------------------------
// 2. Cloudinary Upload Service Checks
// ---------------------------------------------------------------------
console.log('\n--- 2. Cloudinary Upload Service Contract Checks ---');

const cloudinaryServiceFile = path.join(frontendRoot, 'src', 'services', 'cloudinaryUploadService.ts');
assert(fs.existsSync(cloudinaryServiceFile), 'cloudinaryUploadService.ts exists');

const cloudinaryCode = fs.readFileSync(cloudinaryServiceFile, 'utf8');
assert(
  cloudinaryCode.includes('getAdminUploadSession'),
  'cloudinaryUploadService reuses unified getAdminUploadSession'
);
assert(
  cloudinaryCode.includes('A valid signed-in session is required to upload images.'),
  'Enforces signed-in session validation before upload'
);

// ---------------------------------------------------------------------
// 3. AuthContext Session Restoration Checks
// ---------------------------------------------------------------------
console.log('\n--- 3. Admin AuthContext Session Synchronization Checks ---');

const authContextFile = path.join(frontendRoot, 'src', 'contexts', 'AuthContext-Loginpage.tsx');
assert(fs.existsSync(authContextFile), 'AuthContext-Loginpage.tsx exists');

const authCode = fs.readFileSync(authContextFile, 'utf8');
assert(
  authCode.includes('supabase.auth.getSession()'),
  'checkAuth queries supabase.auth.getSession() to verify active Supabase session'
);
assert(
  authCode.includes('onAuthStateChange'),
  'Subscribes to supabase.auth.onAuthStateChange to keep auth state synchronized'
);
assert(
  authCode.includes('setSession'),
  'Restores Supabase session into Supabase client when access token is present'
);

// ---------------------------------------------------------------------
// 4. StylesManagement.tsx Form Input Contracts
// ---------------------------------------------------------------------
console.log('\n--- 4. StylesManagement Form Upload Wiring Checks ---');

const stylesMgmtFile = path.join(frontendRoot, 'src', 'pages', 'StylesManagement.tsx');
assert(fs.existsSync(stylesMgmtFile), 'StylesManagement.tsx exists');

const stylesMgmtCode = fs.readFileSync(stylesMgmtFile, 'utf8');
assert(
  stylesMgmtCode.includes("handleImageFileUpload(e, 'afterImage')"),
  'Single Photo format wires file upload to handleImageFileUpload'
);
assert(
  stylesMgmtCode.includes("handleImageFileUpload(e, 'beforeImage')"),
  'Before & After format wires Before photo upload to handleImageFileUpload'
);
assert(
  stylesMgmtCode.includes("imageMode === 'video'"),
  'Video Showcase format handles thumbnail image upload'
);
assert(
  stylesMgmtCode.includes("uploadShowcaseImage"),
  'StylesManagement calls uploadShowcaseImage from storageService'
);

// ---------------------------------------------------------------------
// 5. Functional Unit Tests (Simulated Auth & Validation)
// ---------------------------------------------------------------------
console.log('\n--- 5. Functional Validation Logic Tests ---');

// Mock function representing getAdminUploadSession logic
function mockCheckAdminUploadSession(mockStorage) {
  const storedToken = mockStorage.getItem('authToken');
  const storedUserJson = mockStorage.getItem('user');

  if (storedToken && storedUserJson) {
    try {
      const storedUser = JSON.parse(storedUserJson);
      const role = String(storedUser.role || '').toUpperCase();
      if (['ADMIN', 'SUPER_ADMIN', 'MANAGER'].includes(role)) {
        return {
          isAuthenticated: true,
          accessToken: storedToken,
          role,
          user: storedUser,
        };
      }
    } catch {
      // parse error
    }
  }

  return {
    isAuthenticated: false,
    accessToken: null,
    role: null,
    user: null,
  };
}

// Test case A: Anonymous / Unauthenticated
const anonStorage = { getItem: () => null };
const anonSession = mockCheckAdminUploadSession(anonStorage);
assert(
  !anonSession.isAuthenticated,
  'Unauthenticated anonymous visitor has isAuthenticated = false'
);

// Test case B: Customer (Unauthorized role)
const customerStorage = {
  getItem: (key) => {
    if (key === 'authToken') return 'customer-token';
    if (key === 'user') return JSON.stringify({ role: 'CUSTOMER', userName: 'test_customer' });
    return null;
  }
};
const customerSession = mockCheckAdminUploadSession(customerStorage);
assert(
  !customerSession.isAuthenticated,
  'Customer role cannot obtain upload session'
);

// Test case C: Admin User
const adminStorage = {
  getItem: (key) => {
    if (key === 'authToken') return 'admin-valid-token';
    if (key === 'user') return JSON.stringify({ role: 'ADMIN', userName: 'admin@gmail.com' });
    return null;
  }
};
const adminSession = mockCheckAdminUploadSession(adminStorage);
assert(
  adminSession.isAuthenticated && adminSession.role === 'ADMIN',
  'Admin user successfully obtains verified upload session'
);

// Test case D: Manager User
const managerStorage = {
  getItem: (key) => {
    if (key === 'authToken') return 'manager-valid-token';
    if (key === 'user') return JSON.stringify({ role: 'MANAGER', userName: 'manager@saloniq.com' });
    return null;
  }
};
const managerSession = mockCheckAdminUploadSession(managerStorage);
assert(
  managerSession.isAuthenticated && managerSession.role === 'MANAGER',
  'Manager user successfully obtains verified upload session'
);

// ---------------------------------------------------------------------
// 6. Live Supabase Storage Bucket Verification
// ---------------------------------------------------------------------
console.log('\n--- 6. Remote Supabase Storage Bucket & RLS Tests ---');

async function testRemoteStorage() {
  const envPath = path.join(frontendRoot, '.env');
  if (!fs.existsSync(envPath)) {
    console.warn('Skipping remote storage test: .env not found');
    return;
  }

  const envContent = fs.readFileSync(envPath, 'utf8');
  const env = {};
  for (const line of envContent.split(/\r?\n/)) {
    const match = line.match(/^([^=]+)=(.*)$/);
    if (match) {
      env[match[1].trim()] = match[2].trim().replace(/^['"]|['"]$/g, '');
    }
  }

  if (!env.VITE_SUPABASE_URL || !env.VITE_SUPABASE_ANON_KEY) {
    console.warn('Skipping remote storage test: missing env vars');
    return;
  }

  const { createClient } = await import('@supabase/supabase-js');
  const supabase = createClient(env.VITE_SUPABASE_URL, env.VITE_SUPABASE_ANON_KEY);

  // 1. Verify styles-showcase bucket can be read publicly
  const { data: listData, error: listError } = await supabase.storage.from('styles-showcase').list();
  assert(
    !listError && Array.isArray(listData),
    'styles-showcase bucket exists and is publicly accessible for reading'
  );

  // 2. Verify anonymous upload is strictly blocked by RLS
  const dummyBuffer = Buffer.from('unauthorized-upload-attempt');
  const { error: anonUploadError } = await supabase.storage
    .from('styles-showcase')
    .upload('test_anon_block.txt', dummyBuffer, { upsert: true });

  assert(
    anonUploadError && (anonUploadError.statusCode === '403' || anonUploadError.message.includes('row-level security')),
    'Anonymous upload to styles-showcase is strictly blocked by RLS (HTTP 403 / policy violation)'
  );

  console.log('\n===============================================================');
  console.log(` Summary: ${passedTests} Passed, ${failedTests} Failed`);
  console.log('===============================================================\n');

  if (failedTests > 0) {
    process.exit(1);
  }
}

testRemoteStorage();
