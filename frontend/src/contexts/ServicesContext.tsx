import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getActiveShopId, reportPersistenceError } from '@/services/salonDataService';

export interface SalonService {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;    // in INR
  category: string;
  description: string;
  isActive?: boolean;
  imageUrl?: string;
  genderApplicable?: 'Women' | 'Men' | 'Unisex';
  isFeatured?: boolean;
  displayOrder?: number;
  badge?: 'Popular' | 'Trending' | 'Essential' | 'Relax' | string;
}

export const SALON_CATEGORIES = [
  'All',
  'Hair Cut',
  'Hair Wash',
  'Colour',
  'Head Massage',
  'Skin & Facial',
  'Beard & Shave',
  'Manicure & Pedicure',
  'Bridal & Makeup'
] as const;

export const INITIAL_SALON_SERVICES: SalonService[] = [
  // --- Women Featured Services ---
  {
    id: 'w-feat-1',
    name: 'Haircut',
    duration: 30,
    price: 1200,
    category: 'Hair Cut',
    genderApplicable: 'Women',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=400&auto=format&fit=crop&q=80',
    description: 'Signature consultation, precision cut, and blow dry finish by senior stylist.',
    displayOrder: 1,
    isActive: true,
  },
  {
    id: 'w-feat-2',
    name: 'Hair Colour',
    duration: 90,
    price: 2500,
    category: 'Colour',
    genderApplicable: 'Women',
    isFeatured: true,
    badge: 'Trending',
    imageUrl: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80',
    description: 'Ammonia-free rich gloss tint for radiant, multidimensional shine.',
    displayOrder: 2,
    isActive: true,
  },
  {
    id: 'w-feat-3',
    name: 'Hair Wash',
    duration: 20,
    price: 300,
    category: 'Hair Wash',
    genderApplicable: 'Women',
    isFeatured: true,
    badge: 'Essential',
    imageUrl: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&auto=format&fit=crop&q=80',
    description: 'Invigorating scalp cleanse and nourishing botanical conditioner.',
    displayOrder: 3,
    isActive: true,
  },
  {
    id: 'w-feat-4',
    name: 'Head Massage',
    duration: 30,
    price: 500,
    category: 'Head Massage',
    genderApplicable: 'Women',
    isFeatured: true,
    badge: 'Relax',
    imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&auto=format&fit=crop&q=80',
    description: 'Aromatherapy acupressure scalp massage relieving tension and stress.',
    displayOrder: 4,
    isActive: true,
  },

  // --- Women Hair Cut ---
  {
    id: 'w-cut-1',
    name: 'Basic Haircut',
    duration: 30,
    price: 700,
    category: 'Hair Cut',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=400&auto=format&fit=crop&q=80',
    description: 'Classic trim, ends reshaping, and clean perimeter edge.',
    displayOrder: 5,
    isActive: true,
  },
  {
    id: 'w-cut-2',
    name: 'Layer Cut',
    duration: 40,
    price: 900,
    category: 'Hair Cut',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400&auto=format&fit=crop&q=80',
    description: 'Feathered cascading layers that boost natural volume and movement.',
    displayOrder: 6,
    isActive: true,
  },
  {
    id: 'w-cut-3',
    name: 'U Cut',
    duration: 40,
    price: 800,
    category: 'Hair Cut',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80',
    description: 'Soft curved U-silhouette enhancing thickness and silhouette.',
    displayOrder: 7,
    isActive: true,
  },
  {
    id: 'w-cut-4',
    name: 'Fringe Cut',
    duration: 30,
    price: 600,
    category: 'Hair Cut',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
    description: 'Face-framing curtain bangs or classic French wispy fringe.',
    displayOrder: 8,
    isActive: true,
  },

  // --- Women Hair Wash ---
  {
    id: 'w-wash-1',
    name: 'Basic Hair Wash',
    duration: 20,
    price: 300,
    category: 'Hair Wash',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=400&auto=format&fit=crop&q=80',
    description: 'Gentle lathering wash with pH-balanced salon care shampoo.',
    displayOrder: 9,
    isActive: true,
  },
  {
    id: 'w-wash-2',
    name: 'Premium Wash',
    duration: 30,
    price: 500,
    category: 'Hair Wash',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=400&auto=format&fit=crop&q=80',
    description: 'Luxury dual-cleanse followed by hydrating argan hair mask.',
    displayOrder: 10,
    isActive: true,
  },
  {
    id: 'w-wash-3',
    name: 'Anti Hair Fall Wash',
    duration: 30,
    price: 600,
    category: 'Hair Wash',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&auto=format&fit=crop&q=80',
    description: 'Strengthening biotin and keratin-infused root fortifying wash.',
    displayOrder: 11,
    isActive: true,
  },
  {
    id: 'w-wash-4',
    name: 'Scalp Detox',
    duration: 40,
    price: 700,
    category: 'Hair Wash',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&auto=format&fit=crop&q=80',
    description: 'Deep clarifying sea salt scrub that clears residue and sebum.',
    displayOrder: 12,
    isActive: true,
  },

  // --- Women Colour ---
  {
    id: 'w-col-1',
    name: 'Global Colour',
    duration: 120,
    price: 2500,
    category: 'Colour',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=400&auto=format&fit=crop&q=80',
    description: 'All-over uniform high-definition shade with glossy mirror finish.',
    displayOrder: 13,
    isActive: true,
  },
  {
    id: 'w-col-2',
    name: 'Roots Touch Up',
    duration: 90,
    price: 1800,
    category: 'Colour',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?w=400&auto=format&fit=crop&q=80',
    description: 'Seamless regrowth grey coverage blended with existing tone.',
    displayOrder: 14,
    isActive: true,
  },
  {
    id: 'w-col-3',
    name: 'Highlights',
    duration: 120,
    price: 3000,
    category: 'Colour',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80',
    description: 'Precision foil highlights giving radiant dimension and brightness.',
    displayOrder: 15,
    isActive: true,
  },
  {
    id: 'w-col-4',
    name: 'Balayage',
    duration: 150,
    price: 3500,
    category: 'Colour',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80',
    description: 'Freehand hand-painted graduated caramel or blonde gradients.',
    displayOrder: 16,
    isActive: true,
  },

  // --- Skin & Facial ---
  {
    id: 'w-face-1',
    name: 'HydraFacial Glow',
    duration: 45,
    price: 2499,
    category: 'Skin & Facial',
    genderApplicable: 'Women',
    isFeatured: false,
    badge: 'Popular',
    imageUrl: 'https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=400&auto=format&fit=crop&q=80',
    description: 'Vortex vacuum pore extraction with antioxidant hydration.',
    displayOrder: 17,
    isActive: true,
  },
  {
    id: 'w-face-2',
    name: 'De-Tan Therapy',
    duration: 30,
    price: 899,
    category: 'Skin & Facial',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80',
    description: 'Lactic and fruit acid active pack for instant sun-tan clearing.',
    displayOrder: 18,
    isActive: true,
  },
  {
    id: 'w-face-3',
    name: 'Brightening Facial',
    duration: 60,
    price: 1899,
    category: 'Skin & Facial',
    genderApplicable: 'Women',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&auto=format&fit=crop&q=80',
    description: 'Vitamin C infused brightening treatment restoring natural glow.',
    displayOrder: 19,
    isActive: true,
  },
  {
    id: 'w-face-4',
    name: 'Gold Radiance',
    duration: 60,
    price: 3299,
    category: 'Skin & Facial',
    genderApplicable: 'Women',
    isFeatured: false,
    badge: 'Essential',
    imageUrl: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=400&auto=format&fit=crop&q=80',
    description: '24K colloidal gold facial for tightening and opulent luminosity.',
    displayOrder: 20,
    isActive: true,
  },

  // --- Men Featured Services ---
  {
    id: 'm-feat-1',
    name: 'Men\'s Haircut',
    duration: 30,
    price: 450,
    category: 'Hair Cut',
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Popular',
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
    description: 'Tailored masculine cut with taper, fade, and razor neckline.',
    displayOrder: 21,
    isActive: true,
  },
  {
    id: 'm-feat-2',
    name: 'Beard Sculpt',
    duration: 20,
    price: 350,
    category: 'Beard & Shave',
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Trending',
    imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    description: 'Sharp straight-razor cheek line contour and moustache styling.',
    displayOrder: 22,
    isActive: true,
  },
  {
    id: 'm-feat-3',
    name: 'Men\'s Hair Wash',
    duration: 15,
    price: 200,
    category: 'Hair Wash',
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Essential',
    imageUrl: 'https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&auto=format&fit=crop&q=80',
    description: 'Refreshing mint-tea tree cleanse with cooling conditioner.',
    displayOrder: 23,
    isActive: true,
  },
  {
    id: 'm-feat-4',
    name: 'Men\'s Head Massage',
    duration: 30,
    price: 400,
    category: 'Head Massage',
    genderApplicable: 'Men',
    isFeatured: true,
    badge: 'Relax',
    imageUrl: 'https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&auto=format&fit=crop&q=80',
    description: 'Stress relief pressure point massage with almond therapy oil.',
    displayOrder: 24,
    isActive: true,
  },

  // --- Men Hair Cut ---
  {
    id: 'm-cut-1',
    name: 'Classic Cut',
    duration: 30,
    price: 350,
    category: 'Hair Cut',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&auto=format&fit=crop&q=80',
    description: 'Timeless gentleman scissor cut with side parting.',
    displayOrder: 25,
    isActive: true,
  },
  {
    id: 'm-cut-2',
    name: 'Mid Fade',
    duration: 30,
    price: 450,
    category: 'Hair Cut',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
    description: 'Seamless skin to mid fade with textured crown volume.',
    displayOrder: 26,
    isActive: true,
  },
  {
    id: 'm-cut-3',
    name: 'Taper Fade',
    duration: 30,
    price: 400,
    category: 'Hair Cut',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    description: 'Subtle temple and nape taper with blended length.',
    displayOrder: 27,
    isActive: true,
  },
  {
    id: 'm-cut-4',
    name: 'Buzz Cut',
    duration: 20,
    price: 250,
    category: 'Hair Cut',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    description: 'Uniform clipper cut with razor boundary clean-up.',
    displayOrder: 28,
    isActive: true,
  },

  // --- Men Beard & Shave ---
  {
    id: 'm-brd-1',
    name: 'Beard Trim',
    duration: 15,
    price: 200,
    category: 'Beard & Shave',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80',
    description: 'Quick length reduction and line maintenance.',
    displayOrder: 29,
    isActive: true,
  },
  {
    id: 'm-brd-2',
    name: 'Hot Towel Shave',
    duration: 25,
    price: 300,
    category: 'Beard & Shave',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80',
    description: 'Pre-shave steam towel, rich lather, and straight razor shave.',
    displayOrder: 30,
    isActive: true,
  },
  {
    id: 'm-brd-3',
    name: 'Beard Spa',
    duration: 30,
    price: 450,
    category: 'Beard & Shave',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80',
    description: 'Deep conditioning steam, softening balm, and beard comb out.',
    displayOrder: 31,
    isActive: true,
  },
  {
    id: 'm-brd-4',
    name: 'Grey Blending',
    duration: 30,
    price: 500,
    category: 'Beard & Shave',
    genderApplicable: 'Men',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80',
    description: 'Natural semi-permanent tint camouflaging grey beard hairs.',
    displayOrder: 32,
    isActive: true,
  },

  // --- Unisex Manicure & Pedicure ---
  {
    id: 'uni-mani-1',
    name: 'Classic Manicure',
    duration: 30,
    price: 350,
    category: 'Manicure & Pedicure',
    genderApplicable: 'Unisex',
    isFeatured: false,
    imageUrl: 'https://images.unsplash.com/photo-1632345031435-8727f6897d53?w=400&auto=format&fit=crop&q=80',
    description: 'Hand care, cuticle treatment, gentle scrub, and nail finish.',
    displayOrder: 33,
    isActive: true,
  },
  {
    id: 'uni-pedi-1',
    name: 'Luxury Pedicure',
    duration: 45,
    price: 550,
    category: 'Manicure & Pedicure',
    genderApplicable: 'Unisex',
    isFeatured: false,
    badge: 'Relax',
    imageUrl: 'https://images.unsplash.com/photo-1519415510236-718bdfcd89c8?w=400&auto=format&fit=crop&q=80',
    description: 'Aromatic herbal foot soak, dead skin exfoliation, and relaxing foot massage.',
    displayOrder: 34,
    isActive: true,
  },

  // --- Bridal & Makeup ---
  {
    id: 'w-bridal-1',
    name: 'Bridal Makeover Luxury',
    duration: 180,
    price: 8500,
    category: 'Bridal & Makeup',
    genderApplicable: 'Women',
    isFeatured: false,
    badge: 'Popular',
    imageUrl: 'https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?w=400&auto=format&fit=crop&q=80',
    description: 'Luxury full bridal makeover with premium HD cosmetics, hair styling and draping.',
    displayOrder: 35,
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
  if (!isSupabaseConfigured || !supabase) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  try {
    const fileExt = file.name.split('.').pop() || 'jpg';
    const fileName = `service_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${fileExt}`;
    const filePath = `catalog/${fileName}`;

    const { error: uploadError } = await supabase.storage
      .from('services')
      .upload(filePath, file, {
        cacheControl: '3600',
        upsert: true,
      });

    if (uploadError) {
      console.warn('Supabase storage upload failed, falling back to data URL:', uploadError);
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });
    }

    const { data: publicUrlData } = supabase.storage
      .from('services')
      .getPublicUrl(filePath);

    return publicUrlData.publicUrl;
  } catch (err) {
    console.warn('Storage error, falling back to data URL:', err);
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }
}

