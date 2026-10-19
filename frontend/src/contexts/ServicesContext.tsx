import { createContext, ReactNode, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getActiveShopId, reportPersistenceError } from '@/services/salonDataService';

export interface SalonService {
  id: string;
  name: string;
  duration: number; // in minutes
  price: number;    // in INR
  category: 'Hair Services' | 'Skin and Facial Services' | 'Grooming Services' | 'Manicure and Pedicure' | 'Bridal and Makeup Services' | string;
  description: string;
  isActive?: boolean;
}

export const SALON_CATEGORIES = [
  'All',
  'Hair Services',
  'Skin and Facial Services',
  'Grooming Services',
  'Manicure and Pedicure',
  'Bridal and Makeup Services'
] as const;

export const INITIAL_SALON_SERVICES: SalonService[] = [
  // A. Hair Services
  { id: 'hair-1', name: 'Basic Haircut', duration: 30, price: 200, category: 'Hair Services', description: 'Standard haircut and shape-up by senior barber', isActive: true },
  { id: 'hair-2', name: 'Premium Haircut', duration: 45, price: 350, category: 'Hair Services', description: 'Precision haircut, hair wash, and professional blow dry styling', isActive: true },
  { id: 'hair-3', name: 'Hair Wash', duration: 15, price: 100, category: 'Hair Services', description: 'Refreshing hair cleanse with premium shampoo and conditioner', isActive: true },
  { id: 'hair-4', name: 'Hair Styling', duration: 30, price: 300, category: 'Hair Services', description: 'Custom blow dry and heat styling for casual or formal occasions', isActive: true },
  { id: 'hair-5', name: 'Blow Dry', duration: 30, price: 250, category: 'Hair Services', description: 'Classic blow dry for natural bounce, volume, and smoothness', isActive: true },
  { id: 'hair-6', name: 'Hair Spa', duration: 60, price: 700, category: 'Hair Services', description: 'Deep conditioning therapy, steam, and relaxing scalp massage', isActive: true },
  { id: 'hair-7', name: 'Hair Coloring', duration: 90, price: 1200, category: 'Hair Services', description: 'Root touch-up or global coloring with rich, ammonia-free shades', isActive: true },
  { id: 'hair-8', name: 'Hair Smoothening', duration: 120, price: 2500, category: 'Hair Services', description: 'Keratin-infused smoothening treatment for silky, frizz-free hair', isActive: true },
  { id: 'hair-9', name: 'Hair Straightening', duration: 120, price: 2000, category: 'Hair Services', description: 'Thermal or chemical straightening for permanent sleek finish', isActive: true },
  { id: 'hair-10', name: 'Beard Trim', duration: 15, price: 100, category: 'Hair Services', description: 'Quick beard shape-up, moustache trim, and cheek line contouring', isActive: true },
  { id: 'hair-11', name: 'Beard Styling', duration: 20, price: 200, category: 'Hair Services', description: 'Detailed beard grooming with hot towel therapy and beard oil massage', isActive: true },

  // B. Skin and Facial Services
  { id: 'skin-1', name: 'Cleanup', duration: 30, price: 400, category: 'Skin and Facial Services', description: 'Basic skin pore cleansing, exfoliation, and blackhead removal', isActive: true },
  { id: 'skin-2', name: 'Basic Facial', duration: 45, price: 600, category: 'Skin and Facial Services', description: 'Gentle hydrating facial for everyday glow and skin refreshment', isActive: true },
  { id: 'skin-3', name: 'Premium Facial', duration: 60, price: 1200, category: 'Skin and Facial Services', description: 'Luxury anti-aging and brightening facial with collagen mask', isActive: true },
  { id: 'skin-4', name: 'De-Tan Treatment', duration: 30, price: 500, category: 'Skin and Facial Services', description: 'Instant sun damage removal and skin tone evening pack', isActive: true },
  { id: 'skin-5', name: 'Face Bleach', duration: 20, price: 250, category: 'Skin and Facial Services', description: 'Gentle herbal face bleaching for instant brightness', isActive: true },
  { id: 'skin-6', name: 'Anti-Acne Facial', duration: 60, price: 900, category: 'Skin and Facial Services', description: 'Targeted tea-tree and salicylic therapy for clear, blemish-free skin', isActive: true },

  // C. Grooming Services
  { id: 'groom-1', name: 'Eyebrow Threading', duration: 10, price: 50, category: 'Grooming Services', description: 'Precision eyebrow shaping using organic antibacterial thread', isActive: true },
  { id: 'groom-2', name: 'Upper Lip Threading', duration: 10, price: 30, category: 'Grooming Services', description: 'Quick and hygienic hair removal from the upper lip area', isActive: true },
  { id: 'groom-3', name: 'Full Face Threading', duration: 20, price: 150, category: 'Grooming Services', description: 'Complete facial hair removal including brows, upper lip, and chin', isActive: true },
  { id: 'groom-4', name: 'Waxing', duration: 30, price: 300, category: 'Grooming Services', description: 'Gentle strip waxing with soothing post-wax application', isActive: true },
  { id: 'groom-5', name: 'Full Arms Waxing', duration: 30, price: 250, category: 'Grooming Services', description: 'Smooth arm hair removal with skin-calming aloe vera gel', isActive: true },
  { id: 'groom-6', name: 'Full Legs Waxing', duration: 45, price: 400, category: 'Grooming Services', description: 'Thorough legs waxing followed by moisturizing massage', isActive: true },
  { id: 'groom-7', name: 'Underarms Waxing', duration: 15, price: 100, category: 'Grooming Services', description: 'Hygienic and gentle underarms waxing', isActive: true },

  // D. Manicure and Pedicure
  { id: 'mani-1', name: 'Manicure', duration: 30, price: 350, category: 'Manicure and Pedicure', description: 'Classic hand care, cuticle treatment, gentle scrub, and nail polish', isActive: true },
  { id: 'mani-2', name: 'Pedicure', duration: 45, price: 450, category: 'Manicure and Pedicure', description: 'Aromatic foot soak, dead skin exfoliation, and relaxing foot massage', isActive: true },
  { id: 'mani-3', name: 'Nail Art', duration: 30, price: 300, category: 'Manicure and Pedicure', description: 'Creative nail designs, French tips, and gel accents', isActive: true },

  // E. Bridal and Makeup Services
  { id: 'bridal-1', name: 'Party Makeup', duration: 60, price: 1500, category: 'Bridal and Makeup Services', description: 'Glamorous event makeover with HD foundation and eye makeup', isActive: true },
  { id: 'bridal-2', name: 'Engagement Makeup', duration: 90, price: 3500, category: 'Bridal and Makeup Services', description: 'Special celebration makeover with hairstyling and dupatta drape', isActive: true },
  { id: 'bridal-3', name: 'Bridal Makeup', duration: 180, price: 8000, category: 'Bridal and Makeup Services', description: 'Luxury full bridal makeover with premium HD cosmetics and jewel styling', isActive: true },
  { id: 'bridal-4', name: 'Saree Draping', duration: 30, price: 500, category: 'Bridal and Makeup Services', description: 'Professional traditional or contemporary saree pleating and draping', isActive: true },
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

interface ServicesContextValue {
  services: SalonService[];
  addService: (service: Omit<SalonService, 'id'>) => Promise<void>;
  updateService: (id: string, updates: Partial<SalonService>) => Promise<void>;
  deleteService: (id: string) => Promise<void>;
  toggleServiceStatus: (id: string) => Promise<void>;
  resetToDefaultServices: () => void;
}

const ServicesContext = createContext<ServicesContextValue | undefined>(undefined);

export function ServicesProvider({ children }: { children: ReactNode }) {
  const [services, setServices] = useState<SalonService[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_services');
      if (saved) {
        const parsed: SalonService[] = JSON.parse(saved);
        // Check if cached services have any mobile repair items or lack valid price/duration
        const hasRepairItems = parsed.some(isRepairOrCorrupt);
        const hasMinimalSalonServices = parsed.length >= 10;
        
        if (!hasRepairItems && hasMinimalSalonServices) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Error reading cached services, falling back to default catalog');
    }
    
    // Default to clean official salon catalog
    localStorage.setItem('saloniq_services', JSON.stringify(INITIAL_SALON_SERVICES));
    return INITIAL_SALON_SERVICES;
  });

  // Load from Supabase if online and configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadServices = async () => {
      try {
        const shopId = await getActiveShopId();
        const { data, error } = await supabase
          .from('services')
          .select('*')
          .eq('shop_id', shopId)
          .eq('is_active', true)
          .order('id');

        if (error) throw error;
        if (!active || !data || data.length === 0) return;

        // Map and filter out any invalid/repair entries
        const fetched: SalonService[] = data
          .map((row: any) => ({
            id: String(row.id),
            name: row.service_name,
            duration: Number(row.duration_minutes) || 30,
            price: Number(row.total_price) || 200,
            category: row.category || 'Hair Services',
            description: row.description || '',
            isActive: row.is_active ?? true,
          }))
          .filter(s => !isRepairOrCorrupt(s));

        // If database returned valid salon services, use them
        if (fetched.length >= 5) {
          setServices(fetched);
          localStorage.setItem('saloniq_services', JSON.stringify(fetched));
        } else {
          console.info('Database services table needs seeding with default salon catalog');
        }
      } catch (error) {
        reportPersistenceError('services.load', error);
      }
    };

    void loadServices();
    return () => { active = false; };
  }, []);

  const addService = async (service: Omit<SalonService, 'id'>) => {
    const newId = `srv-${Date.now()}`;
    const newService: SalonService = {
      ...service,
      id: newId,
      isActive: service.isActive ?? true,
      price: Number(service.price) || 0,
      duration: Number(service.duration) || 30,
    };

    setServices(prev => {
      const updated = [...prev, newService];
      localStorage.setItem('saloniq_services', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      try {
        const shopId = await getActiveShopId();
        await supabase.from('services').insert({
          shop_id: shopId,
          service_name: newService.name,
          duration_minutes: newService.duration,
          total_price: newService.price,
          category: newService.category,
          description: newService.description,
          gender_applicable: 'UNISEX',
          is_active: newService.isActive ?? true,
        });
      } catch (error) {
        reportPersistenceError('services.add', error);
      }
    }
  };

  const updateService = async (id: string, updates: Partial<SalonService>) => {
    setServices(prev => {
      const updated = prev.map(s => (s.id === id ? { ...s, ...updates } : s));
      localStorage.setItem('saloniq_services', JSON.stringify(updated));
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
      localStorage.setItem('saloniq_services', JSON.stringify(updated));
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
    localStorage.setItem('saloniq_services', JSON.stringify(INITIAL_SALON_SERVICES));
  };

  return (
    <ServicesContext.Provider value={{
      services,
      addService,
      updateService,
      deleteService,
      toggleServiceStatus,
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

