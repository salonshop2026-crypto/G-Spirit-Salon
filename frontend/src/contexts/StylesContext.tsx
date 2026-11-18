import React, { createContext, ReactNode, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { RealtimeChannel } from '@supabase/supabase-js';
import { useLocation } from 'react-router-dom';
import { createId, isUuid, reportPersistenceError, getActiveShopIdSync } from '@/services/salonDataService';
import { requireSalonCloudinaryUrl } from '@/services/cloudinaryUrl';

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

const StylesContext = createContext<StylesContextValue | undefined>(undefined);

export function StylesProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const shouldLoadCatalog = pathname.startsWith('/styles')
    || pathname.startsWith('/account')
    || pathname.startsWith('/admin/styles')
    || pathname.startsWith('/manager/styles');
  const [styles, setStyles] = useState<StyleItem[]>([]);

  const [loading, setLoading] = useState(true);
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
    if (!shouldLoadCatalog) return;
    void resolvePublicCatalogShopId().then(id => {
      setPublicShopId(id);
    });
  }, [shouldLoadCatalog]);

  // Fetch styles from Supabase
  const fetchStylesFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      return;
    }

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

      if (data) {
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
    if (shouldLoadCatalog) fetchStylesFromSupabase();
    refetchSavedStyles();

    // Listen to customer auth changes
    const handleAuthEvent = (e: Event) => {
      const phone = e instanceof CustomEvent ? e.detail?.phone : undefined;
      refetchSavedStyles(phone);
    };
    window.addEventListener('saloniq_customer_auth', handleAuthEvent);

    // Supabase Realtime Channel
    let channel: RealtimeChannel | null = null;
    if (shouldLoadCatalog && isSupabaseConfigured && supabase) {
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
  }, [fetchStylesFromSupabase, refetchSavedStyles, shouldLoadCatalog]);

  // Add Style
  const addStyle = async (styleData: Omit<StyleItem, 'id' | 'is_published'> & { is_published?: boolean }) => {
    const newId = createId();
    const resolvedFormat: StyleUploadFormat = styleData.imageMode || (styleData.videoUrl ? 'video' : 'single');
    const thumbOrBefore = styleData.beforeImage || styleData.afterImage || '';
    const thumbOrAfter = styleData.afterImage || styleData.beforeImage || '';
    requireSalonCloudinaryUrl(thumbOrBefore, 'Before image');
    requireSalonCloudinaryUrl(thumbOrAfter, 'After image');

    const newStyle: StyleItem = {
      ...styleData,
      id: newId,
      imageMode: resolvedFormat,
      beforeImage: thumbOrBefore,
      afterImage: thumbOrAfter,
      videoUrl: resolvedFormat === 'video' ? styleData.videoUrl : undefined,
      is_published: styleData.is_published !== undefined ? styleData.is_published : true
    };

    // Supabase is the shared source of truth. Do not show a style as published
    // until the database accepts it; otherwise it only exists in this browser's
    // localStorage and disappears on every other device.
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
        const { error } = await supabase.from('styles_showcase').insert(insertPayload);

        if (error) {
          const isMissingVideoCol = error.code === '42703' || (error.message && error.message.toLowerCase().includes('video_url'));
          const isUnsupportedVideoMode = error.code === '23514' || error.message?.includes('image_mode');
          if (isMissingVideoCol || isUnsupportedVideoMode) {
            reportPersistenceError('addStyle.missing_video_url', error);
            throw new Error('Video showcases are not enabled in the shared database yet. Apply migration 20261028_styles_video_showcase_format.sql, then publish this style again. Nothing was published only to this browser.');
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

    setStyles(prev => [newStyle, ...prev]);
  };

  // Update Style
  const updateStyle = async (id: string, updates: Partial<StyleItem>) => {
    // If format is not video, clear videoUrl
    const sanitizedUpdates = { ...updates };
    if (sanitizedUpdates.beforeImage !== undefined) requireSalonCloudinaryUrl(sanitizedUpdates.beforeImage, 'Before image');
    if (sanitizedUpdates.afterImage !== undefined) requireSalonCloudinaryUrl(sanitizedUpdates.afterImage, 'After image');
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

        const { error } = await supabase
          .from('styles_showcase')
          .update(dbUpdates)
          .eq('id', id);

        if (error) {
          const isMissingVideoCol = error.code === '42703' || (error.message && error.message.toLowerCase().includes('video_url'));
          const isUnsupportedVideoMode = error.code === '23514' || error.message?.includes('image_mode');
          if (isMissingVideoCol || isUnsupportedVideoMode) {
            reportPersistenceError('updateStyle.missing_video_url', error);
            throw new Error('Video showcases are not enabled in the shared database yet. Apply migration 20261028_styles_video_showcase_format.sql, then save this style again. The existing shared style was not changed.');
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

    setStyles(prev => prev.map(s => s.id === id ? { ...s, ...sanitizedUpdates } : s));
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
