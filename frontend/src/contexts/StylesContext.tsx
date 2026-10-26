import React, { createContext, ReactNode, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { createId, isUuid, reportPersistenceError, getActiveShopIdSync } from '@/services/salonDataService';

export type StyleUploadFormat = 'single' | 'before_after' | 'video';

export interface StyleItem {
  id: string;
  title: string;
  category: string;
  price: number;
  serviceId?: string;
  imageMode?: StyleUploadFormat;
  beforeImage: string;
  afterImage: string;
  videoUrl?: string;
  description: string;
  is_published: boolean;
  created_at?: string;
  shop_id?: number;
  // Kept optional for backward compatibility
  likes?: number;
  stylist?: string;
  handle?: string;
  avatar?: string;
  hashtags?: string[];
  tag?: string;
}

interface StyleRow {
  id: string; title: string; category: string; price?: number | string; service_id?: string;
  image_mode?: StyleUploadFormat; before_image?: string; after_image?: string;
  video_url?: string; videoUrl?: string;
  description?: string; is_published?: boolean; created_at?: string; shop_id?: number;
}

interface StylesContextValue {
  styles: StyleItem[];
  loading: boolean;
  savedStyleIds: string[];
  publicShopId: number;
  addStyle: (style: Omit<StyleItem, 'id' | 'is_published'> & { is_published?: boolean }) => Promise<void>;
  updateStyle: (id: string, updates: Partial<StyleItem>) => Promise<void>;
  deleteStyle: (id: string) => Promise<void>;
  togglePublishStyle: (id: string) => Promise<void>;
  toggleSaveStyle: (styleId: string, customerPhone?: string) => Promise<boolean>;
  isStyleSaved: (styleId: string) => boolean;
  refetchSavedStyles: (customerPhone?: string) => Promise<void>;
}

/**
 * Resolves the authoritative public salon catalog shop ID via database RPC.
 * Public data must fail closed when the authoritative Main Branch cannot be
 * resolved. A dashboard's selected shop is intentionally not a fallback.
 */
export async function resolvePublicCatalogShopId(): Promise<number> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('The public salon shop is unavailable because Supabase is not configured.');
  }
  const { data, error } = await supabase.rpc('resolve_public_catalog_shop_id');
  const sid = Number(data);
  if (error || !Number.isInteger(sid) || sid <= 0) {
    throw new Error('The public salon shop is not configured unambiguously.');
  }
  return sid;
}

export const initialStyles: StyleItem[] = [
  // Format 2: Before & After Transformation
  {
    id: '11111111-2222-4333-8444-555555555501',
    title: 'Caramel Balayage Transformation',
    category: 'Hair Transformation',
    price: 3499,
    serviceId: '2',
    imageMode: 'before_after',
    beforeImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754370/saloniq/public/general/gen_1580618672591-e.jpg',
    afterImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754373/saloniq/public/general/gen_1560869713-7d0a.jpg',
    description: 'Seamless hand-painted warm caramel highlights with dimensional root shadow.',
    is_published: true
  },
  // Format 3: Video Showcase (Thumbnail + YouTube Video)
  {
    id: '11111111-2222-4333-8444-555555555502',
    title: 'Textured Mid Fade & Crop',
    category: 'Men\'s Grooming',
    price: 599,
    serviceId: '1',
    imageMode: 'video',
    beforeImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754376/saloniq/public/general/gen_1622286342621-4.jpg',
    afterImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754376/saloniq/public/general/gen_1622286342621-4.jpg',
    videoUrl: 'https://www.youtube.com/shorts/6SjDSZjsgF8',
    description: 'Crisp blurry mid fade haircut transformation with messy matte texture.',
    is_published: true
  },
  // Format 2: Before & After Transformation
  {
    id: '11111111-2222-4333-8444-555555555503',
    title: 'Keratin Glass Hair Treatment',
    category: 'Texture & Smoothing',
    price: 4999,
    serviceId: '5',
    imageMode: 'before_after',
    beforeImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754434/saloniq/public/general/gen_1522337360788-8.jpg',
    afterImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754436/saloniq/public/general/gen_1527799820374-d.jpg',
    description: 'Intense anti-frizz smoothing ritual delivering mirror-shine hydration for 4 months.',
    is_published: true
  },
  // Format 1: Single Style Photo
  {
    id: '11111111-2222-4333-8444-555555555504',
    title: 'Honey Blonde Luminous Waves',
    category: 'Styling & Waves',
    price: 1499,
    serviceId: '4',
    imageMode: 'single',
    beforeImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754403/saloniq/public/general/gen_1519699047748-d.jpg',
    afterImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754403/saloniq/public/general/gen_1519699047748-d.jpg',
    description: 'Bouncy, sun-drenched dimensional curls finished with high-gloss Moroccan argan serum.',
    is_published: true
  },
  // Format 2: Before & After Transformation
  {
    id: '11111111-2222-4333-8444-555555555505',
    title: 'HydraFacial Dewy Skin Radiance',
    category: 'Skin Rituals',
    price: 2999,
    serviceId: '3',
    imageMode: 'before_after',
    beforeImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754439/saloniq/public/general/gen_1544005313-94dd.jpg',
    afterImage: 'https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=900&auto=format&fit=crop&q=85',
    description: 'Vortex deep pore extraction, lactic exfoliation, and multi-peptide antioxidant infusion.',
    is_published: true
  },
  // Format 1: Single Style Photo
  {
    id: '11111111-2222-4333-8444-555555555506',
    title: 'French Bob & Curtain Fringe',
    category: 'Precision Cuts',
    price: 1299,
    serviceId: '1',
    imageMode: 'single',
    beforeImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754405/saloniq/public/general/gen_1595476108010-b.jpg',
    afterImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754405/saloniq/public/general/gen_1595476108010-b.jpg',
    description: 'Effortless Parisian blunt bob sculpted right at the jawline with wispy cheekbone curtain bangs.',
    is_published: true
  },
  // Format 3: Video Showcase (Thumbnail + YouTube Video)
  {
    id: '11111111-2222-4333-8444-555555555507',
    title: 'Sculpted Beard & Pompadour',
    category: 'Beard & Hair',
    price: 799,
    serviceId: '6',
    imageMode: 'video',
    beforeImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754444/saloniq/public/general/gen_1519085360753-a.jpg',
    afterImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754444/saloniq/public/general/gen_1519085360753-a.jpg',
    videoUrl: 'https://www.youtube.com/shorts/E1I7OdAUFls',
    description: 'Hot towel straight razor beard shaping matched with voluminous matte pompadour.',
    is_published: true
  }
];


