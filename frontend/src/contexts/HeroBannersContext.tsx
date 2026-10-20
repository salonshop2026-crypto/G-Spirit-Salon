import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, reportPersistenceError } from '@/services/salonDataService';

export interface HeroBanner {
  id: string;
  title: string;
  headline: string;
  subtitle: string;
  src: string;
  mobileSrc?: string;
  tag: string;
  ctaText: string;
  to: string;
  order: number;
  isActive: boolean;
  startDate?: string;
  endDate?: string;
  createdAt?: string;
}

interface HeroBannersContextType {
  banners: HeroBanner[];
  activeBanners: HeroBanner[];
  isLoading: boolean;
  addBanner: (banner: Omit<HeroBanner, 'id' | 'order' | 'createdAt'>) => Promise<HeroBanner>;
  updateBanner: (id: string, updates: Partial<HeroBanner>) => Promise<void>;
  deleteBanner: (id: string) => Promise<void>;
  togglePublish: (id: string) => Promise<void>;
  reorderBanners: (newOrder: HeroBanner[]) => Promise<void>;
  resetToDefaults: () => void;
}

export const INITIAL_HERO_BANNERS: HeroBanner[] = [
  {
    id: 'banner-colour',
    title: 'Balayage & Colour Signature',
    headline: 'G-Spirit Balayage & Colour Assurance',
    subtitle: 'Expert colourists, bespoke formulas, and a complimentary pre-chair consultation.',
    src: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1600&q=80',
    tag: 'PREMIUM HAIR COLOUR',
    ctaText: 'Book Master Colourist',
    to: '/services',
    order: 0,
    isActive: true,
  },
  {
    id: 'banner-festival',
    title: 'Festive Season Promo',
    headline: 'Beauty & Bling — Gifts Worth ₹3 Lakhs',
    subtitle: 'Spin the wheel & win assured luxury hampers on salon services & hair rituals',
    src: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80',
    tag: 'FESTIVAL SPECIAL',
    ctaText: 'Explore Offers',
    to: '/services',
    order: 1,
    isActive: true,
  },
  {
    id: 'banner-cashback',
    title: 'Product Cashback Deal',
    headline: '100% Cashback on Retail Products',
    subtitle: 'Shop Kérastase, L\'Oréal & Redken and get full bill cashback on your salon visit',
    src: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1600&q=80',
    tag: '100% CASHBACK PROMO',
    ctaText: 'Shop Products',
    to: '/products',
    order: 2,
    isActive: true,
  },
  {
    id: 'banner-vip',
    title: 'VIP Black & Gold Membership',
    headline: 'Black & Gold Membership Privileges',
    subtitle: 'Save up to 30% on every service with 12-month validity across all salons',
    src: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=80',
    tag: 'VIP PRIVILEGE',
    ctaText: 'Join VIP Club',
    to: '/membership',
    order: 3,
    isActive: true,
  },
];

const LOCAL_STORAGE_KEY = 'saloniq_hero_banners_v1';

const HeroBannersContext = createContext<HeroBannersContextType | undefined>(undefined);

