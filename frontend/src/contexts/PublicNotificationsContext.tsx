import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, reportPersistenceError } from '@/services/salonDataService';

export interface PublicNotificationItem {
  id: string;
  type?: 'notification' | 'flyer';
  title?: string;
  message?: string;
  imageUrl?: string;
  durationType: 'permanent' | 'specific_date';
  expiresAt?: string;
  status: 'published' | 'draft' | 'cancelled';
  createdAt: string;
  readCount: number;

  // Optional backward compatibility fields
  category?: string;
  audience?: string;
  ctaText?: string;
  ctaUrl?: string;
  sentCount?: number;
  clickCount?: number;
  scheduledAt?: string;
}

export function isFlyerNotification(item: PublicNotificationItem): boolean {
  if (item.type === 'flyer') return true;
  if (item.type === 'notification') return false;
  // If no explicit type: if it has an image and no custom message, it's a flyer
  return Boolean(item.imageUrl && !item.message?.trim());
}

interface PublicNotificationsContextType {
  notifications: PublicNotificationItem[];
  publicNotifications: PublicNotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  createNotification: (
    data: Omit<PublicNotificationItem, 'id' | 'createdAt' | 'readCount'>
  ) => Promise<PublicNotificationItem>;
  updateNotification: (id: string, updates: Partial<PublicNotificationItem>) => Promise<void>;
  deleteNotification: (id: string) => Promise<void>;
  togglePublish: (id: string) => Promise<void>;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  isRead: (id: string) => boolean;
}

export const INITIAL_PUBLIC_NOTIFICATIONS: PublicNotificationItem[] = [
  {
    id: 'pnotif-1',
    type: 'notification',
    title: 'Festival Styling & Hair Spa Special',
    message: 'Celebrate this week with flat 20% savings on all balayage, keratin, and restorative hair spa rituals. Walk-ins and reservations welcome!',
    imageUrl: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80',
    durationType: 'permanent',
    status: 'published',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    readCount: 140,
  },
  {
    id: 'pnotif-2',
    type: 'notification',
    title: 'Salon Extended Hours Today',
    message: 'Our flagship downtown salon is open late until 9:30 PM this evening for your convenience. Reserve your slot directly in the app.',
    imageUrl: '',
    durationType: 'permanent',
    status: 'published',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    readCount: 88,
  },
  {
    id: 'pnotif-3',
    type: 'flyer',
    title: 'Product Cashback Special',
    message: '',
    imageUrl: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=800&q=80',
    durationType: 'permanent',
    status: 'published',
    createdAt: new Date(Date.now() - 3600000 * 14).toISOString(),
    readCount: 220,
  },
  {
    id: 'pnotif-4',
    type: 'flyer',
    title: 'Master Balayage Artistry',
    message: '',
    imageUrl: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=800&q=80',
    durationType: 'permanent',
    status: 'published',
    createdAt: new Date(Date.now() - 3600000 * 26).toISOString(),
    readCount: 310,
  },
];

const LOCAL_STORAGE_NOTIFS = 'saloniq_public_notifications_v3';
const LOCAL_STORAGE_READS = 'saloniq_public_reads_v3';

const PublicNotificationsContext = createContext<PublicNotificationsContextType | undefined>(undefined);

export const PublicNotificationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<PublicNotificationItem[]>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_NOTIFS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((item: any) => ({
            ...item,
            type: item.type || (item.message && item.message.trim() ? 'notification' : (item.imageUrl ? 'flyer' : 'notification'))
          }));
        }
      }
    } catch {}
    return INITIAL_PUBLIC_NOTIFICATIONS;
  });

  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_READS);
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch {}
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
            type: row.type || (row.message && row.message.trim() ? 'notification' : (row.image_url ? 'flyer' : 'notification')),
            imageUrl: row.image_url || '',
            durationType: row.duration_type || (row.expires_at ? 'specific_date' : 'permanent'),
            expiresAt: row.expires_at || undefined,
            status: row.status || 'published',
            createdAt: row.created_at,
            readCount: row.read_count || 0,
            title: row.title || '',
            message: row.message || '',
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
        if (n.durationType === 'specific_date' && n.expiresAt) {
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

    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readCount: (n.readCount || 0) + 1 } : n))
    );

    if (isSupabaseConfigured && supabase) {
      void supabase
        .from('public_notifications')
        .update({ read_count: 1 })
        .eq('id', id);
    }
  };

  const markAllAsRead = () => {
    const allIds = new Set([...readIds, ...publicNotifications.map((n) => n.id)]);
    setReadIds(allIds);
  };

  const createNotification = async (
    data: Omit<PublicNotificationItem, 'id' | 'createdAt' | 'readCount'>
  ) => {
    const newId = createId();
    const resolvedType = data.type || (data.message && data.message.trim() ? 'notification' : (data.imageUrl ? 'flyer' : 'notification'));
    const newNotif: PublicNotificationItem = {
      ...data,
      id: newId,
      type: resolvedType,
      createdAt: new Date().toISOString(),
      readCount: 0,
    };

    setNotifications((prev) => [newNotif, ...prev]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('public_notifications').insert({
          id: newNotif.id,
          type: newNotif.type,
          title: newNotif.title || '',
          message: newNotif.message || '',
          image_url: newNotif.imageUrl || null,
          duration_type: newNotif.durationType,
          expires_at: newNotif.durationType === 'specific_date' ? newNotif.expiresAt || null : null,
          status: newNotif.status,
          category: newNotif.category || 'general',
          read_count: 0,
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
        if (updates.type !== undefined) payload.type = updates.type;
        if (updates.title !== undefined) payload.title = updates.title;
        if (updates.message !== undefined) payload.message = updates.message;
        if (updates.imageUrl !== undefined) payload.image_url = updates.imageUrl || null;
        if (updates.durationType !== undefined) payload.duration_type = updates.durationType;
        if (updates.expiresAt !== undefined) payload.expires_at = updates.expiresAt || null;
        if (updates.status !== undefined) payload.status = updates.status;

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

  const togglePublish = async (id: string) => {
    const target = notifications.find((n) => n.id === id);
    if (!target) return;
    await updateNotification(id, {
      status: target.status === 'published' ? 'draft' : 'published',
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
        togglePublish,
        markAsRead,
        markAllAsRead,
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