const StylesContext = createContext<StylesContextValue | undefined>(undefined);

export function StylesProvider({ children }: { children: ReactNode }) {
  const [styles, setStyles] = useState<StyleItem[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_styles_showcase_v3');
      if (saved) {
        const parsed: StyleItem[] = JSON.parse(saved);
        return parsed.map((item) => {
          const defaultMatch = initialStyles.find(init => init.id === item.id);
          const detectedMode: StyleUploadFormat = item.imageMode || (item.videoUrl ? 'video' : (item.beforeImage && item.afterImage && item.beforeImage !== item.afterImage ? 'before_after' : 'single'));
          return {
            ...item,
            imageMode: defaultMatch?.imageMode || detectedMode,
            videoUrl: item.videoUrl || defaultMatch?.videoUrl
          };
        });
      }
      // Migrate from v2 if exists
      const v2 = localStorage.getItem('saloniq_styles_showcase_v2');
      if (v2) {
        const parsed = JSON.parse(v2);
        return (parsed as StyleItem[]).map((item, idx) => ({
          ...item,
          is_published: item.is_published !== undefined ? item.is_published : true,
          id: initialStyles[idx]?.id || item.id || createId(),
          imageMode: initialStyles[idx]?.imageMode || 'before_after',
          videoUrl: item.videoUrl || initialStyles[idx]?.videoUrl
        }));
      }
      return initialStyles;
    } catch {
      return initialStyles;
    }
  });

  const [loading, setLoading] = useState(false);
  const [publicShopId, setPublicShopId] = useState<number>(1);
  const [savedStyleIds, setSavedStyleIds] = useState<string[]>(() => {
    try {
      const phone = localStorage.getItem('enrich_customer_phone');
      if (phone) {
        const saved = localStorage.getItem(`saloniq_saved_styles_${phone}`);
        if (saved) return JSON.parse(saved);
      }
      const generic = localStorage.getItem('saloniq_saved_styles');
      return generic ? JSON.parse(generic) : [];
    } catch {
      return [];
    }
  });

  // Resolve authoritative public catalog shop
  useEffect(() => {
    void resolvePublicCatalogShopId().then(id => {
      setPublicShopId(id);
    });
  }, []);

  // Save to localStorage whenever styles update
  useEffect(() => {
    localStorage.setItem('saloniq_styles_showcase_v3', JSON.stringify(styles));
  }, [styles]);

  // Fetch styles from Supabase
  const fetchStylesFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('styles_showcase')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) {
        reportPersistenceError('fetchStyles', error);
        return;
      }

      if (data && data.length > 0) {
        const mappedStyles: StyleItem[] = data.map((row: StyleRow) => {
          const rawMode = row.image_mode as StyleUploadFormat | undefined;
          const detectedMode: StyleUploadFormat = rawMode || (row.video_url || row.videoUrl ? 'video' : (row.before_image && row.after_image && row.before_image !== row.after_image ? 'before_after' : 'single'));

          return {
            id: row.id,
            title: row.title,
            category: row.category,
            price: Number(row.price || 0),
            serviceId: row.service_id || '1',
            imageMode: detectedMode,
            beforeImage: row.before_image || '',
            afterImage: row.after_image || row.before_image || '',
            videoUrl: row.video_url || row.videoUrl || undefined,
            description: row.description || '',
            is_published: row.is_published !== false,
            created_at: row.created_at,
            shop_id: row.shop_id !== undefined ? Number(row.shop_id) : 1
          };
        });

        setStyles(mappedStyles);
        localStorage.setItem('saloniq_styles_showcase_v3', JSON.stringify(mappedStyles));
      }
    } catch (err) {
      reportPersistenceError('fetchStylesException', err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch Saved Styles for authenticated customer
  const refetchSavedStyles = useCallback(async (phoneParam?: string) => {
    const phone = phoneParam || localStorage.getItem('enrich_customer_phone');
    if (!phone) {
      // Unauthenticated: load generic local bookmarks
      try {
        const generic = localStorage.getItem('saloniq_saved_styles');
        setSavedStyleIds(generic ? JSON.parse(generic) : []);
      } catch {
        setSavedStyleIds([]);
      }
      return;
    }

    // Try Supabase RPC first
    if (isSupabaseConfigured && supabase) {
      try {
        const { data, error } = await supabase.rpc('get_customer_saved_styles', {
          p_customer_phone: phone
        });

        if (!error && Array.isArray(data)) {
          const ids = data.map((item: { style_id: string | number }) => String(item.style_id));
          setSavedStyleIds(ids);
          localStorage.setItem(`saloniq_saved_styles_${phone}`, JSON.stringify(ids));
          return;
        } else if (error) {
          console.warn('[StylesContext] get_customer_saved_styles error:', error.message);
        }
      } catch (err) {
        console.warn('[StylesContext] Exception fetching saved styles:', err);
      }
    }

    // Fallback to customer-specific localStorage
    try {
      const saved = localStorage.getItem(`saloniq_saved_styles_${phone}`);
      if (saved) {
        setSavedStyleIds(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // Initial load & Supabase subscription
  useEffect(() => {
    fetchStylesFromSupabase();
    refetchSavedStyles();

    // Listen to customer auth changes
    const handleAuthEvent = (e: Event) => {
      const phone = e instanceof CustomEvent ? e.detail?.phone : undefined;
      refetchSavedStyles(phone);
    };
    window.addEventListener('saloniq_customer_auth', handleAuthEvent);

    // Supabase Realtime Channel
    let channel: RealtimeChannel | null = null;
    if (isSupabaseConfigured && supabase) {
      channel = supabase
        .channel('public_styles_showcase_changes')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'styles_showcase' }, () => {
          fetchStylesFromSupabase();
        })
        .subscribe();
    }

    return () => {
      window.removeEventListener('saloniq_customer_auth', handleAuthEvent);
      if (channel && supabase) {
        supabase.removeChannel(channel);
      }
    };
  }, [fetchStylesFromSupabase, refetchSavedStyles]);

  // Add Style
  const addStyle = async (styleData: Omit<StyleItem, 'id' | 'is_published'> & { is_published?: boolean }) => {
    const newId = createId();
    const resolvedFormat: StyleUploadFormat = styleData.imageMode || (styleData.videoUrl ? 'video' : 'single');
    const thumbOrBefore = styleData.beforeImage || styleData.afterImage || '';
    const thumbOrAfter = styleData.afterImage || styleData.beforeImage || '';

    const newStyle: StyleItem = {
      ...styleData,
      id: newId,
      imageMode: resolvedFormat,
      beforeImage: thumbOrBefore,
      afterImage: thumbOrAfter,
      videoUrl: resolvedFormat === 'video' ? styleData.videoUrl : undefined,
      is_published: styleData.is_published !== undefined ? styleData.is_published : true
    };

    // Optimistic state update
    setStyles(prev => [newStyle, ...prev]);

    // Supabase persist
    if (isSupabaseConfigured && supabase) {
      const currentShop = getActiveShopIdSync();
      const insertPayload: Record<string, unknown> = {
        id: newId,
        shop_id: newStyle.shop_id || currentShop || 1,
        title: newStyle.title,
        category: newStyle.category,
        description: newStyle.description,
        price: newStyle.price,
        service_id: newStyle.serviceId || '1',
        image_mode: resolvedFormat,
        before_image: thumbOrBefore,
        after_image: thumbOrAfter,
        is_published: newStyle.is_published
      };

      if (resolvedFormat === 'video' && newStyle.videoUrl) {
        insertPayload.video_url = newStyle.videoUrl;
      }

      try {
        let { error } = await supabase.from('styles_showcase').insert(insertPayload);

        // If image_mode check constraint fails on unmigrated database
        if (error && (error.code === '23514' || error.message?.includes('image_mode'))) {
          reportPersistenceError('addStyle.image_mode_check', error);
          insertPayload.image_mode = 'single';
          const retryMode = await supabase.from('styles_showcase').insert(insertPayload);
          error = retryMode.error;
        }

        if (error) {
          const isMissingVideoCol = error.code === '42703' || (error.message && error.message.toLowerCase().includes('video_url'));
          if (isMissingVideoCol) {
            reportPersistenceError('addStyle.missing_video_url', error);
            // Retry inserting the base style record so core style data is not lost
            delete insertPayload.video_url;
            const retryRes = await supabase.from('styles_showcase').insert(insertPayload);
            if (retryRes.error) {
              reportPersistenceError('addStyle.retry_failed', retryRes.error);
              throw new Error(retryRes.error.message || 'Failed to save style to database');
            }
            throw new Error('Database column "video_url" is missing in Supabase. The style was saved, but video URL persistence requires migration 20261028_styles_video_showcase_format.sql.');
          } else {
            reportPersistenceError('addStyle', error);
            throw new Error(error.message || 'Failed to save style to database');
          }
        }
      } catch (err) {
        reportPersistenceError('addStyleException', err);
        throw err;
      }
    }
  };

  // Update Style
  const updateStyle = async (id: string, updates: Partial<StyleItem>) => {
    // If format is not video, clear videoUrl
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.imageMode && sanitizedUpdates.imageMode !== 'video') {
      sanitizedUpdates.videoUrl = undefined;
    }
    if (sanitizedUpdates.imageMode === 'single' || sanitizedUpdates.imageMode === 'video') {
      if (sanitizedUpdates.afterImage && !sanitizedUpdates.beforeImage) {
        sanitizedUpdates.beforeImage = sanitizedUpdates.afterImage;
      }
      if (sanitizedUpdates.beforeImage && !sanitizedUpdates.afterImage) {
        sanitizedUpdates.afterImage = sanitizedUpdates.beforeImage;
      }
    }

    setStyles(prev => prev.map(s => s.id === id ? { ...s, ...sanitizedUpdates } : s));

    if (isSupabaseConfigured && supabase && isUuid(id)) {
      try {
        const dbUpdates: Record<string, unknown> = {
          updated_at: new Date().toISOString()
        };
        if (sanitizedUpdates.title !== undefined) dbUpdates.title = sanitizedUpdates.title;
        if (sanitizedUpdates.category !== undefined) dbUpdates.category = sanitizedUpdates.category;
        if (sanitizedUpdates.description !== undefined) dbUpdates.description = sanitizedUpdates.description;
        if (sanitizedUpdates.price !== undefined) dbUpdates.price = sanitizedUpdates.price;
        if (sanitizedUpdates.serviceId !== undefined) dbUpdates.service_id = sanitizedUpdates.serviceId;
        if (sanitizedUpdates.imageMode !== undefined) dbUpdates.image_mode = sanitizedUpdates.imageMode;
        if (sanitizedUpdates.beforeImage !== undefined) dbUpdates.before_image = sanitizedUpdates.beforeImage;
        if (sanitizedUpdates.afterImage !== undefined) dbUpdates.after_image = sanitizedUpdates.afterImage;
        if (sanitizedUpdates.is_published !== undefined) dbUpdates.is_published = sanitizedUpdates.is_published;
        if (sanitizedUpdates.videoUrl !== undefined) {
          dbUpdates.video_url = sanitizedUpdates.imageMode === 'video' && sanitizedUpdates.videoUrl ? sanitizedUpdates.videoUrl : null;
        } else if (sanitizedUpdates.imageMode && sanitizedUpdates.imageMode !== 'video') {
          dbUpdates.video_url = null;
        }

        let { error } = await supabase
          .from('styles_showcase')
          .update(dbUpdates)
          .eq('id', id);

        if (error && (error.code === '23514' || error.message?.includes('image_mode'))) {
          reportPersistenceError('updateStyle.image_mode_check', error);
          dbUpdates.image_mode = 'single';
          const retryMode = await supabase.from('styles_showcase').update(dbUpdates).eq('id', id);
          error = retryMode.error;
        }

        if (error) {
          const isMissingVideoCol = error.code === '42703' || (error.message && error.message.toLowerCase().includes('video_url'));
          if (isMissingVideoCol) {
            reportPersistenceError('updateStyle.missing_video_url', error);
            delete dbUpdates.video_url;
            const retryRes = await supabase.from('styles_showcase').update(dbUpdates).eq('id', id);
            if (retryRes.error) {
              reportPersistenceError('updateStyle.retry_failed', retryRes.error);
              throw new Error(retryRes.error.message || 'Failed to update style in database');
            }
            throw new Error('Database column "video_url" is missing in Supabase. The style was updated, but video URL persistence requires migration 20261028_styles_video_showcase_format.sql.');
          } else {
            reportPersistenceError('updateStyle', error);
            throw new Error(error.message || 'Failed to update style in database');
          }
        }
      } catch (err) {
        reportPersistenceError('updateStyleException', err);
        throw err;
      }
    }
  };

  // Delete Style
  const deleteStyle = async (id: string) => {
    setStyles(prev => prev.filter(s => s.id !== id));

    if (isSupabaseConfigured && supabase && isUuid(id)) {
      try {
        const { error } = await supabase
          .from('styles_showcase')
          .delete()
          .eq('id', id);

        if (error) {
          reportPersistenceError('deleteStyle', error);
        }
      } catch (err) {
        reportPersistenceError('deleteStyleException', err);
      }
    }
  };

  // Toggle Publish / Draft
  const togglePublishStyle = async (id: string) => {
    let nextStatus = false;
    setStyles(prev => prev.map(s => {
      if (s.id === id) {
        nextStatus = !s.is_published;
        return { ...s, is_published: nextStatus };
      }
      return s;
    }));

    if (isSupabaseConfigured && supabase && isUuid(id)) {
      try {
        const { error } = await supabase
          .from('styles_showcase')
          .update({
            is_published: nextStatus,
            updated_at: new Date().toISOString()
          })
          .eq('id', id);

        if (error) {
          reportPersistenceError('togglePublishStyle', error);
        }
      } catch (err) {
        reportPersistenceError('togglePublishStyleException', err);
      }
    }
  };

  // Toggle Save Post (Bookmark)
  const toggleSaveStyle = async (styleId: string, phoneParam?: string): Promise<boolean> => {
    const phone = phoneParam || localStorage.getItem('enrich_customer_phone');
    if (!phone) {
      return false; // Not authenticated
    }

    const isAlreadySaved = savedStyleIds.includes(styleId);
    const newSaved = !isAlreadySaved;

    // Optimistic state update
    const updated = newSaved
      ? [...savedStyleIds, styleId]
      : savedStyleIds.filter(id => id !== styleId);

    setSavedStyleIds(updated);
    localStorage.setItem(`saloniq_saved_styles_${phone}`, JSON.stringify(updated));
    localStorage.setItem('saloniq_saved_styles', JSON.stringify(updated));

    // Supabase RPC
    if (isSupabaseConfigured && supabase && isUuid(styleId)) {
      try {
        const { data, error } = await supabase.rpc('toggle_customer_saved_style', {
          p_customer_phone: phone,
          p_style_id: styleId,
          p_shop_id: publicShopId
        });

        if (!error && typeof data === 'boolean') {
          return data;
        } else if (error) {
          console.warn('[StylesContext] toggle_customer_saved_style RPC error:', error.message);
        }
      } catch (err) {
        console.warn('[StylesContext] toggle_customer_saved_style exception:', err);
      }
    }

    return newSaved;
  };

  const isStyleSaved = (styleId: string): boolean => {
    return savedStyleIds.includes(styleId);
  };

  return (
    <StylesContext.Provider value={{
      styles,
      loading,
      savedStyleIds,
      publicShopId,
      addStyle,
      updateStyle,
      deleteStyle,
      togglePublishStyle,
      toggleSaveStyle,
      isStyleSaved,
      refetchSavedStyles
    }}>
      {children}
    </StylesContext.Provider>
  );
}

export function useStyles() {
  const context = useContext(StylesContext);
  if (!context) {
    throw new Error('useStyles must be used within a StylesProvider');
  }
  return context;
}

export default StylesContext;
