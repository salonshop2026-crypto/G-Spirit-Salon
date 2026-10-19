const CACHE_NAME = 'saloniq-shell-v5';
const APP_SHELL = [
  '/',
  '/index.html',
  '/manifest-customer.webmanifest',
  '/manifest-public.webmanifest',
  '/manifest-admin.webmanifest',
  '/manifest-manager.webmanifest',
  '/manifest-staff.webmanifest',
  '/pwa-customer-180.png',
  '/pwa-customer-192.png',
  '/pwa-customer-512.png',
  '/pwa-admin-180.png',
  '/pwa-admin-192.png',
  '/pwa-admin-512.png',
  '/pwa-manager-180.png',
  '/pwa-manager-192.png',
  '/pwa-manager-512.png',
  '/pwa-staff-180.png',
  '/pwa-staff-192.png',
  '/pwa-staff-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(APP_SHELL))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);

  // Security & Stability: Never cache sensitive Supabase Auth/DB or backend API requests
  if (
    url.hostname.includes('supabase.co') ||
    url.pathname.startsWith('/api') ||
    url.pathname.includes('/rest/v1') ||
    url.pathname.includes('/auth/v1') ||
    url.pathname.includes('/storage/v1')
  ) {
    return;
  }

  // Development: Never cache Vite dev modules, HMR requests, or internal dev routes
  if (
    url.pathname.includes('/@vite/') ||
    url.pathname.includes('/@fs/') ||
    url.pathname.includes('/src/') ||
    url.pathname.includes('/node_modules/') ||
    url.search.includes('t=')
  ) {
    return;
  }

  // Navigation mode (SPA): Network first, falling back to cached /index.html
  if (event.request.mode === 'navigate') {
    event.respondWith(
      fetch(event.request).catch(() => caches.match('/index.html'))
    );
    return;
  }

  // Manifests: Always prefer fresh manifests from network so switching between
  // Customer, Admin, Manager, and Staff PWAs immediately adopts the correct identity
  if (event.request.destination === 'manifest' || url.pathname.endsWith('.webmanifest')) {
    event.respondWith(
      fetch(event.request).catch(() => caches.match(event.request))
    );
    return;
  }

  // Static Assets: Cache-first with network fallback
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request).then((response) => {
      if (!response || response.status !== 200 || response.type === 'opaque') return response;
      const copy = response.clone();
      caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
      return response;
    }))
  );
});
