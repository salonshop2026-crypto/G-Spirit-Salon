import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, reportPersistenceError } from '@/services/salonDataService';

export type NotificationCategory = 'general' | 'offer' | 'appointment' | 'announcement';
export type NotificationAudience = 'all' | 'women' | 'men' | 'vip';
export type NotificationStatus = 'draft' | 'scheduled' | 'published' | 'cancelled';

export interface PublicNotificationItem {
  id: string;
  title: string;
  message: string;
  imageUrl?: string;
  ctaText?: string;
  ctaUrl?: string;
  category: NotificationCategory;
  audience: NotificationAudience;
  status: NotificationStatus;
  scheduledAt?: string;
  expiresAt?: string;
  createdAt: string;
  sentCount: number;
  readCount: number;
  clickCount: number;
}

interface PublicNotificationsContextType {
  notifications: PublicNotificationItem[];
  publicNotifications: PublicNotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  createNotification: (
    data: Omit<PublicNotificationItem, 'id' | 'createdAt' | 'sentCount' | 'readCount' | 'clickCount'>
  ) => Promise<PublicNotificationItem>;
  updateNotification: (id: string, updates: Partial<PublicNotificationItem>) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  publishNow: (id: string) => Promise<void>;
  cancelScheduled: (id: string) => Promise<void>;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  trackClick: (id: string) => void;
  isRead: (id: string) => boolean;
}

export const INITIAL_PUBLIC_NOTIFICATIONS: PublicNotificationItem[] = [
  {
    id: 'pnotif-1',
    title: 'Flat 30% Off on Hair Rituals',
    message: 'Book any Kérastase or Balayage treatment this week and get an instant 30% savings discount.',
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=600&q=80',
    ctaText: 'View Hair Services',
    ctaUrl: '/services',
    category: 'offer',
    audience: 'all',
    status: 'published',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    sentCount: 1420,
    readCount: 680,
    clickCount: 210,
  },
  {
    id: 'pnotif-2',
    title: '100% Product Cashback Active',
    message: 'Purchase any haircare product and get equivalent cashback balance credited to your salon services.',
    imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=600&q=80',
    ctaText: 'Shop Retail Products',
    ctaUrl: '/products',
    category: 'offer',
    audience: 'all',
    status: 'published',
    createdAt: new Date(Date.now() - 3600000 * 8).toISOString(),
    sentCount: 1950,
    readCount: 840,
    clickCount: 315,
  },
  {
    id: 'pnotif-3',
    title: 'Complimentary Master Consultation',
    message: 'Walk in at Vikhroli or Bandra branch for a personalized master stylist and scalp assessment.',
    ctaText: 'Book Consultation',
    ctaUrl: '/services',
    category: 'announcement',
    audience: 'all',
    status: 'published',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    sentCount: 950,
    readCount: 520,
    clickCount: 140,
  },
  {
    id: 'pnotif-4',
    title: 'Festive Luxury Glow Packages',
    message: 'Special holiday pamper packages now open for advance booking. Exclusive slots available.',
    ctaText: 'Explore Packages',
    ctaUrl: '/services',
    category: 'general',
    audience: 'women',
    status: 'draft',
    createdAt: new Date(Date.now() - 3600000 * 48).toISOString(),
    sentCount: 0,
    readCount: 0,
    clickCount: 0,
  },
];

const LOCAL_STORAGE_NOTIFS = 'saloniq_public_notifications_v1';
const LOCAL_STORAGE_READS = 'saloniq_public_reads_v1';

const PublicNotificationsContext = createContext<PublicNotificationsContextType | undefined>(undefined);

