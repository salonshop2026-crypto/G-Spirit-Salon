import React, { createContext, useContext, useState, useEffect, ReactNode, useMemo } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, reportPersistenceError } from '@/services/salonDataService';
import { useAuth } from '@/contexts/AuthContext-Loginpage';

export interface PublicNotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  readCount?: number;
  status?: 'published' | 'draft' | 'cancelled';
  // Optional backward compatibility fields
  type?: string;
  imageUrl?: string;
  durationType?: string;
  expiresAt?: string;
  category?: string;
  audience?: string;
}

type PublicNotificationInput = Pick<PublicNotificationItem, 'title' | 'message'> &
  Partial<Omit<PublicNotificationItem, 'id' | 'title' | 'message' | 'createdAt'>> &
  Record<string, unknown>;

interface PublicNotificationRow {
  id: string; title?: string; message?: string; created_at: string;
  status?: PublicNotificationItem['status']; read_count?: number;
}

export function isFlyerNotification(item: PublicNotificationItem): boolean {
  return false;
}

export function getClientDeviceId(): string {
  try {
    let id = localStorage.getItem('saloniq_visitor_device_id_v2');
    if (!id) {
      id = 'dev_' + Math.random().toString(36).substring(2, 10) + '_' + Date.now().toString(36);
      localStorage.setItem('saloniq_visitor_device_id_v2', id);
    }
    return id;
  } catch {
    return 'dev_default';
  }
}

interface PublicNotificationsContextType {
  notifications: PublicNotificationItem[];
  publicNotifications: PublicNotificationItem[];
  unreadCount: number;
  isLoading: boolean;
  createNotification: (
    data: PublicNotificationInput
  ) => Promise<PublicNotificationItem>;
  deleteNotification: (id: string) => Promise<void>;
  deleteNotificationGlobal: (id: string) => Promise<void>;
  markAsRead: (id: string) => Promise<void>;
  markAllAsRead: () => Promise<void>;
  dismissNotificationUser: (id: string) => Promise<void>;
  isRead: (id: string) => boolean;
  isDismissed: (id: string) => boolean;
  updateNotification: (id: string, updates: Partial<PublicNotificationItem>) => Promise<void>;
  togglePublish: (id: string) => Promise<void>;
}

export const INITIAL_PUBLIC_NOTIFICATIONS: PublicNotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Festival Styling & Hair Spa Special',
    message: 'Celebrate this week with flat 20% savings on all balayage, keratin, and restorative hair spa rituals. Walk-ins and reservations welcome!',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
    status: 'published',
  },
  {
    id: 'notif-2',
    title: 'Salon Extended Hours Today',
    message: 'Our flagship downtown salon is open late until 9:30 PM this evening for your convenience. Reserve your slot directly in the app.',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
    status: 'published',
  },
  {
    id: 'notif-3',
    title: 'Complimentary Hair Consultation',
    message: 'Meet our senior creative stylists for a complimentary hair texture analysis and custom haircut consultation this week.',
    createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
    status: 'published',
  },
];

const LOCAL_STORAGE_NOTIFS = 'saloniq_public_text_notifications_v4';
const LOCAL_STORAGE_READS = 'saloniq_user_reads_v4';
const LOCAL_STORAGE_DISMISSALS = 'saloniq_user_dismissals_v4';

const PublicNotificationsContext = createContext<PublicNotificationsContextType | undefined>(undefined);

