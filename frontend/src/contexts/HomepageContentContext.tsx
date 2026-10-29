import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, isUuid, reportPersistenceError } from '@/services/salonDataService';

// ==============================================================================
// 1. DATA MODELS & INTERFACES
// ==============================================================================

export interface DirectorContent {
  photoUrl: string;
  tag: string;
  directorName: string;
  designation: string;
  experienceLabel: string;
  bio: string;
  whatsappUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  youtubeUrl: string;
  statExperienceValue: string;
  statExperienceLabel: string;
  statRatingValue: string;
  statRatingLabel: string;
  statLocationsValue: string; // If empty or 'dynamic', active shop count is used
  statLocationsLabel: string;
  statCertifiedValue: string;
  statCertifiedLabel: string;
  updatedAt?: string;
}

export interface PromotionalBanner {
  id: string;
  imageUrl: string;
  title: string;
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface SalonSpace {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  iconName: string; // 'Scissors' | 'Droplets' | 'Crown' | 'Award' | 'Star' | 'Sparkles' | 'MapPin' | 'Heart'
  order: number;
  isActive: boolean;
  createdAt?: string;
  updatedAt?: string;
}

// Database Row Interfaces
interface DirectorRow {
  singleton?: boolean;
  photo_url?: string;
  tag?: string;
  director_name?: string;
  designation?: string;
  experience_label?: string;
  bio?: string;
  whatsapp_url?: string;
  instagram_url?: string;
  facebook_url?: string;
  youtube_url?: string;
  stat_experience_value?: string;
  stat_experience_label?: string;
  stat_rating_value?: string;
  stat_rating_label?: string;
  stat_locations_value?: string;
  stat_locations_label?: string;
  stat_certified_value?: string;
  stat_certified_label?: string;
  updated_at?: string;
}

interface PromoRow {
  id: string;
  image_url: string;
  title?: string;
  display_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

interface SpaceRow {
  id: string;
  title: string;
  subtitle?: string;
  image_url: string;
  icon_name?: string;
  display_order?: number;
  is_active?: boolean;
  created_at?: string;
  updated_at?: string;
}

interface HomepageContentContextType {
  // Director
  director: DirectorContent;
  updateDirector: (updates: Partial<DirectorContent>) => Promise<void>;

  // Promotional Banner Marquee
  promotionalBanners: PromotionalBanner[];
  activePromotionalBanners: PromotionalBanner[];
  addPromotionalBanner: (banner: Omit<PromotionalBanner, 'id' | 'order' | 'createdAt'>) => Promise<PromotionalBanner>;
  updatePromotionalBanner: (id: string, updates: Partial<PromotionalBanner>) => Promise<void>;
  deletePromotionalBanner: (id: string) => Promise<void>;
  togglePromotionalBanner: (id: string) => Promise<void>;
  reorderPromotionalBanners: (newList: PromotionalBanner[]) => Promise<void>;

  // Salon Spaces Collection
  salonSpaces: SalonSpace[];
  activeSalonSpaces: SalonSpace[];
  addSalonSpace: (space: Omit<SalonSpace, 'id' | 'order' | 'createdAt'>) => Promise<SalonSpace>;
  updateSalonSpace: (id: string, updates: Partial<SalonSpace>) => Promise<void>;
  deleteSalonSpace: (id: string) => Promise<void>;
  toggleSalonSpace: (id: string) => Promise<void>;
  reorderSalonSpaces: (newList: SalonSpace[]) => Promise<void>;

  // Resets
  resetDirectorToDefaults: () => Promise<void>;
  resetPromotionsToDefaults: () => Promise<void>;
  resetSpacesToDefaults: () => Promise<void>;