export const PublicNotificationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<PublicNotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_NOTIFS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // Fallback
    }
    return INITIAL_PUBLIC_NOTIFICATIONS;
  });

  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_READS);
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch {
      // Fallback
    }
    return new Set();
  });

  const [isLoading, setIsLoading] = useState(false);

  // Sync notifications to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_NOTIFS, JSON.stringify(notifications));
    } catch (e) {
      console.error('Failed to save public notifications:', e);
    }
  }, [notifications]);

  // Sync read status to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_READS, JSON.stringify(Array.from(readIds)));
    } catch (e) {
      console.error('Failed to save read status:', e);
    }
  }, [readIds]);

  // Load from Supabase if configured
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;
    (async () => {
      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('public_notifications')
          .select('*')
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (active && data && data.length > 0) {
          const mapped: PublicNotificationItem[] = data.map((row: any) => ({
            id: row.id,
            title: row.title,
            message: row.message,
            imageUrl: row.image_url || undefined,
            ctaText: row.cta_text || undefined,
            ctaUrl: row.cta_url || undefined,
            category: row.category || 'general',
            audience: row.audience || 'all',
            status: row.status || 'draft',
            scheduledAt: row.scheduled_at || undefined,
            expiresAt: row.expires_at || undefined,
            createdAt: row.created_at,
            sentCount: row.sent_count || 0,
            readCount: row.read_count || 0,
            clickCount: row.click_count || 0,
          }));
          setNotifications(mapped);
          localStorage.setItem(LOCAL_STORAGE_NOTIFS, JSON.stringify(mapped));
        }
      } catch (err) {
        reportPersistenceError('public_notifications.load', err);
      } finally {
        if (active) setIsLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  // Compute published, valid notifications for public viewers
  const publicNotifications = useMemo(() => {
    const now = new Date().getTime();
    return notifications
      .filter((n) => {
        if (n.status !== 'published') return false;
        if (n.scheduledAt) {
          const sched = new Date(n.scheduledAt).getTime();
          if (now < sched) return false;
        }
        if (n.expiresAt) {
          const exp = new Date(n.expiresAt).getTime();
          if (now > exp) return false;
        }
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notifications]);

  // Compute unread count
  const unreadCount = useMemo(() => {
    return publicNotifications.filter((n) => !readIds.has(n.id)).length;
  }, [publicNotifications, readIds]);

  const isRead = (id: string) => readIds.has(id);

  const markAsRead = (id: string) => {
    if (readIds.has(id)) return;
    setReadIds((prev) => new Set([...prev, id]));

    // Increment readCount in state
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readCount: (n.readCount || 0) + 1 } : n))
    );

    if (isSupabaseConfigured && supabase) {
      void supabase.rpc('increment_notification_read', { notif_id: id }).catch(() => {
        // Fallback direct update
        const item = notifications.find((n) => n.id === id);
        if (item) {
          void supabase
            .from('public_notifications')
            .update({ read_count: (item.readCount || 0) + 1 })
            .eq('id', id);
        }
      });
    }
  };

  const markAllAsRead = () => {
    const allIds = new Set([...readIds, ...publicNotifications.map((n) => n.id)]);
    setReadIds(allIds);
  };

  const trackClick = (id: string) => {
    markAsRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, clickCount: (n.clickCount || 0) + 1 } : n))
    );

    if (isSupabaseConfigured && supabase) {
      const item = notifications.find((n) => n.id === id);
      if (item) {
        void supabase
          .from('public_notifications')
          .update({ click_count: (item.clickCount || 0) + 1 })
          .eq('id', id);
      }
    }
  };

  const createNotification = async (
    data: Omit<PublicNotificationItem, 'id' | 'createdAt' | 'sentCount' | 'readCount' | 'clickCount'>
  ) => {
    const newId = createId();
    const newNotif: PublicNotificationItem = {
      ...data,
      id: newId,
      createdAt: new Date().toISOString(),
      sentCount: data.status === 'published' ? 2450 : 0,
      readCount: 0,
      clickCount: 0,
    };

    setNotifications((prev) => [newNotif, ...prev]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('public_notifications').insert({
          id: newNotif.id,
          title: newNotif.title,
          message: newNotif.message,
          image_url: newNotif.imageUrl || null,
          cta_text: newNotif.ctaText || null,
          cta_url: newNotif.ctaUrl || null,
          category: newNotif.category,
          audience: newNotif.audience,
          status: newNotif.status,
          scheduled_at: newNotif.scheduledAt || null,
          expires_at: newNotif.expiresAt || null,
          sent_count: newNotif.sentCount,
          read_count: 0,
          click_count: 0,
        });
      } catch (err) {
        reportPersistenceError('public_notifications.insert', err);
      }
    }

    return newNotif;
  };

  const updateNotification = async (id: string, updates: Partial<PublicNotificationItem>) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n))
    );

    if (isSupabaseConfigured && supabase) {
      try {
        const payload: Record<string, any> = {};
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.message !== undefined) payload.message = updates.message;
        if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl || null;
        if (updates.ctaText !== undefined) payload.cta_text = updates.ctaText || null;
        if (updates.ctaUrl !== undefined) payload.cta_url = updates.ctaUrl || null;
        if (updates.category !== undefined) payload.category = updates.category;
        if (updates.audience !== undefined) payload.audience = updates.audience;
        if (updates.status !== undefined) payload.status = updates.status;
        if (updates.scheduledAt !== undefined) payload.scheduled_at = updates.scheduledAt || null;
        if (updates.expiresAt !== undefined) payload.expires_at = updates.expiresAt || null;

        await supabase.from('public_notifications').update(payload).eq('id', id);
      } catch (err) {
        reportPersistenceError('public_notifications.update', err);
      }
    }
  };

  const deleteNotification = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('public_notifications').delete().eq('id', id);
      } catch (err) {
        reportPersistenceError('public_notifications.delete', err);
      }
    }
  };

  const publishNow = async (id: string) => {
    await updateNotification(id, {
      status: 'published',
      sentCount: 2450,
      scheduledAt: undefined,
    });
  };

  const cancelScheduled = async (id: string) => {
    await updateNotification(id, {
      status: 'cancelled',
    });
  };

  return (
    <PublicNotificationsContext.Provider
      value={{
        notifications,
        publicNotifications,
        unreadCount,
        isLoading,
        createNotification,
        updateNotification,
        deleteNotification,
        publishNow,
        cancelScheduled,
        markAsRead,
        markAllAsRead,
        trackClick,
        isRead,
      }}
    >
      {children}
    </PublicNotificationsContext.Provider>
  );
};

export const usePublicNotifications = () => {
  const context = useContext(PublicNotificationsContext);
  if (!context) {
    throw new Error('usePublicNotifications must be used within a PublicNotificationsProvider');
  }
  return context;
};
