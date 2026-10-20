export type PwaAppKind = 'customer' | 'admin' | 'manager' | 'staff' | 'public';

export const getPwaAppKind = (pathname: string): PwaAppKind => {
  if (pathname === '/manager' || pathname.startsWith('/manager/')) {
    return 'manager';
  }
  if (
    pathname === '/staff' ||
    pathname.startsWith('/staff/') ||
    pathname === '/staff-dashboard' ||
    pathname.startsWith('/staff-dashboard/')
  ) {
    return 'staff';
  }
  if (
    pathname === '/admin' ||
    pathname.startsWith('/admin/') ||
    pathname === '/admiin' ||
    pathname.startsWith('/admiin/') ||
    pathname === '/login' ||
    pathname === '/forgot-password' ||
    pathname === '/change-password' ||
    pathname === '/index' ||
    pathname.startsWith('/index/') ||
    pathname === '/booking' ||
    pathname === '/inventory' ||
    pathname === '/purchases' ||
    pathname === '/store' ||
    pathname === '/customers' ||
    pathname === '/shops' ||
    pathname.startsWith('/shops/') ||
    pathname === '/schedule' ||
    pathname === '/tally' ||
    pathname === '/payments-tally' ||
    pathname.startsWith('/payments-tally/') ||
    pathname === '/reports' ||
    pathname === '/expenses' ||
    pathname === '/plans' ||
    pathname === '/settings' ||
    pathname === '/profile'
  ) {
    return 'admin';
  }
  return 'customer';
};

const config = {
  customer: {
    name: 'Salon Customer',
    manifest: '/manifest-customer.webmanifest',
    icon: '/pwa-customer-192.png',
    appleIcon: '/pwa-customer-180.png',
    themeColor: '#0f172a',
  },
  public: {
    name: 'Salon Customer',
    manifest: '/manifest-customer.webmanifest',
    icon: '/pwa-customer-192.png',
    appleIcon: '/pwa-customer-180.png',
    themeColor: '#0f172a',
  },
  admin: {
    name: 'Salon Admin',
    manifest: '/manifest-admin.webmanifest',
    icon: '/pwa-admin-192.png',
    appleIcon: '/pwa-admin-180.png',
    themeColor: '#071827',
  },
  manager: {
    name: 'Salon Manager',
    manifest: '/manifest-manager.webmanifest',
    icon: '/pwa-manager-192.png',
    appleIcon: '/pwa-manager-180.png',
    themeColor: '#1e1b4b',
  },
  staff: {
    name: 'Salon Staff',
    manifest: '/manifest-staff.webmanifest',
    icon: '/pwa-staff-192.png',
    appleIcon: '/pwa-staff-180.png',
    themeColor: '#064e3b',
  },
} satisfies Record<
  PwaAppKind,
  { name: string; manifest: string; icon: string; appleIcon: string; themeColor: string }
>;

export function configurePwaIdentity(kind: PwaAppKind) {
  const selected = config[kind] || config.customer;
  const manifest = document.querySelector<HTMLLinkElement>('#app-manifest');
  const favicon = document.querySelector<HTMLLinkElement>('#app-favicon');
  const appleIcon = document.querySelector<HTMLLinkElement>('#apple-touch-icon');
  const themeColor = document.querySelector<HTMLMetaElement>('#app-theme-color');

  manifest?.setAttribute('href', selected.manifest);
  favicon?.setAttribute('href', selected.icon);
  appleIcon?.setAttribute('href', selected.appleIcon);
  themeColor?.setAttribute('content', selected.themeColor);
  document.documentElement.dataset.pwaKind = kind;
  if (!document.title.includes(selected.name)) {
    document.title = `${selected.name} - SALONIQ CRM`;
  }
}