  // Metadata
  activeShopsCount: number;
  isLoading: boolean;
  isSaving: boolean;
}

// ==============================================================================
// 2. VERIFIED INITIAL DEFAULT DATA (Preserving Live Site Values)
// ==============================================================================

export const INITIAL_DIRECTOR_CONTENT: DirectorContent = {
  photoUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754283/saloniq/public/static/director-profile.jpg',
  tag: 'FOUNDER & DIRECTOR',
  directorName: 'Gaurav C. Shinde',
  designation: 'Salon Director & Creative Hair Specialist',
  experienceLabel: '8+ Years of Artistry',
  bio: 'Guided by over 8 years of devotion to luxury hair architecture, precision styling, and personalized grooming therapies, Gaurav established G-Spirit Salon to deliver an unmatched standard of artistry and hospitality.',
  whatsappUrl: 'https://wa.me/918408018194',
  instagramUrl: 'https://www.instagram.com/g_spirit_unisex_salon_?vrfl=YjlqYW9vZXc1dnA1',
  facebookUrl: 'https://www.facebook.com/share/1Dvy9FmXJs/',
  youtubeUrl: 'https://youtube.com/@gspiritunisexsalon1737?si=35YObzzTzMtbh4-0',
  statExperienceValue: '8+',
  statExperienceLabel: 'Years of experience',
  statRatingValue: '4.9',
  statRatingLabel: 'Client rating',
  statLocationsValue: '6',
  statLocationsLabel: 'Salon locations',
  statCertifiedValue: '100%',
  statCertifiedLabel: 'Certified',
};

export const INITIAL_PROMOTIONAL_BANNERS: PromotionalBanner[] = [
  {
    id: 'promo-team',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754281/saloniq/public/director/team-success.png',
    title: 'G-Spirit Team - Teamwork is the Key to Success',
    order: 0,
    isActive: true,
  },
  {
    id: 'promo-generations',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754274/saloniq/public/director/5-generations.png',
    title: 'Since 1930 - Tradition of 5 Generations in Talegaon',
    order: 1,
    isActive: true,
  },
  {
    id: 'promo-products',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754278/saloniq/public/director/products-stylist.png',
    title: 'Your Personal Stylist - Professional Retail & Styling',
    order: 2,
    isActive: true,
  },
];

export const INITIAL_SALON_SPACES: SalonSpace[] = [
  {
    id: 'space-arena',
    title: 'Styling Arena',
    subtitle: 'Ergonomic hydraulic chairs, ambient vanity mirrors & daylight illumination',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754364/saloniq/public/spaces/styling-arena.jpg',
    iconName: 'Scissors',
    order: 0,
    isActive: true,
  },
  {
    id: 'space-floor',
    title: 'Executive Floor',
    subtitle: 'Spacious styling stations, professional styling trolleys & air-conditioned lounge',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754360/saloniq/public/spaces/salon-floor.jpg',
    iconName: 'Droplets',
    order: 1,
    isActive: true,
  },
  {
    id: 'space-entrance',
    title: 'Storefront & Entrance',
    subtitle: 'Signature G-Spirit facade, glass entrance & welcoming reception lounge',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754359/saloniq/public/spaces/salon-entrance.jpg',
    iconName: 'Crown',
    order: 2,
    isActive: true,
  },
  {
    id: 'space-reception',
    title: 'Honors & Boutique',
    subtitle: 'Prestigious industry awards, sacred blessing shrine & professional product showcase',
    imageUrl: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754362/saloniq/public/spaces/salon-reception.jpg',
    iconName: 'Award',
    order: 3,
    isActive: true,
  },
];

// Local Storage Keys for fast initial render cache
const STORAGE_KEY_DIRECTOR = 'saloniq_homepage_director_v1';
const STORAGE_KEY_PROMOS = 'saloniq_homepage_promos_v1';
const STORAGE_KEY_SPACES = 'saloniq_homepage_spaces_v1';

const HomepageContentContext = createContext<HomepageContentContextType | undefined>(undefined);

// ==============================================================================
// 3. PROVIDER COMPONENT
// ==============================================================================

export const HomepageContentProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  // 1. Director State
  const [director, setDirector] = useState<DirectorContent>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DIRECTOR);
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback
    }
    return INITIAL_DIRECTOR_CONTENT;
  });

  // 2. Promotional Banners State
  const [promotionalBanners, setPromotionalBanners] = useState<PromotionalBanner[]>(() => {
    if (isSupabaseConfigured) return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROMOS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_PROMOTIONAL_BANNERS;
  });

  // 3. Salon Spaces State
  const [salonSpaces, setSalonSpaces] = useState<SalonSpace[]>(() => {
    if (isSupabaseConfigured) return [];
    try {
      const saved = localStorage.getItem(STORAGE_KEY_SPACES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
        }
      }
    } catch {
      // fallback
    }
    return INITIAL_SALON_SPACES;
  });

  const [activeShopsCount, setActiveShopsCount] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Sync to localStorage as cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_DIRECTOR, JSON.stringify(director));
    } catch { /* A full/disabled browser cache must not prevent database-backed content loading. */ }
  }, [director]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROMOS, JSON.stringify(promotionalBanners));
    } catch { /* A full/disabled browser cache must not prevent database-backed content loading. */ }
  }, [promotionalBanners]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SPACES, JSON.stringify(salonSpaces));
    } catch { /* A full/disabled browser cache must not prevent database-backed content loading. */ }
  }, [salonSpaces]);

  // Load authoritative data from Supabase on mount
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let isMounted = true;
    (async () => {
      try {
        setIsLoading(true);

        // Fetch shops count
        const { count: shopCount, error: shopErr } = await supabase
          .from('shops')
          .select('id', { count: 'exact', head: true })
          .eq('is_available', true);
        if (!shopErr && typeof shopCount === 'number' && shopCount > 0 && isMounted) {
          setActiveShopsCount(shopCount);
        }

        // Fetch Director Content
        const { data: directorData, error: directorErr } = await supabase
          .from('homepage_director_content')
          .select('*')
          .eq('singleton', true)
          .maybeSingle();

        if (!directorErr && directorData && isMounted) {
          const row = directorData as DirectorRow;
          const mappedDirector: DirectorContent = {
            photoUrl: row.photo_url || INITIAL_DIRECTOR_CONTENT.photoUrl,
            tag: row.tag || INITIAL_DIRECTOR_CONTENT.tag,
            directorName: row.director_name || INITIAL_DIRECTOR_CONTENT.directorName,
            designation: row.designation || INITIAL_DIRECTOR_CONTENT.designation,
            experienceLabel: row.experience_label || INITIAL_DIRECTOR_CONTENT.experienceLabel,
            bio: row.bio || INITIAL_DIRECTOR_CONTENT.bio,
            whatsappUrl: row.whatsapp_url || INITIAL_DIRECTOR_CONTENT.whatsappUrl,
            instagramUrl: row.instagram_url || INITIAL_DIRECTOR_CONTENT.instagramUrl,
            facebookUrl: row.facebook_url || INITIAL_DIRECTOR_CONTENT.facebookUrl,
            youtubeUrl: row.youtube_url || INITIAL_DIRECTOR_CONTENT.youtubeUrl,
            statExperienceValue: row.stat_experience_value || INITIAL_DIRECTOR_CONTENT.statExperienceValue,
            statExperienceLabel: row.stat_experience_label || INITIAL_DIRECTOR_CONTENT.statExperienceLabel,
            statRatingValue: row.stat_rating_value || INITIAL_DIRECTOR_CONTENT.statRatingValue,
            statRatingLabel: row.stat_rating_label || INITIAL_DIRECTOR_CONTENT.statRatingLabel,
            statLocationsValue: row.stat_locations_value !== undefined ? row.stat_locations_value : INITIAL_DIRECTOR_CONTENT.statLocationsValue,
            statLocationsLabel: row.stat_locations_label || INITIAL_DIRECTOR_CONTENT.statLocationsLabel,
            statCertifiedValue: row.stat_certified_value || INITIAL_DIRECTOR_CONTENT.statCertifiedValue,
            statCertifiedLabel: row.stat_certified_label || INITIAL_DIRECTOR_CONTENT.statCertifiedLabel,
            updatedAt: row.updated_at,
          };
          setDirector(mappedDirector);
        }

        // Fetch Promotional Banners
        const { data: promoData, error: promoErr } = await supabase
          .from('homepage_promotional_banners')
          .select('*')
          .order('display_order', { ascending: true });

        if (promoErr) reportPersistenceError('homepage_promotional_banners.load', promoErr);
        if (!promoErr && promoData && isMounted) {
          const mappedPromos: PromotionalBanner[] = promoData.map((row: PromoRow) => ({
            id: row.id,
            imageUrl: row.image_url,
            title: row.title || '',
            order: row.display_order ?? 0,
            isActive: Boolean(row.is_active),
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          }));
          setPromotionalBanners(mappedPromos);
        }

        // Fetch Salon Spaces
        const { data: spaceData, error: spaceErr } = await supabase
          .from('homepage_salon_spaces')
          .select('*')
          .order('display_order', { ascending: true });

        if (spaceErr) reportPersistenceError('homepage_salon_spaces.load', spaceErr);
        if (!spaceErr && spaceData && isMounted) {
          const mappedSpaces: SalonSpace[] = spaceData.map((row: SpaceRow) => ({
            id: row.id,
            title: row.title,
            subtitle: row.subtitle || '',
            imageUrl: row.image_url,
            iconName: row.icon_name || 'Scissors',
            order: row.display_order ?? 0,
            isActive: Boolean(row.is_active),
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          }));
          setSalonSpaces(mappedSpaces);
        }
      } catch (err) {
        reportPersistenceError('homepage_content.load', err);
      } finally {
        if (isMounted) setIsLoading(false);
      }
    })();

    return () => {
      isMounted = false;
    };
  }, []);

  // Filter Active collections for public rendering
  const activePromotionalBanners = useMemo(() => {
    const filtered = promotionalBanners.filter((b) => b.isActive);
    if (filtered.length === 0) return INITIAL_PROMOTIONAL_BANNERS;
    return filtered.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [promotionalBanners]);

  const activeSalonSpaces = useMemo(() => {
    const filtered = salonSpaces.filter((s) => s.isActive);
    if (filtered.length === 0) return INITIAL_SALON_SPACES;
    return filtered.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  }, [salonSpaces]);

  // ============================================================================
  // AUTHORITATIVE SUPABASE CRUD OPERATIONS
  // ============================================================================

  // 1. Director Content
  const updateDirector = async (updates: Partial<DirectorContent>) => {
    setIsSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const payload: Record<string, unknown> = {
          singleton: true,
          updated_at: new Date().toISOString(),
        };
        if (updates.photoUrl !== undefined) payload.photo_url = updates.photoUrl;
        if (updates.tag !== undefined) payload.tag = updates.tag;
        if (updates.directorName !== undefined) payload.director_name = updates.directorName;
        if (updates.designation !== undefined) payload.designation = updates.designation;
        if (updates.experienceLabel !== undefined) payload.experience_label = updates.experienceLabel;
        if (updates.bio !== undefined) payload.bio = updates.bio;
        if (updates.whatsappUrl !== undefined) payload.whatsapp_url = updates.whatsappUrl;
        if (updates.instagramUrl !== undefined) payload.instagram_url = updates.instagramUrl;
        if (updates.facebookUrl !== undefined) payload.facebook_url = updates.facebookUrl;
        if (updates.youtubeUrl !== undefined) payload.youtube_url = updates.youtubeUrl;
        if (updates.statExperienceValue !== undefined) payload.stat_experience_value = updates.statExperienceValue;
        if (updates.statExperienceLabel !== undefined) payload.stat_experience_label = updates.statExperienceLabel;
        if (updates.statRatingValue !== undefined) payload.stat_rating_value = updates.statRatingValue;
        if (updates.statRatingLabel !== undefined) payload.stat_rating_label = updates.statRatingLabel;
        if (updates.statLocationsValue !== undefined) payload.stat_locations_value = updates.statLocationsValue;
        if (updates.statLocationsLabel !== undefined) payload.stat_locations_label = updates.statLocationsLabel;
        if (updates.statCertifiedValue !== undefined) payload.stat_certified_value = updates.statCertifiedValue;
        if (updates.statCertifiedLabel !== undefined) payload.stat_certified_label = updates.statCertifiedLabel;

        const { error } = await supabase
          .from('homepage_director_content')
          .upsert(payload, { onConflict: 'singleton' });

        if (error) {
          reportPersistenceError('homepage_director.upsert', error);
          throw new Error(error.message || 'Failed to persist director content to database.');
        }
      }

      // Update state and cache only after authoritative save succeeds
      setDirector((prev) => ({ ...prev, ...updates }));
    } finally {
      setIsSaving(false);
    }
  };

  // 2. Promotional Banners
  const addPromotionalBanner = async (
    bannerData: Omit<PromotionalBanner, 'id' | 'order' | 'createdAt'>
  ): Promise<PromotionalBanner> => {
    setIsSaving(true);
    try {
      const newId = createId();
      const maxOrder = promotionalBanners.reduce((acc, b) => Math.max(acc, b.order ?? 0), -1);
      const newBanner: PromotionalBanner = {
        ...bannerData,
        id: newId,
        order: maxOrder + 1,
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('homepage_promotional_banners').insert({
          id: newBanner.id,
          image_url: newBanner.imageUrl,
          title: newBanner.title,
          display_order: newBanner.order,
          is_active: newBanner.isActive,
        });

        if (error) {
          reportPersistenceError('homepage_promotional_banners.insert', error);
          throw new Error(error.message || 'Failed to save promotional banner to database.');
        }
      }

      setPromotionalBanners((prev) => [...prev, newBanner]);
      return newBanner;
    } finally {
      setIsSaving(false);
    }
  };

  const updatePromotionalBanner = async (id: string, updates: Partial<PromotionalBanner>) => {
    if (isSupabaseConfigured && !isUuid(id)) throw new Error('This banner is a preview, not a saved record. Reload Homepage Content and select a saved banner.');
    setIsSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const payload: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };
        if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.order !== undefined) payload.display_order = updates.order;
        if (updates.isActive !== undefined) payload.is_active = updates.isActive;

        const { error } = await supabase
          .from('homepage_promotional_banners')
          .update(payload)
          .eq('id', id);

        if (error) {
          reportPersistenceError('homepage_promotional_banners.update', error);
          throw new Error(error.message || 'Failed to update promotional banner in database.');
        }
      }

      setPromotionalBanners((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...updates } : b))
      );
    } finally {
      setIsSaving(false);
    }
  };

  const deletePromotionalBanner = async (id: string) => {
    if (isSupabaseConfigured && !isUuid(id)) throw new Error('Only saved banners can be deleted. Reload Homepage Content.');
    setIsSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('homepage_promotional_banners')
          .delete()
          .eq('id', id);

        if (error) {
          reportPersistenceError('homepage_promotional_banners.delete', error);
          throw new Error(error.message || 'Failed to delete promotional banner from database.');
        }
      }

      setPromotionalBanners((prev) => prev.filter((b) => b.id !== id));
    } finally {
      setIsSaving(false);
    }
  };

  const togglePromotionalBanner = async (id: string) => {
    const target = promotionalBanners.find((b) => b.id === id);
    if (!target) return;
    await updatePromotionalBanner(id, { isActive: !target.isActive });
  };

  const reorderPromotionalBanners = async (newList: PromotionalBanner[]) => {
    if (isSupabaseConfigured && newList.some((banner) => !isUuid(banner.id))) throw new Error('Reload Homepage Content before reordering saved banners.');
    setIsSaving(true);
    try {
      const updated = newList.map((banner, index) => ({
        ...banner,
        order: index,
      }));

      if (isSupabaseConfigured && supabase) {
        const results = await Promise.all(
          updated.map((b) =>
            supabase
              .from('homepage_promotional_banners')
              .update({ display_order: b.order, updated_at: new Date().toISOString() })
              .eq('id', b.id)
          )
        );
        const firstError = results.find((r) => r.error)?.error;
        if (firstError) {
          reportPersistenceError('homepage_promotional_banners.reorder', firstError);
          throw new Error(firstError.message || 'Failed to reorder promotional banners in database.');
        }
      }

      setPromotionalBanners(updated);
    } finally {
      setIsSaving(false);
    }
  };

  // 3. Salon Spaces
  const addSalonSpace = async (
    spaceData: Omit<SalonSpace, 'id' | 'order' | 'createdAt'>
  ): Promise<SalonSpace> => {
    setIsSaving(true);
    try {
      const newId = createId();
      const maxOrder = salonSpaces.reduce((acc, s) => Math.max(acc, s.order ?? 0), -1);
      const newSpace: SalonSpace = {
        ...spaceData,
        id: newId,
        order: maxOrder + 1,
        createdAt: new Date().toISOString(),
      };

      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.from('homepage_salon_spaces').insert({
          id: newSpace.id,
          title: newSpace.title,
          subtitle: newSpace.subtitle,
          image_url: newSpace.imageUrl,
          icon_name: newSpace.iconName,
          display_order: newSpace.order,
          is_active: newSpace.isActive,
        });

        if (error) {
          reportPersistenceError('homepage_salon_spaces.insert', error);
          throw new Error(error.message || 'Failed to save salon space to database.');
        }
      }

      setSalonSpaces((prev) => [...prev, newSpace]);
      return newSpace;
    } finally {
      setIsSaving(false);
    }
  };

  const updateSalonSpace = async (id: string, updates: Partial<SalonSpace>) => {
    if (isSupabaseConfigured && !isUuid(id)) throw new Error('This salon space is a preview. Reload Homepage Content and select a saved space.');
    setIsSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const payload: Record<string, unknown> = {
          updated_at: new Date().toISOString(),
        };
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.subtitle !== undefined) payload.subtitle = updates.subtitle;
        if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl;
        if (updates.iconName !== undefined) payload.icon_name = updates.iconName;
        if (updates.order !== undefined) payload.display_order = updates.order;
        if (updates.isActive !== undefined) payload.is_active = updates.isActive;

        const { error } = await supabase
          .from('homepage_salon_spaces')
          .update(payload)
          .eq('id', id);

        if (error) {
          reportPersistenceError('homepage_salon_spaces.update', error);
          throw new Error(error.message || 'Failed to update salon space in database.');
        }
      }

      setSalonSpaces((prev) =>
        prev.map((s) => (s.id === id ? { ...s, ...updates } : s))
      );
    } finally {
      setIsSaving(false);
    }
  };

  const deleteSalonSpace = async (id: string) => {
    if (isSupabaseConfigured && !isUuid(id)) throw new Error('Only saved salon spaces can be deleted. Reload Homepage Content.');
    setIsSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase
          .from('homepage_salon_spaces')
          .delete()
          .eq('id', id);

        if (error) {
          reportPersistenceError('homepage_salon_spaces.delete', error);
          throw new Error(error.message || 'Failed to delete salon space from database.');
        }
      }

      setSalonSpaces((prev) => prev.filter((s) => s.id !== id));
    } finally {
      setIsSaving(false);
    }
  };

  const toggleSalonSpace = async (id: string) => {
    const target = salonSpaces.find((s) => s.id === id);
    if (!target) return;
    await updateSalonSpace(id, { isActive: !target.isActive });
  };

  const reorderSalonSpaces = async (newList: SalonSpace[]) => {
    if (isSupabaseConfigured && newList.some((space) => !isUuid(space.id))) throw new Error('Reload Homepage Content before reordering saved salon spaces.');
    setIsSaving(true);
    try {
      const updated = newList.map((space, index) => ({
        ...space,
        order: index,
      }));

      if (isSupabaseConfigured && supabase) {
        const results = await Promise.all(
          updated.map((s) =>
            supabase
              .from('homepage_salon_spaces')
              .update({ display_order: s.order, updated_at: new Date().toISOString() })
              .eq('id', s.id)
          )
        );
        const firstError = results.find((r) => r.error)?.error;
        if (firstError) {
          reportPersistenceError('homepage_salon_spaces.reorder', firstError);
          throw new Error(firstError.message || 'Failed to reorder salon spaces in database.');
        }
      }

      setSalonSpaces(updated);
    } finally {
      setIsSaving(false);
    }
  };

  // ============================================================================
  // RESET ACTIONS WITH DATABASE PERSISTENCE
  // ============================================================================

  const resetDirectorToDefaults = async () => {
    await updateDirector(INITIAL_DIRECTOR_CONTENT);
  };

  const resetPromotionsToDefaults = async () => {
    setIsSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        // Delete all and re-seed
        await supabase.from('homepage_promotional_banners').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        for (const item of INITIAL_PROMOTIONAL_BANNERS) {
          await supabase.from('homepage_promotional_banners').insert({
            id: createId(),
            image_url: item.imageUrl,
            title: item.title,
            display_order: item.order,
            is_active: item.isActive,
          });
        }
      }
      setPromotionalBanners(INITIAL_PROMOTIONAL_BANNERS);
    } finally {
      setIsSaving(false);
    }
  };

  const resetSpacesToDefaults = async () => {
    setIsSaving(true);
    try {
      if (isSupabaseConfigured && supabase) {
        // Delete all and re-seed
        await supabase.from('homepage_salon_spaces').delete().neq('id', '00000000-0000-0000-0000-000000000000');
        for (const item of INITIAL_SALON_SPACES) {
          await supabase.from('homepage_salon_spaces').insert({
            id: createId(),
            title: item.title,
            subtitle: item.subtitle,
            image_url: item.imageUrl,
            icon_name: item.iconName,
            display_order: item.order,
            is_active: item.isActive,
          });
        }
      }
      setSalonSpaces(INITIAL_SALON_SPACES);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <HomepageContentContext.Provider
      value={{
        director,
        updateDirector,
        promotionalBanners,
        activePromotionalBanners,
        addPromotionalBanner,
        updatePromotionalBanner,
        deletePromotionalBanner,
        togglePromotionalBanner,
        reorderPromotionalBanners,
        salonSpaces,
        activeSalonSpaces,
        addSalonSpace,
        updateSalonSpace,
        deleteSalonSpace,
        toggleSalonSpace,
        reorderSalonSpaces,
        resetDirectorToDefaults,
        resetPromotionsToDefaults,
        resetSpacesToDefaults,
        activeShopsCount,
        isLoading,
        isSaving,
      }}
    >
      {children}
    </HomepageContentContext.Provider>
  );
};

export const useHomepageContent = () => {
  const context = useContext(HomepageContentContext);
  if (!context) {
    throw new Error('useHomepageContent must be used within a HomepageContentProvider');
  }
  return context;
};
