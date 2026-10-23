export const PASSWORD_RESET_PATH = '/reset-password';
export const PRODUCTION_PASSWORD_RESET_URL = `https://www.gspiritsalon.com${PASSWORD_RESET_PATH}`;

interface PasswordResetRedirectOptions {
  isProduction?: boolean;
  currentOrigin?: string;
}

export function getPasswordResetRedirectUrl(
  options: PasswordResetRedirectOptions = {},
): string {
  const isProduction = options.isProduction ?? import.meta.env.PROD;

  if (isProduction) return PRODUCTION_PASSWORD_RESET_URL;

  const currentOrigin = options.currentOrigin
    ?? (typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');

  return `${currentOrigin.replace(/\/$/, '')}${PASSWORD_RESET_PATH}`;
}
