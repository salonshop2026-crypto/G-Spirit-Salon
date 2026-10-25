const configuredApiUrl = (import.meta.env.VITE_API_URL || '/api').trim();

export const apiBaseUrl = configuredApiUrl.replace(/\/$/, '');
export const demoModeEnabled = import.meta.env.VITE_ENABLE_DEMO_AUTH !== 'false';
export const demoAdminPassword = import.meta.env.VITE_DEMO_ADMIN_PASSWORD || 'admin123';
export const demoTokenSignature = import.meta.env.VITE_DEMO_TOKEN_SIGNATURE || 'saloniq-demo-secret-key-2026';
export const demoStaffPasswords = {
  priyanka: import.meta.env.VITE_DEMO_PRIYANKA_PASSWORD || 'priyanka@123',
  rahul: import.meta.env.VITE_DEMO_RAHUL_PASSWORD || 'rahul@123',
  deepak: import.meta.env.VITE_DEMO_DEEPAK_PASSWORD || 'deepak@123',
};

if (import.meta.env.PROD && /localhost|127\.0\.0\.1/i.test(apiBaseUrl)) {
  console.warn('VITE_API_URL targets localhost in a production build');
}

export function requireDemoMode(): void {
  if (!demoModeEnabled) throw new Error('Demo authentication is disabled');
}
