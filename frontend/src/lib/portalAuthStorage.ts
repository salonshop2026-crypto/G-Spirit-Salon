export type PortalAuthScope = 'public' | 'admin' | 'manager' | 'staff';

export const getPortalAuthScope = (pathname?: string): PortalAuthScope => {
  if (typeof window !== 'undefined') {
    const hostname = window.location.hostname.toLowerCase();
    if (hostname === 'admin.gspiritsalon.com' || hostname === 'www.admin.gspiritsalon.com') return 'admin';
    if (hostname === 'manager.gspiritsalon.com' || hostname === 'www.manager.gspiritsalon.com') return 'manager';
    if (hostname === 'staff.gspiritsalon.com' || hostname === 'www.staff.gspiritsalon.com') return 'staff';
  }

  const path = pathname ?? (typeof window !== 'undefined' ? window.location.pathname : '/');
  if (path === '/manager' || path.startsWith('/manager/')) return 'manager';
  if (path === '/staff' || path.startsWith('/staff/') || path === '/staff-dashboard' || path.startsWith('/staff-dashboard/')) return 'staff';
  if (
    path === '/admin' || path.startsWith('/admin/') ||
    path === '/admiin' || path.startsWith('/admiin/') ||
    path === '/login' || path === '/forgot-password' || path === '/change-password' ||
    path === '/reset-password' || path === '/index' || path.startsWith('/index/') ||
    path === '/booking' || path === '/inventory' || path === '/purchases' ||
    path === '/store' || path === '/customers' || path === '/shops' || path.startsWith('/shops/') ||
    path === '/schedule' || path === '/tally' || path === '/payments-tally' || path.startsWith('/payments-tally/') ||
    path === '/reports' || path === '/expenses' || path === '/plans' || path === '/settings' || path === '/profile'
  ) return 'admin';
  return 'public';
};

export const portalCompatibilityKey = (key: 'authToken' | 'user' | 'tokenExpiry', pathname?: string) =>
  `gspirit:${getPortalAuthScope(pathname)}:${key}`;

export const getPortalCachedUser = (pathname?: string): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(portalCompatibilityKey('user', pathname));
};

export const getCachedUserForScope = (scope: PortalAuthScope): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(`gspirit:${scope}:user`);
};
