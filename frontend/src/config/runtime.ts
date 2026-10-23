const configuredApiUrl = (import.meta.env.VITE_API_URL || '/api').trim();

export const apiBaseUrl = configuredApiUrl.replace(/\/$/, '');
export const demoModeEnabled = import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEMO_AUTH === 'true';
export const demoAdminPassword = demoModeEnabled ? (import.meta.env.VITE_DEMO_ADMIN_PASSWORD || '') : '';
export const demoTokenSignature = demoModeEnabled ? (import.meta.env.VITE_DEMO_TOKEN_SIGNATURE || '') : '';
export const demoStaffPasswords = demoModeEnabled ? {
  priyanka: import.meta.env.VITE_DEMO_PRIYANKA_PASSWORD || '',
  rahul: import.meta.env.VITE_DEMO_RAHUL_PASSWORD || '',
  deepak: import.meta.env.VITE_DEMO_DEEPAK_PASSWORD || '',
} : { priyanka: '', rahul: '', deepak: '' };

if (import.meta.env.PROD && /localhost|127\.0\.0\.1/i.test(apiBaseUrl)) {
  throw new Error('VITE_API_URL must not target localhost in a production build');
}

export function requireDemoMode(): void {
  if (!demoModeEnabled) throw new Error('Demo authentication is disabled');
}
