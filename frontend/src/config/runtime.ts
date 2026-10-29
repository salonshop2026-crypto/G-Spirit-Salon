const configuredApiUrl = (import.meta.env.VITE_API_URL || '/api').trim();

export const apiBaseUrl = configuredApiUrl.replace(/\/$/, '');
export const demoModeEnabled = false;
if (import.meta.env.PROD && /localhost|127\.0\.0\.1/i.test(apiBaseUrl)) {
  console.warn('VITE_API_URL targets localhost in a production build');
}

export function requireDemoMode(): void {
  if (!demoModeEnabled) throw new Error('Demo authentication is disabled');
}