export const PublicNotificationsProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const currentUserId = user ? String(user.adminId || user.staffId || user.userName) : null;
  const clientDeviceId = useMemo(() => getClientDeviceId(), []);

  // All notifications list (for admin management)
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
      // Fall back to the initial notifications when browser storage is unavailable.
    }
    return INITIAL_PUBLIC_NOTIFICATIONS;
  });

  // Read notifications by current user/device
  const [readIds, setReadIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_READS);
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch {
      // Fall back to an empty read set when browser storage is unavailable.
    }
    return new Set();
  });

  // Notifications dismissed by current user/device (removed for this user only)
  const [dismissedIds, setDismissedIds] = useState<Set<string>>(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_DISMISSALS);
      if (saved) {
        return new Set(JSON.parse(saved));
      }
    } catch {
      // Fall back to an empty dismissal set when browser storage is unavailable.
    }
    return new Set();
  });

  const [isLoading, setIsLoading] = useState(false);

  // Sync notifications to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_NOTIFS, JSON.stringify(notifications));
    } catch (e) {
      console.error('Failed to cache notifications:', e);
    }
  }, [notifications]);

  // Sync read status to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_READS, JSON.stringify(Array.from(readIds)));
    } catch (e) {
      console.error('Failed to cache read status:', e);
    }
  }, [readIds]);

  // Sync dismissed status to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_DISMISSALS, JSON.stringify(Array.from(dismissedIds)));
    } catch (e) {
      console.error('Failed to cache dismissals:', e);
    }
  }, [dismissedIds]);

  // Load notifications, user reads, and user dismissals from Supabase
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;

    let active = true;
    (async () => {
      try {
        setIsLoading(true);

        // 1. Fetch published notifications
        const { data: notifsData, error: notifsError } = await supabase
          .from('public_notifications')
          .select('*')
          .order('created_at', { ascending: false });

        if (notifsError) throw notifsError;

        if (active && notifsData && notifsData.length > 0) {
          const mapped: PublicNotificationItem[] = notifsData
            .filter((row: PublicNotificationRow) => row.title && row.title.trim())
            .map((row: PublicNotificationRow) => ({
              id: row.id,
              title: row.title,
              message: row.message || '',
              createdAt: row.created_at,
              status: row.status || 'published',
              readCount: row.read_count || 0,
            }));

          if (mapped.length > 0) {
            setNotifications(mapped);
            localStorage.setItem(LOCAL_STORAGE_NOTIFS, JSON.stringify(mapped));
          }
        }

        // 2. Fetch user reads
        try {
          let readQuery = supabase
            .from('user_notification_reads')
            .select('notification_id');

          if (currentUserId) {
            readQuery = readQuery.or(`user_id.eq.${currentUserId},device_id.eq.${clientDeviceId}`);
          } else {
            readQuery = readQuery.eq('device_id', clientDeviceId);
          }

          const { data: readsData } = await readQuery;
          if (active && readsData) {
            setReadIds((prev) => {
              const updated = new Set(prev);
              readsData.forEach((r: { notification_id: string }) => updated.add(r.notification_id));
              return updated;
            });
          }
        } catch (e) {
          console.warn('Note: user_notification_reads table not queryable, using local cache:', e);
        }

        // 3. Fetch user dismissals
        try {
          let dismissQuery = supabase
            .from('user_notification_dismissals')
            .select('notification_id');

          if (currentUserId) {
            dismissQuery = dismissQuery.or(`user_id.eq.${currentUserId},device_id.eq.${clientDeviceId}`);
          } else {
            dismissQuery = dismissQuery.eq('device_id', clientDeviceId);
          }

          const { data: dismissData } = await dismissQuery;
          if (active && dismissData) {
            setDismissedIds((prev) => {
              const updated = new Set(prev);
              dismissData.forEach((d: { notification_id: string }) => updated.add(d.notification_id));
              return updated;
            });
          }
        } catch (e) {
          console.warn('Note: user_notification_dismissals table not queryable, using local cache:', e);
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
  }, [currentUserId, clientDeviceId]);

  // Compute public notifications for THIS user (filters out items dismissed by this user)
  const publicNotifications = useMemo(() => {
    return notifications
      .filter((n) => {
        if (n.status && n.status !== 'published') return false;
        if (dismissedIds.has(n.id)) return false; // Hidden for this user
        return true;
      })
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [notifications, dismissedIds]);

  // Compute unread count for visible notifications
  const unreadCount = useMemo(() => {
    return publicNotifications.filter((n) => !readIds.has(n.id)).length;
  }, [publicNotifications, readIds]);

  const isRead = (id: string) => readIds.has(id);
  const isDismissed = (id: string) => dismissedIds.has(id);

  // User marks a notification as read
  const markAsRead = async (id: string) => {
    if (readIds.has(id)) return;

    setReadIds((prev) => new Set([...prev, id]));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('user_notification_reads').insert({
          notification_id: id,
          user_id: currentUserId || null,
          device_id: clientDeviceId,
          read_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Failed to record read status in Supabase:', err);
      }
    }
  };

  // User marks all currently visible notifications as read
  const markAllAsRead = async () => {
    const unreadVisible = publicNotifications.filter((n) => !readIds.has(n.id));
    if (unreadVisible.length === 0) return;

    const newReadIds = new Set(readIds);
    unreadVisible.forEach((n) => newReadIds.add(n.id));
    setReadIds(newReadIds);

    if (isSupabaseConfigured && supabase) {
      try {
        const rows = unreadVisible.map((n) => ({
          notification_id: n.id,
          user_id: currentUserId || null,
          device_id: clientDeviceId,
          read_at: new Date().toISOString(),
        }));
        await supabase.from('user_notification_reads').insert(rows);
      } catch (err) {
        console.warn('Failed to batch record read status in Supabase:', err);
      }
    }
  };

  // User removes/deletes a read notification for themselves only
  const dismissNotificationUser = async (id: string) => {
    // Only allowed if user has already read the notification
    setDismissedIds((prev) => new Set([...prev, id]));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('user_notification_dismissals').insert({
          notification_id: id,
          user_id: currentUserId || null,
          device_id: clientDeviceId,
          dismissed_at: new Date().toISOString(),
        });
      } catch (err) {
        console.warn('Failed to record user dismissal in Supabase:', err);
      }
    }
  };

  // Admin creates notification (instantly available to all public users)
  const createNotification = async (data: PublicNotificationInput) => {
    const newId = createId();
    const newNotif: PublicNotificationItem = {
      id: newId,
      title: data.title.trim(),
      message: data.message.trim(),
      status: 'published',
      createdAt: new Date().toISOString(),
      readCount: 0,
    };

    setNotifications((prev) => [newNotif, ...prev]);

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('public_notifications').insert({
          id: newNotif.id,
          title: newNotif.title,
          message: newNotif.message,
          status: 'published',
          duration_type: 'permanent',
          created_at: newNotif.createdAt,
        });
      } catch (err) {
        reportPersistenceError('public_notifications.insert', err);
      }
    }

    return newNotif;
  };

  // Admin deletes notification globally for everyone
  const deleteNotificationGlobal = async (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
    setReadIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });
    setDismissedIds((prev) => {
      const next = new Set(prev);
      next.delete(id);
      return next;
    });

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('public_notifications').delete().eq('id', id);
      } catch (err) {
        reportPersistenceError('public_notifications.delete', err);
      }
    }
  };

  const updateNotification = async (id: string, updates: Partial<PublicNotificationItem>) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, ...updates } : n))
    );

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.from('public_notifications').update(updates).eq('id', id);
      } catch (err) {
        reportPersistenceError('public_notifications.update', err);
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
        deleteNotification: deleteNotificationGlobal,
        deleteNotificationGlobal,
        markAsRead,
        markAllAsRead,
        dismissNotificationUser,
        isRead,
        isDismissed,
        updateNotification,
        togglePublish,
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