export const HeroBannersProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [banners, setBanners] = useState<HeroBanner[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        }
      }
    } catch (e) {
      console.warn('Failed to parse hero banners from storage, using defaults');
    }
    return INITIAL_HERO_BANNERS;
  });

  const [isLoading, setIsLoading] = useState(false);

  // Sync to localStorage whenever banners change
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(banners));
    } catch (e) {
      console.error('Failed to save hero banners to localStorage:', e);
    }
  }, [banners]);

  // Load from Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;
    (async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('hero_banners')
          .select('*')
          .order('display_order', { ascending: true });

        if (error) throw error;

        if (active && data && data.length > 0) {
          const mapped: HeroBanner[] = data.map((row: any) => ({
            id: row.id,
            title: row.title,
            headline: row.headline,
            subtitle: row.subtitle || '',
            src: row.image_url,
            mobileSrc: row.mobile_image_url || undefined,
            tag: row.badge || '',
            ctaText: row.cta_text || 'Explore Offers',
            to: row.cta_url || '/services',
            order: row.display_order ?? 0,
            isActive: Boolean(row.is_active),
            startDate: row.start_date || undefined,
            endDate: row.end_date || undefined,
            createdAt: row.created_at,
          }));
          setBanners(mapped);
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(mapped));
        }
      } catch (err) {
        reportPersistenceError('hero_banners.load', err);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Filter currently active banners considering schedule dates
  const activeBanners = useMemo(() => {
    const now = new Date().getTime();
    const filtered = banners.filter((b) => {
      if (!b.isActive) return false;
      if (b.startDate) {
        const start = new Date(b.startDate).getTime();
        if (now < start) return false;
      }
      if (b.endDate) {
        const end = new Date(b.endDate).getTime();
        if (now > end) return false;
      }
      return true;
    });

    // If no active banners found, fallback to initial default banners so public homepage is never blank
    if (filtered.length === 0) {
      return INITIAL_HERO_BANNERS;
    }

    return filtered.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [banners]);

  const addBanner = async (newBannerData: Omit<HeroBanner, 'id' | 'order' | 'createdAt'>) => {
    const newId = createId();
    const maxOrder = banners.reduce((acc, b) => Math.max(acc, b.order ?? 0), -1);
    const newBanner: HeroBanner = {
      ...newBannerData,
      id: newId,
      order: maxOrder + 1,
      createdAt: new Date().toISOString(),
    };

    setBanners((prev) => [...prev, newBanner]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('hero_banners').insert({
          id: newBanner.id,
          title: newBanner.title,
          headline: newBanner.headline,
          subtitle: newBanner.subtitle,
          image_url: newBanner.src,
          mobile_image_url: newBanner.mobileSrc || null,
          badge: newBanner.tag,
          cta_text: newBanner.ctaText,
          cta_url: newBanner.to,
          display_order: newBanner.order,
          is_active: newBanner.isActive,
          start_date: newBanner.startDate || null,
          end_date: newBanner.endDate || null,
        });
      } catch (err) {
        reportPersistenceError('hero_banners.insert', err);
      }
    }

    return newBanner;
  };

  const updateBanner = async (id: string, updates: Partial<HeroBanner>) => {
    setBanners((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
    );

    if (isSupabaseConfigured && supabase) {
      try {
        const payload: Record<string, any> = {};
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.headline !== undefined) payload.headline = updates.headline;
        if (updates.subtitle !== undefined) payload.subtitle = updates.subtitle;
        if (updates.src !== undefined) payload.image_url = updates.src;
        if (updates.mobileSrc !== undefined) payload.mobile_image_url = updates.mobileSrc;
        if (updates.tag !== undefined) payload.badge = updates.tag;
        if (updates.ctaText !== undefined) payload.cta_text = updates.ctaText;
        if (updates.to !== undefined) payload.cta_url = updates.to;
        if (updates.order !== undefined) payload.display_order = updates.order;
        if (updates.isActive !== undefined) payload.is_active = updates.isActive;
        if (updates.startDate !== undefined) payload.start_date = updates.startDate || null;
        if (updates.endDate !== undefined) payload.end_date = updates.endDate || null;

        await supabase.from('hero_banners').update(payload).eq('id', id);
      } catch (err) {
        reportPersistenceError('hero_banners.update', err);
      }
    }
  };

  const deleteBanner = async (id: string) => {
    setBanners((prev) => prev.filter((b) => b.id !== id));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('hero_banners').delete().eq('id', id);
      } catch (err) {
        reportPersistenceError('hero_banners.delete', err);
      }
    }
  };

  const togglePublish = async (id: string) => {
    const target = banners.find((b) => b.id === id);
    if (!target) return;
    await updateBanner(id, { isActive: !target.isActive });
  };

  const reorderBanners = async (newOrderedList: HeroBanner[]) => {
    const updated = newOrderedList.map((banner, index) => ({
      ...banner,
      order: index,
    }));

    setBanners(updated);

    if (isSupabaseConfigured && supabase) {
      try {
        await Promise.all(
          updated.map((b) =>
            supabase.from('hero_banners').update({ display_order: b.order }).eq('id', b.id)
          )
        );
      } catch (err) {
        reportPersistenceError('hero_banners.reorder', err);
      }
    }
  };

  const resetToDefaults = () => {
    setBanners(INITIAL_HERO_BANNERS);
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(INITIAL_HERO_BANNERS));
  };

  return (
    <HeroBannersContext.Provider
      value={{
        banners,
        activeBanners,
        isLoading,
        addBanner,
        updateBanner,
        deleteBanner,
        togglePublish,
        reorderBanners,
        resetToDefaults,
      }}
    >
      {children}
    </HeroBannersContext.Provider>
  );
};

export const useHeroBanners = () => {
  const context = useContext(HeroBannersContext);
  if (!context) {
    throw new Error('useHeroBanners must be used within a HeroBannersProvider');
  }
  return context;
};
