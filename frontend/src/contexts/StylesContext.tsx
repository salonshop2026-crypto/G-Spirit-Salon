import React, { createContext, ReactNode, useContext, useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, isUuid, reportPersistenceError } from '@/services/salonDataService';

export interface StyleItem {
  id: string;
  title: string;
  category: string;
  price: number;
  serviceId?: string;
  imageMode?: 'single' | 'before_after';
  beforeImage: string;
  afterImage: string;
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

interface StylesContextValue {
  styles: StyleItem[];
  loading: boolean;
  savedStyleIds: string[];
  addStyle: (style: Omit<StyleItem, 'id' | 'is_published'> & { is_published?: boolean }) => Promise<void>;
  updateStyle: (id: string, updates: Partial<StyleItem>) => Promise<void>;
  deleteStyle: (id: string) => Promise<void>;
  togglePublishStyle: (id: string) => Promise<void>;
  toggleSaveStyle: (styleId: string, customerPhone?: string) => Promise<boolean>;
  isStyleSaved: (styleId: string) => boolean;
  refetchSavedStyles: (customerPhone?: string) => Promise<void>;
}

export const initialStyles: StyleItem[] = [
  {
    id: '11111111-2222-4333-8444-555555555501',
    title: 'Caramel Balayage Transformation',
    category: 'Hair Transformation',
    price: 3499,
    serviceId: '2',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=900&auto=format&fit=crop&q=85',
    description: 'Seamless hand-painted warm caramel highlights with dimensional root shadow.',
    is_published: true
  },
  {
    id: '11111111-2222-4333-8444-555555555502',
    title: 'Textured Mid Fade & Crop',
    category: 'Men\'s Grooming',
    price: 599,
    serviceId: '1',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=900&auto=format&fit=crop&q=85',
    description: 'Crisp blurry mid fade with messy matte texture on crown and razor-sharp edge up.',
    is_published: true
  },
  {
    id: '11111111-2222-4333-8444-555555555503',
    title: 'Keratin Glass Hair Treatment',
    category: 'Texture & Smoothing',
    price: 4999,
    serviceId: '5',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=900&auto=format&fit=crop&q=85',
    description: 'Intense anti-frizz smoothing ritual delivering mirror-shine hydration for 4 months.',
    is_published: true
  },
  {
    id: '11111111-2222-4333-8444-555555555504',
    title: 'Honey Blonde Luminous Waves',
    category: 'Styling & Waves',
    price: 1499,
    serviceId: '4',
    imageMode: 'single',
    beforeImage: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=900&auto=format&fit=crop&q=85',
    description: 'Bouncy, sun-drenched dimensional curls finished with high-gloss Moroccan argan serum.',
    is_published: true
  },
  {
    id: '11111111-2222-4333-8444-555555555505',
    title: 'HydraFacial Dewy Skin Radiance',
    category: 'Skin Rituals',
    price: 2999,
    serviceId: '3',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=900&auto=format&fit=crop&q=85',
    description: 'Vortex deep pore extraction, lactic exfoliation, and multi-peptide antioxidant infusion.',
    is_published: true
  },
  {
    id: '11111111-2222-4333-8444-555555555506',
    title: 'French Bob & Curtain Fringe',
    category: 'Precision Cuts',
    price: 1299,
    serviceId: '1',
    imageMode: 'single',
    beforeImage: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&auto=format&fit=crop&q=85',
    description: 'Effortless Parisian blunt bob sculpted right at the jawline with wispy cheekbone curtain bangs.',
    is_published: true
  },
  {
    id: '11111111-2222-4333-8444-555555555507',
    title: 'Sculpted Beard & Pompadour',
    category: 'Beard & Hair',
    price: 799,
    serviceId: '6',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=900&auto=format&fit=crop&q=85',
    description: 'Hot towel straight razor beard shaping matched with voluminous matte pompadour.',
    is_published: true
  }
];

const StylesContext = createContext<StylesContextValue | undefined>(undefined);

export function StylesProvider({ children }: { children: ReactNode }) {
  const [styles, setStyles] = useState<StyleItem[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_styles_showcase_v3');
      if (saved) return JSON.parse(saved);
      // Migrate from v2 if exists
      const v2 = localStorage.getItem('saloniq_styles_showcase_v2');
      if (v2) {
        const parsed = JSON.parse(v2);
        return parsed.map((item: any, idx: number) => ({
          ...item,
          is_published: item.is_published !== undefined ? item.is_published : true,
          id: initialStyles[idx]?.id || item.id || createId()
        }));
      }
      return initialStyles;
    } catch {
      return initialStyles;
    }
  });

  const [loading, setLoading] = useState(false);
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
        const mappedStyles: StyleItem[] = data.map((row: any) => ({
          id: row.id,
          title: row.title,
          category: row.category,
          price: Number(row.price || 0),
          serviceId: row.service_id || '1',
          imageMode: (row.image_mode as 'single' | 'before_after') || 'before_after',
          beforeImage: row.before_image || '',
          afterImage: row.after_image || row.before_image || '',
          description: row.description || '',
          is_published: row.is_published !== false,
          created_at: row.created_at,
          shop_id: row.shop_id
        }));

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
          const ids = data.map((item: any) => String(item.style_id));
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
    const handleAuthEvent = (e: any) => {
      const phone = e.detail?.phone;
      refetchSavedStyles(phone);
    };
    window.addEventListener('saloniq_customer_auth', handleAuthEvent);

    // Supabase Realtime Channel
    let channel: any = null;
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
    const newStyle: StyleItem = {
      ...styleData,
      id: newId,
      is_published: styleData.is_published !== undefined ? styleData.is_published : true
    };

    // Optimistic state update
    setStyles(prev => [newStyle, ...prev]);

    // Supabase persist
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.from('styles_showcase').insert({
          id: newId,
          shop_id: 1,
          title: newStyle.title,
          category: newStyle.category,
          description: newStyle.description,
          price: newStyle.price,
          service_id: newStyle.serviceId || '1',
          image_mode: newStyle.imageMode || 'before_after',
          before_image: newStyle.beforeImage,
          after_image: newStyle.afterImage,
          is_published: newStyle.is_published
        });

        if (error) {
          reportPersistenceError('addStyle', error);
        }
      } catch (err) {
        reportPersistenceError('addStyleException', err);
      }
    }
  };

  // Update Style
  const updateStyle = async (id: string, updates: Partial<StyleItem>) => {
    setStyles(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));

    if (isSupabaseConfigured && supabase && isUuid(id)) {
      try {
        const dbUpdates: any = {
          updated_at: new Date().toISOString()
        };
        if (updates.title !== undefined) dbUpdates.title = updates.title;
        if (updates.category !== undefined) dbUpdates.category = updates.category;
        if (updates.description !== undefined) dbUpdates.description = updates.description;
        if (updates.price !== undefined) dbUpdates.price = updates.price;
        if (updates.serviceId !== undefined) dbUpdates.service_id = updates.serviceId;
        if (updates.imageMode !== undefined) dbUpdates.image_mode = updates.imageMode;
        if (updates.beforeImage !== undefined) dbUpdates.before_image = updates.beforeImage;
        if (updates.afterImage !== undefined) dbUpdates.after_image = updates.afterImage;
        if (updates.is_published !== undefined) dbUpdates.is_published = updates.is_published;

        const { error } = await supabase
          .from('styles_showcase')
          .update(dbUpdates)
          .eq('id', id);

        if (error) {
          reportPersistenceError('updateStyle', error);
        }
      } catch (err) {
        reportPersistenceError('updateStyleException', err);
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
          p_shop_id: 1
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
