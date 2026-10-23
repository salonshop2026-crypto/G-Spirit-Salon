import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, reportPersistenceError } from '@/services/salonDataService';

export interface HeroBanner {
  id: string;
  src: string;
  durationType: 'permanent' | 'specific_date';
  endDate?: string;
  isActive: boolean;
  order: number;
  createdAt?: string;

  // Optional backward-compatibility fields
  title?: string;
  headline?: string;
  subtitle?: string;
  subhead?: string;
  tag?: string;
  ctaText?: string;
  to?: string;
  mobileSrc?: string;
}

interface HeroBannerRow {
  id: string; image_url: string; duration_type?: HeroBanner['durationType']; end_date?: string;
  display_order?: number; is_active?: boolean; created_at?: string; title?: string;
  headline?: string; subtitle?: string; badge?: string; cta_text?: string;
  cta_url?: string; mobile_image_url?: string;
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
    id: 'banner-vip',
    src: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754272/saloniq/public/banners/hero-banner-3.jpg',
    durationType: 'permanent',
    order: 0,
    isActive: true,
    tag: '',
    headline: '',
    subtitle: '',
    ctaText: '',
    to: '/membership',
  },
  {
    id: 'banner-fire',
    src: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754270/saloniq/public/banners/hero-banner-2.jpg',
    durationType: 'permanent',
    order: 1,
    isActive: true,
    tag: '',
    headline: '',
    subtitle: '',
    ctaText: '',
    to: '/services',
  },
  {
    id: 'banner-stylist',
    src: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754265/saloniq/public/banners/hero-banner-1.jpg',
    durationType: 'permanent',
    order: 2,
    isActive: true,
    tag: '',
    headline: '',
    subtitle: '',
    ctaText: '',
    to: '/services',
  },
];

const LOCAL_STORAGE_KEY = 'gspirit_hero_banners_v5';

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

  // Sync to localStorage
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
          const mapped: HeroBanner[] = data.map((row: HeroBannerRow) => ({
            id: row.id,
            src: row.image_url,
            durationType: row.duration_type || (row.end_date ? 'specific_date' : 'permanent'),
            endDate: row.end_date || undefined,
            order: row.display_order ?? 0,
            isActive: Boolean(row.is_active),
            createdAt: row.created_at,
            title: row.title || undefined,
            headline: row.headline || undefined,
            subtitle: row.subtitle || undefined,
            tag: row.badge || undefined,
            ctaText: row.cta_text || undefined,
            to: row.cta_url || undefined,
            mobileSrc: row.mobile_image_url || undefined,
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
      if (b.durationType === 'specific_date' && b.endDate) {
        const end = new Date(b.endDate).getTime();
        if (now > end) return false;
      }
      return true;
    });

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
          image_url: newBanner.src,
          duration_type: newBanner.durationType,
          end_date: newBanner.durationType === 'specific_date' ? newBanner.endDate || null : null,
          display_order: newBanner.order,
          is_active: newBanner.isActive,
          title: 'Promotional Banner',
          headline: '',
          subtitle: '',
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
        const payload: Record<string, unknown> = {};
        if (updates.src !== undefined) payload.image_url = updates.src;
        if (updates.durationType !== undefined) payload.duration_type = updates.durationType;
        if (updates.endDate !== undefined) payload.end_date = updates.endDate || null;
        if (updates.order !== undefined) payload.display_order = updates.order;
        if (updates.isActive !== undefined) payload.is_active = updates.isActive;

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
