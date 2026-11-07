/**
 * Public-site recovery values. Supabase remains the source of truth whenever it
 * returns a valid Cloudinary URL; these verified Cloudinary assets prevent a
 * partially applied database migration from leaving public content blank.
 */
export const PUBLIC_SALON_LOGO_URL =
  'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754285/saloniq/public/branding/g-spirit-logo.png';

export const DEFAULT_SITE_IMAGE_URLS: Record<string, string> = {
  mens_services_showcase:
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754292/saloniq/public/showcase/mens-services-showcase.jpg',
  director_ambiance:
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754532/saloniq/public/general/gen_1560066984-138d.jpg',
  story_preview:
    'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754535/saloniq/public/general/gen_1560066984-138d.jpg',
};

export const PUBLIC_SALON_ADDRESS =
  'G. SPIRIT Salon, Bella Door, Talegaon Dabhade, Maharashtra';

export const PUBLIC_SALON_MAP_URL =
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(PUBLIC_SALON_ADDRESS)}&travelmode=driving`;