interface ServicesContextValue {
  services: SalonService[];
  isLoading: boolean;
  addService: (service: Omit<SalonService, 'id'>) => Promise<SalonService>;
  updateService: (id: string, updates: Partial<SalonService>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  toggleServiceStatus: (id: string) => Promise<void>;
  uploadServiceImage: (file: File) => Promise<string>;
  resetToDefaultServices: () => void;
}

const ServicesContext = createContext<ServicesContextValue | undefined>(undefined);

export function ServicesProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [services, setServices] = useState<SalonService[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_services_v2');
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

    localStorage.setItem('saloniq_services_v2', JSON.stringify(INITIAL_SALON_SERVICES));
    return INITIAL_SALON_SERVICES;
  });

  // Load from Supabase if online and configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadServices = async () => {
      setIsLoading(true);
      try {
        const shopId = await getActiveShopId();
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('shop_id', shopId)
          .order('display_order', { ascending: true })
          .order('id', { ascending: true });

        if (error) throw error;
        if (!active || !data || data.length === 0) {
          setIsLoading(false);
          return;
        }

        // Map and filter out any invalid/repair entries
        const fetched: SalonService[] = data
          .map((row: any) => ({
            id: String(row.id),
            name: row.service_name,
            duration: Number(row.duration_minutes) || 30,
            price: Number(row.total_price) || 200,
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
          }))
          .filter(s => !isRepairOrCorrupt(s));

        if (fetched.length >= 5) {
          setServices(fetched);
          localStorage.setItem('saloniq_services_v2', JSON.stringify(fetched));
        } else {
          console.info('Database services table has few items; keeping defaults');
        }
      } catch (error) {
        reportPersistenceError('services.load', error);
      } finally {
        if (active) setIsLoading(false);
      }
    };

    void loadServices();
    return () => { active = false; };
  }, []);

  const addService = async (service: Omit<SalonService, 'id'>): Promise<SalonService> => {
    const newId = `srv-${Date.now()}`;
    const newService: SalonService = {
      ...service,
      id: newId,
      isActive: service.isActive ?? true,
      price: Number(service.price) || 0,
      duration: Number(service.duration) || 30,
      category: service.category || 'Hair Cut',
      genderApplicable: service.genderApplicable || 'Unisex',
      isFeatured: service.isFeatured ?? false,
      displayOrder: Number(service.displayOrder) || 0,
      imageUrl: service.imageUrl || '',
      badge: service.badge,
    };

    setServices(prev => {
      const updated = [...prev, newService];
      localStorage.setItem('saloniq_services_v2', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      try {
        const shopId = await getActiveShopId();
        const genderDB = newService.genderApplicable === 'Women' ? 'FEMALE' : newService.genderApplicable === 'Men' ? 'MALE' : 'UNISEX';
        const { data, error } = await supabase.from('services').insert({
          shop_id: shopId,
          service_name: newService.name,
          duration_minutes: newService.duration,
          total_price: newService.price,
          category: newService.category,
          description: newService.description,
          gender_applicable: genderDB,
          is_active: newService.isActive ?? true,
          photo_url: newService.imageUrl || null,
          is_featured: newService.isFeatured ?? false,
          display_order: newService.displayOrder ?? 0,
          badge: newService.badge || null,
        }).select().single();

        if (data && !error) {
          // If Supabase returned an auto-increment id, update local id
          const createdId = String(data.id);
          const finalCreated = { ...newService, id: createdId };
          setServices(prev => {
            const updated = prev.map(s => s.id === newId ? finalCreated : s);
            localStorage.setItem('saloniq_services_v2', JSON.stringify(updated));
            return updated;
          });
          return finalCreated;
        }
      } catch (error) {
        reportPersistenceError('services.add', error);
      }
    }

    return newService;
  };

  const updateService = async (id: string, updates: Partial<SalonService>) => {
    setServices(prev => {
      const updated = prev.map(s => (s.id === id ? { ...s, ...updates } : s));
      localStorage.setItem('saloniq_services_v2', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      try {
        const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
        if (updates.name !== undefined) payload.service_name = updates.name;
        if (updates.duration !== undefined) payload.duration_minutes = updates.duration;
        if (updates.price !== undefined) payload.total_price = updates.price;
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
          await supabase.from('services').update(payload).eq('id', numericId);
        }
      } catch (error) {
        reportPersistenceError('services.update', error);
      }
    }
  };

  const deleteService = async (id: string) => {
    setServices(prev => {
      const updated = prev.filter(s => s.id !== id);
      localStorage.setItem('saloniq_services_v2', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      try {
        const numericId = Number(id);
        if (!isNaN(numericId)) {
          await supabase.from('services').update({ is_active: false, updated_at: new Date().toISOString() }).eq('id', numericId);
        }
      } catch (error) {
        reportPersistenceError('services.delete', error);
      }
    }
  };

  const toggleServiceStatus = async (id: string) => {
    const target = services.find(s => s.id === id);
    if (!target) return;
    await updateService(id, { isActive: !target.isActive });
  };

  const resetToDefaultServices = () => {
    setServices(INITIAL_SALON_SERVICES);
    localStorage.setItem('saloniq_services_v2', JSON.stringify(INITIAL_SALON_SERVICES));
  };

  return (
    <ServicesContext.Provider value={{
      services,
      isLoading,
      addService,
      updateService,
      deleteService,
      toggleServiceStatus,
      uploadServiceImage,
      resetToDefaultServices,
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
