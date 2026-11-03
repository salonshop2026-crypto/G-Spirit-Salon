const TWELVE_HOUR_TIME = /^(\d{1,2}):(\d{2})\s*(AM|PM)$/i;
const TWENTY_FOUR_HOUR_TIME = /^(\d{1,2}):(\d{2})$/;

function toTwentyFourHour(value: string): string | null {
  const clean = value.trim();
  const twelveHourMatch = clean.match(TWELVE_HOUR_TIME);
  if (twelveHourMatch) {
    let hours = Number(twelveHourMatch[1]);
    const minutes = Number(twelveHourMatch[2]);
    if (hours < 1 || hours > 12 || minutes > 59) return null;
    const period = twelveHourMatch[3].toUpperCase();
    if (hours === 12) hours = 0;
    if (period === 'PM') hours += 12;
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  const twentyFourHourMatch = clean.match(TWENTY_FOUR_HOUR_TIME);
  if (!twentyFourHourMatch) return null;
  const hours = Number(twentyFourHourMatch[1]);
  const minutes = Number(twentyFourHourMatch[2]);
  if (hours > 23 || minutes > 59) return null;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function parseOpeningHours(value?: string | null): { opensAt: string; closesAt: string } {
  const [rawOpensAt = '', rawClosesAt = ''] = (value || '').split(/\s+-\s+/);
  return {
    opensAt: toTwentyFourHour(rawOpensAt) || '09:00',
    closesAt: toTwentyFourHour(rawClosesAt) || '21:00',
  };
}

export function serializeOpeningHours(opensAt: string, closesAt: string): string {
  return `${opensAt} - ${closesAt}`;
}

export function normalizeShopName(value: string): string {
  return value.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}
