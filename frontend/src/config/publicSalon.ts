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

/**
 * Verified public recovery content used only while the first Supabase request
 * is in flight. The database replaces these rows as soon as it responds, so a
 * cold visitor can start downloading the LCP image without waiting on PostgREST.
 */
export const PUBLIC_HERO_RECOVERY = [
  {
    id: '948fa0c1-a662-4878-9e09-0a59f7151b74',
    src: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754272/saloniq/public/banners/hero-banner-3.jpg',
    durationType: 'permanent' as const,
    isActive: true,
    order: 0,
    title: 'G-Spirit Salon VIP',
    to: '/services',
  },
  {
    id: 'f9a139c7-b788-41c4-871b-7a3f50681999',
    src: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754270/saloniq/public/banners/hero-banner-2.jpg',
    durationType: 'permanent' as const,
    isActive: true,
    order: 1,
    title: 'G-Spirit Salon Fire Haircut',
    to: '/services',
  },
  {
    id: '76408f0f-5fe0-42e1-9a46-f2515929b8d0',
    src: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754265/saloniq/public/banners/hero-banner-1.jpg',
    durationType: 'permanent' as const,
    isActive: true,
    order: 2,
    title: 'G-Spirit Salon Hair Styling',
    to: '/services',
  },
];

export const PUBLIC_PROMOTION_RECOVERY = [
  {
    id: '6fe5f9a7-9797-41a9-b75c-91bb29032086',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754281/saloniq/public/director/team-success.png',
    title: 'G-Spirit Team - Teamwork is the Key to Success',
    order: 0,
    isActive: true,
  },
  {
    id: '4d589007-0d19-442e-b035-357176ea64bb',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754274/saloniq/public/director/5-generations.png',
    title: 'Since 1930 - Tradition of 5 Generations in Talegaon',
    order: 1,
    isActive: true,
  },
  {
    id: '0f107369-7219-4f8c-b7a6-8be3a9d2e622',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754278/saloniq/public/director/products-stylist.png',
    title: 'Your Personal Stylist - Professional Retail & Styling',
    order: 2,
    isActive: true,
  },
];

export const PUBLIC_SALON_SPACES_RECOVERY = [
  {
    id: '808ff885-3e80-450a-b0bf-db29201cbd17',
    title: 'Styling Arena',
    subtitle: 'Ergonomic hydraulic chairs, ambient vanity mirrors & daylight illumination',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754364/saloniq/public/spaces/styling-arena.jpg',
    iconName: 'Scissors',
    order: 0,
    isActive: true,
  },
  {
    id: '29d3218c-4ebd-4a23-839d-4ef9c77405c0',
    title: 'Executive Floor',
    subtitle: 'Spacious styling stations, professional styling trolleys & air-conditioned lounge',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754360/saloniq/public/spaces/salon-floor.jpg',
    iconName: 'Droplets',
    order: 1,
    isActive: true,
  },
  {
    id: '1a661165-a080-4cac-99fc-6d351872c916',
    title: 'Storefront & Entrance',
    subtitle: 'Signature G-Spirit facade, glass entrance & welcoming reception lounge',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754359/saloniq/public/spaces/salon-entrance.jpg',
    iconName: 'Crown',
    order: 2,
    isActive: true,
  },
  {
    id: '69650642-495c-4725-8c3e-09384783b69d',
    title: 'Honors & Boutique',
    subtitle: 'Prestigious industry awards, sacred blessing shrine & professional product showcase',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754362/saloniq/public/spaces/salon-reception.jpg',
    iconName: 'Award',
    order: 3,
    isActive: true,
  },
];

export const PUBLIC_SALON_ADDRESS =
  'G. SPIRIT Salon, Bella Door, Talegaon Dabhade, Maharashtra';

export const PUBLIC_SALON_MAP_URL =
  `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(PUBLIC_SALON_ADDRESS)}&travelmode=driving`;
