import { createContext, ReactNode, useContext, useEffect, useState, useCallback, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { uploadImageToCloudinary } from '@/services/cloudinaryUploadService';
import {
  getActiveShopIdSync,
  subscribeToActiveShop,
  reportPersistenceError
} from '@/services/salonDataService';

export type PriceType = 'fixed' | 'range' | 'starting' | 'tiered';

export interface ServiceVariant {
  name: string;
  price: number;
}

export interface SalonService {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;    // in INR (base or starting price)
  priceMax?: number; // max price for range or starting
  priceType?: PriceType; // fixed, range, starting, tiered
  priceNotes?: string;   // notes from PDF (e.g. Depends on length & brand)
  variants?: ServiceVariant[];
  category: string;
  description: string;
  isActive?: boolean;
  imageUrl?: string;
  genderApplicable?: 'Women' | 'Men' | 'Unisex';
  isFeatured?: boolean;
  displayOrder?: number;
  badge?: 'Popular' | 'Trending' | 'Essential' | 'Relax' | string;
}

interface ServiceRow {
  id: string | number;
  service_name: string;
  duration_minutes?: number | string;
  total_price?: number | string;
  price_max?: number | string;
  price_type?: string;
  price_notes?: string;
  variants?: string | ServiceVariant[];
  category?: string;
  description?: string;
  is_active?: boolean;
  photo_url?: string;
  gender_applicable?: string;
  is_featured?: boolean;
  display_order?: number;
  badge?: string;
}

export const SALON_CATEGORIES = [
  'All',
  'Hair Cut',
  'Hair Wash',
  'Hair Styling',
  'Beard & Shave',
  'Head Massage',
  'Colour',
  'Hair Spa',
  'Hair Treatment',
  'Hair Textures',
  'Bleach',
  'Skin & Facial'
] as const;

export const INITIAL_SALON_SERVICES: SalonService[] = [
  // --- A. Hair Essential (Hair Cut, Wash & Styling) ---
  {
    id: 'srv-haircut-men-dry',
    name: 'Men (Dry hair Cut)',
    category: 'Hair Cut',
    price: 130,
    priceType: 'fixed',
    duration: 30,
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754427/saloniq/public/general/gen_1503951914875-4.jpg',
    description: 'Precision dry haircut and clean styling.',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'srv-haircut-wash',
    name: '(Wash Hair Cut)',
    category: 'Hair Cut',
    price: 180,
    priceType: 'fixed',
    duration: 40,
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Essential',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754428/saloniq/public/general/gen_1506794778202-c.jpg',
    description: 'Haircut accompanied with scalp shampoo cleanse and blow dry finish.',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'srv-haircut-stylist',
    name: 'Styleist Haircut',
    category: 'Hair Cut',
    price: 600,
    priceType: 'fixed',
    duration: 45,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754430/saloniq/public/general/gen_1519085360753-a.jpg',
    description: 'Senior stylist consultation, personalized precision cut and styling.',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'srv-haircut-child-boys',
    name: 'Child Boys',
    category: 'Hair Cut',
    price: 130,
    priceType: 'fixed',
    duration: 20,
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754432/saloniq/public/general/gen_1500648767791-0.jpg',
    description: 'Gentle, modern haircut tailored for young boys.',
    displayOrder: 4,
    isActive: true,
  },
  {
    id: 'srv-haircut-child-girls',
    name: 'Child Girls',
    category: 'Hair Cut',
    price: 150,
    priceType: 'fixed',
    duration: 25,
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Gentle trim, detangling and sweet styling for young girls.',
    displayOrder: 5,
    isActive: true,
  },
  {
    id: 'srv-wash-men-shampoo',
    name: 'Men Shampoo',
    category: 'Hair Wash',
    price: 50,
    priceType: 'fixed',
    duration: 15,
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754412/saloniq/public/general/gen_1582095133179-b.jpg',
    description: 'Invigorating scalp shampoo cleanse and wash.',
    displayOrder: 6,
    isActive: true,
  },
  {
    id: 'srv-wash-conditioning',
    name: 'Conditioning',
    category: 'Hair Wash',
    price: 80,
    priceMax: 150,
    priceType: 'range',
    priceNotes: 'Depends on hair length (₹80 to ₹150)',
    duration: 15,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754412/saloniq/public/general/gen_1582095133179-b.jpg',
    description: 'Deep hydrating conditioning treatment (₹80 to ₹150 depending on hair length).',
    displayOrder: 7,
    isActive: true,
  },
  {
    id: 'srv-styling-ironing',
    name: 'Hair Styling (Ironing)',
    category: 'Hair Styling',
    price: 300,
    priceType: 'fixed',
    duration: 30,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Thermal flat-iron smoothing and polished styling for events.',
    displayOrder: 8,
    isActive: true,
  },
  {
    id: 'srv-styling-blowdry',
    name: 'Blow Dry',
    category: 'Hair Styling',
    price: 50,
    priceType: 'fixed',
    duration: 15,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Quick volumizing blow dry and bounce finish.',
    displayOrder: 9,
    isActive: true,
  },

  // --- B. Shaving & Beard Grooming ---
  {
    id: 'srv-shave-regular',
    name: 'Shaving',
    category: 'Beard & Shave',
    price: 100,
    priceType: 'fixed',
    duration: 20,
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Essential',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754430/saloniq/public/general/gen_1519085360753-a.jpg',
    description: 'Traditional wet razor shave with warm lather and soothing balm.',
    displayOrder: 10,
    isActive: true,
  },
  {
    id: 'srv-shave-trimming',
    name: 'Treaming',
    category: 'Beard & Shave',
    price: 80,
    priceType: 'fixed',
    duration: 15,
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754428/saloniq/public/general/gen_1506794778202-c.jpg',
    description: 'Precision clipper beard trimming and length leveling.',
    displayOrder: 11,
    isActive: true,
  },
  {
    id: 'srv-shave-beardshape',
    name: 'Beard Shape',
    category: 'Beard & Shave',
    price: 120,
    priceType: 'fixed',
    duration: 25,
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754432/saloniq/public/general/gen_1500648767791-0.jpg',
    description: 'Sharp razor edge contouring, cheek line and neckline definition.',
    displayOrder: 12,
    isActive: true,
  },

  // --- C. Head Massage (Including Hand & Back) ---
  {
    id: 'srv-massage-regular-oil',
    name: 'Regular Oil Head Massage',
    category: 'Head Massage',
    price: 100,
    priceType: 'fixed',
    duration: 20,
    genderApplicable: 'Unisex',
    isFeatured: false,
    badge: 'Relax',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754424/saloniq/public/general/gen_1544161515-4ab6.jpg',
    description: 'Herbal oil scalp massage including soothing hand and back acupressure.',
    displayOrder: 13,
    isActive: true,
  },
  {
    id: 'srv-massage-machine-single',
    name: 'With Machine Single',
    category: 'Head Massage',
    price: 200,
    priceType: 'fixed',
    duration: 30,
    genderApplicable: 'Unisex',
    isFeatured: false,
    badge: 'Relax',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754424/saloniq/public/general/gen_1544161515-4ab6.jpg',
    description: 'Vibrational machine scalp and muscle relief massage including hand and back.',
    displayOrder: 14,
    isActive: true,
  },
  {
    id: 'srv-massage-steam-wash-double',
    name: 'Hair Oil Massage Steam & Wash Double',
    category: 'Head Massage',
    price: 250,
    priceType: 'fixed',
    duration: 40,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Relax',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754424/saloniq/public/general/gen_1544161515-4ab6.jpg',
    description: 'Herbal oil massage, warm steam towel ritual, hand and back relief, and double wash.',
    displayOrder: 15,
    isActive: true,
  },

  // --- D. Hair Treatment & Color ---
  {
    id: 'srv-color-full',
    name: 'Hair Color (Full Hair Coloring)',
    category: 'Colour',
    price: 300,
    priceMax: 1000,
    priceType: 'starting',
    priceNotes: 'Starting ₹300 to ₹1,000 (Depends on length & products brand)',
    duration: 60,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Trending',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754423/saloniq/public/general/gen_1519699047748-d.jpg',
    description: 'Full head rich coloring starting ₹300 to ₹1,000 (depends on hair length & products brand).',
    displayOrder: 16,
    isActive: true,
  },
  {
    id: 'srv-color-highlights',
    name: 'Highlights',
    category: 'Colour',
    price: 500,
    priceMax: 1500,
    priceType: 'range',
    priceNotes: '₹500 to ₹1,500 (Depends on strips/foils & length)',
    duration: 90,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754423/saloniq/public/general/gen_1519699047748-d.jpg',
    description: 'Dimensional foil/strip highlights (₹500 to ₹1,500 depending on volume & length).',
    displayOrder: 17,
    isActive: true,
  },
  {
    id: 'srv-spa-regular',
    name: 'Hair Spa',
    category: 'Hair Spa',
    price: 700,
    priceMax: 1500,
    priceType: 'starting',
    priceNotes: 'Starting ₹700 to ₹1,500 (Depends on length & products brand)',
    duration: 60,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Relax',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754424/saloniq/public/general/gen_1544161515-4ab6.jpg',
    description: 'Intense hair spa starting ₹700 to ₹1,500 (depends on hair length & products brand).',
    displayOrder: 18,
    isActive: true,
  },
  {
    id: 'srv-treatment-anti-dandruff',
    name: 'Anti Dandruff Treatment',
    category: 'Hair Treatment',
    price: 1200,
    priceType: 'fixed',
    duration: 45,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754412/saloniq/public/general/gen_1582095133179-b.jpg',
    description: 'Flake-clearing clarifying therapy for itchy and dandruff-prone scalp.',
    displayOrder: 19,
    isActive: true,
  },
  {
    id: 'srv-treatment-anti-hairfall',
    name: 'Anti Hair Fall',
    category: 'Hair Treatment',
    price: 1200,
    priceType: 'fixed',
    duration: 45,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754412/saloniq/public/general/gen_1582095133179-b.jpg',
    description: 'Strengthening follicle therapy designed to reduce hair breakage and thinning.',
    displayOrder: 20,
    isActive: true,
  },

  // --- E. Hair Textures (Smoothing, Straightening & Transformations) ---
  {
    id: 'srv-texture-smoothning',
    name: 'Smoothning',
    category: 'Hair Textures',
    price: 1000,
    priceMax: 5000,
    priceType: 'range',
    priceNotes: '₹1,000 to ₹5,000 (Depends on length & product brand)',
    duration: 120,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Trending',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Get silky smooth & almost straight hair (₹1,000 to ₹5,000 depends on length & brand).',
    displayOrder: 21,
    isActive: true,
  },
  {
    id: 'srv-texture-straightening',
    name: 'Straightening',
    category: 'Hair Textures',
    price: 1000,
    priceMax: 5000,
    priceType: 'range',
    priceNotes: '₹1,000 to ₹5,000 (Depends on length & product brand)',
    duration: 120,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'For natural looking straight hair (₹1,000 to ₹5,000 depends on length & product brand).',
    displayOrder: 22,
    isActive: true,
  },
  {
    id: 'srv-texture-rebonding',
    name: 'Rebonding',
    category: 'Hair Textures',
    price: 2500,
    priceMax: 5000,
    priceType: 'range',
    priceNotes: '₹2,500 to ₹5,000 (Depends on length & product brand)',
    duration: 150,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'For poky straight hair (₹2,500 to ₹5,000 depends on length & product brand).',
    displayOrder: 23,
    isActive: true,
  },
  {
    id: 'srv-texture-perming',
    name: 'Perming',
    category: 'Hair Textures',
    price: 2000,
    priceMax: 5000,
    priceType: 'range',
    priceNotes: '₹2,000 to ₹5,000 (Depends on length & product brand)',
    duration: 120,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754423/saloniq/public/general/gen_1519699047748-d.jpg',
    description: 'Get long lasting defined curls (₹2,000 to ₹5,000 depends on length & product brand).',
    displayOrder: 24,
    isActive: true,
  },
  {
    id: 'srv-texture-keratin',
    name: 'Keratin Treatment',
    category: 'Hair Textures',
    price: 2000,
    priceMax: 5000,
    priceType: 'range',
    priceNotes: '₹2,000 to ₹5,000 (Depends on length & product brand)',
    duration: 120,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Natural smoothening hair therapy (₹2,000 to ₹5,000 depends on length & product brand).',
    displayOrder: 25,
    isActive: true,
  },
  {
    id: 'srv-texture-botox',
    name: 'Botox Treatment',
    category: 'Hair Textures',
    price: 2000,
    priceMax: 5000,
    priceType: 'range',
    priceNotes: '₹2,000 to ₹5,000 (Depends on length & product brand)',
    duration: 120,
    genderApplicable: 'Unisex',
    isFeatured: false,
    badge: 'Trending',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Fiber-restorative deep hair botox (₹2,000 to ₹5,000 depends on length & product brand).',
    displayOrder: 26,
    isActive: true,
  },
  {
    id: 'srv-texture-nanoplastia',
    name: 'Nano Plastia Treatment',
    category: 'Hair Textures',
    price: 2000,
    priceMax: 5000,
    priceType: 'range',
    priceNotes: '₹2,000 to ₹5,000 (Depends on length & product brand)',
    duration: 150,
    genderApplicable: 'Unisex',
    isFeatured: false,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Natural smooth & straight hair treatment (₹2,000 to ₹5,000 depends on length & product brand).',
    displayOrder: 27,
    isActive: true,
  },

  // --- F. Bleach ---
  {
    id: 'srv-bleach-face',
    name: 'Face',
    category: 'Bleach',
    price: 350,
    priceMax: 400,
    priceType: 'tiered',
    priceNotes: '₹350 / ₹400 / ₹400 (Tiers: Regular ₹350, Gold ₹400)',
    variants: [
      { name: 'Regular Face Bleach', price: 350 },
      { name: 'Gold / Oxy Face Bleach', price: 400 }
    ],
    duration: 20,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Face bleach with instant brightening formula (₹350 / ₹400).',
    displayOrder: 28,
    isActive: true,
  },
  {
    id: 'srv-bleach-fullfront-back',
    name: 'Full Front/Full Back',
    category: 'Bleach',
    price: 400,
    priceMax: 600,
    priceType: 'tiered',
    priceNotes: '₹400 / ₹500 / ₹600',
    variants: [
      { name: 'Regular Tier', price: 400 },
      { name: 'Gold Tier', price: 500 },
      { name: 'Diamond / Oxy Tier', price: 600 }
    ],
    duration: 30,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Full front or full back skin bleach pack (₹400 / ₹500 / ₹600).',
    displayOrder: 29,
    isActive: true,
  },
  {
    id: 'srv-bleach-halffront-back',
    name: 'Half Front/Half Back',
    category: 'Bleach',
    price: 250,
    priceMax: 350,
    priceType: 'tiered',
    priceNotes: '₹250 / ₹300 / ₹350',
    variants: [
      { name: 'Regular Tier', price: 250 },
      { name: 'Gold Tier', price: 300 },
      { name: 'Diamond / Oxy Tier', price: 350 }
    ],
    duration: 20,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Targeted half front or half back bleach (₹250 / ₹300 / ₹350).',
    displayOrder: 30,
    isActive: true,
  },
  {
    id: 'srv-bleach-fullhand',
    name: 'Full Hand',
    category: 'Bleach',
    price: 400,
    priceMax: 600,
    priceType: 'tiered',
    priceNotes: '₹400 / ₹500 / ₹600',
    variants: [
      { name: 'Regular Tier', price: 400 },
      { name: 'Gold Tier', price: 500 },
      { name: 'Diamond / Oxy Tier', price: 600 }
    ],
    duration: 30,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Full arm bleach de-tanning pack (₹400 / ₹500 / ₹600).',
    displayOrder: 31,
    isActive: true,
  },

  // --- G. Clean Up & Skin Care ---
  {
    id: 'srv-cleanup-basic',
    name: 'Basic Clean Up/ Face Massage',
    category: 'Skin & Facial',
    price: 350,
    priceType: 'fixed',
    duration: 30,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Deep pore cleansing scrub and soothing facial massage.',
    displayOrder: 32,
    isActive: true,
  },
  {
    id: 'srv-cleanup-vlcc',
    name: 'VLCC Massage',
    category: 'Skin & Facial',
    price: 400,
    priceType: 'fixed',
    duration: 35,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Herbal acupressure facial massage with VLCC therapeutic formulation.',
    displayOrder: 33,
    isActive: true,
  },
  {
    id: 'srv-cleanup-tanclear',
    name: 'Tan Clear Tan Cleanup',
    category: 'Skin & Facial',
    price: 550,
    priceType: 'fixed',
    duration: 40,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Active sun tan removal and brightening cleanup.',
    displayOrder: 34,
    isActive: true,
  },
  {
    id: 'srv-cleanup-oxylife',
    name: 'Oxylife Tan Cleanup',
    category: 'Skin & Facial',
    price: 700,
    priceType: 'fixed',
    duration: 45,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Pure oxygen booster cleanup for intense skin radiance and glow.',
    displayOrder: 35,
    isActive: true,
  },
  {
    id: 'srv-cleanup-dtan',
    name: 'D-TAN',
    category: 'Skin & Facial',
    price: 350,
    priceMax: 500,
    priceType: 'range',
    priceNotes: '₹350 to ₹500 (Depend on product & Brand)',
    duration: 30,
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Express de-tan pack (₹350 to ₹500 depending on product & brand).',
    displayOrder: 36,
    isActive: true,
  },
  {
    id: 'srv-skin-facial',
    name: 'Facial Starting',
    category: 'Skin & Facial',
    price: 800,
    priceMax: 7000,
    priceType: 'starting',
    priceNotes: 'Starting ₹800 to ₹7,000 (Depend ON Brand: O3+, Cheryl\'s, Lotus, etc.)',
    duration: 60,
    genderApplicable: 'Unisex',
    isFeatured: true,
    badge: 'Essential',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754483/saloniq/public/general/gen_1632345031435-8.jpg',
    description: 'Customized facial starting ₹800 to ₹7,000 (depends on selected brand e.g. O3+, Cheryl\'s, Lotus).',
    displayOrder: 37,
    isActive: true,
  },
];

const REPAIR_KEYWORDS = [
  'screen', 'battery', 'charging', 'port repair', 'back glass',
  'speaker', 'microphone', 'earpiece', 'camera lens', 'sim tray',
  'display replacement', 'housing restoration', 'button replacement'
];

function isRepairOrCorrupt(service: Partial<SalonService>): boolean {
  if (!service.name) return true;
  const lowerName = service.name.toLowerCase();
  const lowerDesc = (service.description || '').toLowerCase();

  if (REPAIR_KEYWORDS.some(k => lowerName.includes(k) || lowerDesc.includes(k))) {
    return true;
  }
  if (typeof service.price !== 'number' || isNaN(service.price) || service.price <= 0) {
    return true;
  }
  if (typeof service.duration !== 'number' || isNaN(service.duration) || service.duration <= 0) {
    return true;
  }
  return false;
}

export async function uploadServiceImage(file: File): Promise<string> {
  return uploadImageToCloudinary(file, 'saloniq/admin/services', 'service');
}

interface ServicesContextValue {
  services: SalonService[];
  isLoading: boolean;
  activeShopId: number;
  catalogError: string | null;
  addService: (service: Omit<SalonService, 'id'>) => Promise<SalonService>;
  updateService: (id: string, updates: Partial<SalonService>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  toggleServiceStatus: (id: string) => Promise<void>;
  uploadServiceImage: (file: File) => Promise<string>;
  resetToDefaultServices: () => void;
  reloadServices: () => Promise<void>;
}

const ServicesContext = createContext<ServicesContextValue | undefined>(undefined);

function getStorageKey(shopId: number): string {
  return `saloniq_services_shop_${shopId}`;
}

export function ServicesProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const isPublicCatalog = pathname === '/' || pathname.startsWith('/public')
    || pathname.startsWith('/services') || pathname.startsWith('/account')
    || pathname.startsWith('/products') || pathname.startsWith('/product/')
    || pathname.startsWith('/stores') || pathname.startsWith('/membership')
    || pathname.startsWith('/styles') || pathname.startsWith('/customer');
  const [activeShopId, setActiveShopIdState] = useState<number>(() => getActiveShopIdSync());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [catalogError, setCatalogError] = useState<string | null>(null);
  const activeShopIdRef = useRef<number>(activeShopId);
  activeShopIdRef.current = activeShopId;

  // Initialize from shop-namespaced local storage or default catalog
  const [services, setServices] = useState<SalonService[]>(() => {
    if (isPublicCatalog) return [];
    try {
      const initialShopId = getActiveShopIdSync();
      const saved = localStorage.getItem(getStorageKey(initialShopId));
      if (saved) {
        const parsed: SalonService[] = JSON.parse(saved);
        const hasRepairItems = parsed.some(isRepairOrCorrupt);
        const hasMinimalSalonServices = parsed.length >= 10;

        if (!hasRepairItems && hasMinimalSalonServices) {
          return parsed;
        }
      }
    } catch {
      console.warn('Error reading cached services, falling back to default catalog');
    }

    const defaultServices = INITIAL_SALON_SERVICES;
    try {
      localStorage.setItem(getStorageKey(getActiveShopIdSync()), JSON.stringify(defaultServices));
    } catch {
      // storage quota or private browsing fallback
    }
    return defaultServices;
  });

  // Re-load services for a specific shop
  const loadServicesForShop = useCallback(async (shopId: number, failClosed = false) => {
    setIsLoading(true);
    try {
      // 1. Try reading from shop-namespaced cache first for instant UI response
      const cacheKey = getStorageKey(shopId);
      const cached = localStorage.getItem(cacheKey);
      if (cached) {
        try {
          const parsed: SalonService[] = JSON.parse(cached);
          if (parsed && parsed.length >= 10 && !parsed.some(isRepairOrCorrupt)) {
            setServices(parsed);
          }
        } catch {
          // ignore cache parse error
        }
      }

      // 2. Fetch fresh services from Supabase if online
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('shop_id', shopId)
          .order('display_order', { ascending: true })
          .order('id', { ascending: true });

        if (error) throw error;
        if (data && data.length > 0) {
          const fetched: SalonService[] = data
            .map((row: ServiceRow) => {
              let parsedVariants: ServiceVariant[] | undefined;
              if (Array.isArray(row.variants)) {
                parsedVariants = row.variants;
              } else if (typeof row.variants === 'string') {
                try {
                  parsedVariants = JSON.parse(row.variants);
                } catch {
                  parsedVariants = undefined;
                }
              }

              return {
                id: String(row.id),
                name: row.service_name,
                duration: Number(row.duration_minutes) || 30,
                price: Number(row.total_price) || 200,
                priceMax: row.price_max ? Number(row.price_max) : undefined,
                priceType: (row.price_type as PriceType) || (row.price_max ? 'range' : 'fixed'),
                priceNotes: row.price_notes || undefined,
                variants: parsedVariants,
                category: row.category || 'Hair Cut',
                description: row.description || '',
                isActive: row.is_active ?? true,
                imageUrl: row.photo_url || '',
                genderApplicable: ((row.gender_applicable === 'FEMALE' || row.gender_applicable === 'Women')
                  ? 'Women'
                  : (row.gender_applicable === 'MALE' || row.gender_applicable === 'Men')
                    ? 'Men'
                    : 'Unisex') as 'Women' | 'Men' | 'Unisex',
                isFeatured: row.is_featured ?? false,
                displayOrder: typeof row.display_order === 'number' ? row.display_order : 0,
                badge: row.badge || undefined,
              };
            })
            .filter(s => !isRepairOrCorrupt(s));

          if (fetched.length >= 5) {
            setServices(fetched);
            localStorage.setItem(cacheKey, JSON.stringify(fetched));
          } else {
            console.info(`Shop ${shopId} has few services in database; keeping default verified catalog`);
          }
        }
      }
    } catch (error) {
      reportPersistenceError('services.load', error);
      if (failClosed) {
        setServices([]);
        throw error;
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  const resolvePublicShopId = useCallback(async (): Promise<number> => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error('The public catalog is unavailable because Supabase is not configured.');
    }
    const { data, error } = await supabase.rpc('resolve_public_catalog_shop_id');
    const shopId = Number(data);
    if (error || !Number.isInteger(shopId) || shopId <= 0) {
      throw new Error('The public salon shop is not configured unambiguously.');
    }
    return shopId;
  }, []);

  // Public routes resolve their fixed catalog shop independently. Dashboard routes
  // continue following the authenticated Admin/Manager/Staff operational shop.
  useEffect(() => {
    if (isPublicCatalog) {
      setServices([]);
      setCatalogError(null);
      void resolvePublicShopId()
        .then((shopId) => {
          setActiveShopIdState(shopId);
          activeShopIdRef.current = shopId;
          return loadServicesForShop(shopId, true);
        })
        .catch((error: unknown) => {
          setServices([]);
          setCatalogError(error instanceof Error ? error.message : 'The public catalog is unavailable.');
        });
      return;
    }

    const unsubscribe = subscribeToActiveShop((newShopId: number) => {
      setActiveShopIdState(newShopId);
      void loadServicesForShop(newShopId);
    });

    // Initial dashboard load restores the authorized operational shop even when
    // the same SPA session previously visited the fixed public catalog.
    const dashboardShopId = getActiveShopIdSync();
    activeShopIdRef.current = dashboardShopId;
    setActiveShopIdState(dashboardShopId);
    setCatalogError(null);
    void loadServicesForShop(dashboardShopId);

    return () => {
      unsubscribe();
    };
  }, [isPublicCatalog, loadServicesForShop, resolvePublicShopId]);

  const addService = async (service: Omit<SalonService, 'id'>): Promise<SalonService> => {
    if (isPublicCatalog) throw new Error('Catalog mutations are not allowed from public routes.');
    const currentShopId = activeShopIdRef.current;
    const newId = `srv-${Date.now()}`;
    const newService: SalonService = {
      ...service,
      id: newId,
      isActive: service.isActive ?? true,
      price: Number(service.price) || 0,
      priceMax: service.priceMax ? Number(service.priceMax) : undefined,
      priceType: service.priceType || (service.priceMax ? 'range' : 'fixed'),
      priceNotes: service.priceNotes,
      variants: service.variants,
      duration: Number(service.duration) || 30,
      category: service.category || 'Hair Cut',
      genderApplicable: service.genderApplicable || 'Unisex',
      isFeatured: service.isFeatured ?? false,
      displayOrder: Number(service.displayOrder) || 0,
      imageUrl: service.imageUrl || '',
      badge: service.badge,
    };

    if (isSupabaseConfigured && supabase) {
      try {
        const genderDB = newService.genderApplicable === 'Women' ? 'FEMALE' : newService.genderApplicable === 'Men' ? 'MALE' : 'UNISEX';
        const { data, error } = await supabase.from('services').insert({
          shop_id: currentShopId,
          service_name: newService.name,
          duration_minutes: newService.duration,
          total_price: newService.price,
          price_max: newService.priceMax ?? null,
          price_type: newService.priceType,
          price_notes: newService.priceNotes ?? null,
          variants: newService.variants ?? null,
          category: newService.category,
          description: newService.description,
          gender_applicable: genderDB,
          is_active: newService.isActive ?? true,
          photo_url: newService.imageUrl || null,
          is_featured: newService.isFeatured ?? false,
          display_order: newService.displayOrder ?? 0,
          badge: newService.badge || null,
        }).select().single();

        if (error) throw error;
        if (data) {
          const createdId = String(data.id);
          const finalCreated = { ...newService, id: createdId };
          setServices(prev => {
            const updated = [...prev, finalCreated];
            localStorage.setItem(getStorageKey(currentShopId), JSON.stringify(updated));
            return updated;
          });
          return finalCreated;
        }
      } catch (error) {
        reportPersistenceError('services.add', error);
        throw error;
      }
    }

    setServices(prev => {
      const updated = [...prev, newService];
      localStorage.setItem(getStorageKey(currentShopId), JSON.stringify(updated));
      return updated;
    });
    return newService;
  };

  const updateService = async (id: string, updates: Partial<SalonService>) => {
    if (isPublicCatalog) throw new Error('Catalog mutations are not allowed from public routes.');
    const currentShopId = activeShopIdRef.current;

    if (isSupabaseConfigured && supabase) {
      try {
        const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
        if (updates.name !== undefined) payload.service_name = updates.name;
        if (updates.duration !== undefined) payload.duration_minutes = updates.duration;
        if (updates.price !== undefined) payload.total_price = updates.price;
        if (updates.priceType !== undefined) {
          payload.price_type = updates.priceType;
          if (updates.priceType === 'fixed') {
            payload.price_max = null;
            payload.price_notes = null;
            payload.variants = null;
          }
        }
        if (updates.priceMax !== undefined) payload.price_max = updates.priceMax;
        if (updates.priceNotes !== undefined) payload.price_notes = updates.priceNotes;
        if (updates.variants !== undefined) payload.variants = updates.variants;
        if (updates.category !== undefined) payload.category = updates.category;
        if (updates.description !== undefined) payload.description = updates.description;
        if (updates.isActive !== undefined) payload.is_active = updates.isActive;
        if (updates.imageUrl !== undefined) payload.photo_url = updates.imageUrl;
        if (updates.isFeatured !== undefined) payload.is_featured = updates.isFeatured;
        if (updates.displayOrder !== undefined) payload.display_order = updates.displayOrder;
        if (updates.badge !== undefined) payload.badge = updates.badge;
        if (updates.genderApplicable !== undefined) {
          payload.gender_applicable = updates.genderApplicable === 'Women' ? 'FEMALE' : updates.genderApplicable === 'Men' ? 'MALE' : 'UNISEX';
        }

        const numericId = Number(id);
        if (!isNaN(numericId)) {
          const { error } = await supabase.from('services').update(payload)
            .eq('id', numericId).eq('shop_id', currentShopId);
          if (error) throw error;
        }
      } catch (error) {
        reportPersistenceError('services.update', error);
        throw error;
      }
    }
    setServices(prev => {
      const updated = prev.map(s => (s.id === id ? { ...s, ...updates } : s));
      localStorage.setItem(getStorageKey(currentShopId), JSON.stringify(updated));
      return updated;
    });
  };

  // Safe soft-delete: flags is_active = false in Supabase, preserves historical appointment records
  const deleteService = async (id: string) => {
    if (isPublicCatalog) throw new Error('Catalog mutations are not allowed from public routes.');
    const currentShopId = activeShopIdRef.current;

    if (isSupabaseConfigured && supabase) {
      try {
        const numericId = Number(id);
        if (!isNaN(numericId)) {
          const { error } = await supabase.from('services').update({
            is_active: false,
            updated_at: new Date().toISOString(),
          }).eq('id', numericId).eq('shop_id', currentShopId);
          if (error) throw error;
        }
      } catch (error) {
        reportPersistenceError('services.delete', error);
        throw error;
      }
    }
    setServices(prev => {
      const updated = prev.filter(s => s.id !== id);
      localStorage.setItem(getStorageKey(currentShopId), JSON.stringify(updated));
      return updated;
    });
  };

  const toggleServiceStatus = async (id: string) => {
    const target = services.find(s => s.id === id);
    if (!target) return;
    await updateService(id, { isActive: !target.isActive });
  };

  const resetToDefaultServices = () => {
    const currentShopId = activeShopIdRef.current;
    setServices(INITIAL_SALON_SERVICES);
    try {
      localStorage.setItem(getStorageKey(currentShopId), JSON.stringify(INITIAL_SALON_SERVICES));
    } catch {
      // ignore storage error
    }
  };

  const reloadServices = async () => {
    await loadServicesForShop(activeShopIdRef.current);
  };

  return (
    <ServicesContext.Provider value={{
      services,
      isLoading,
      activeShopId,
      catalogError,
      addService,
      updateService,
      deleteService,
      toggleServiceStatus,
      uploadServiceImage,
      resetToDefaultServices,
      reloadServices,
    }}>
      {children}
    </ServicesContext.Provider>
  );
}

export function useServices() {
  const context = useContext(ServicesContext);
  if (!context) throw new Error('useServices must be used within a ServicesProvider');
  return context;
}
