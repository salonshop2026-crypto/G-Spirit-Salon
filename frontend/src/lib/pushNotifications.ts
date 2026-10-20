// Web Push & Browser Notification Client Utility for SALONIQ CRM

export interface PushSubscriptionResult {
  success: boolean;
  permission: NotificationPermission;
  subscription?: PushSubscription | null;
  error?: string;
}

export function isPushSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window && 'serviceWorker' in navigator;
}

export function getNotificationPermission(): NotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'default';
  }
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!isPushSupported()) {
    return 'denied';
  }
  try {
    const permission = await Notification.requestPermission();
    return permission;
  } catch (error) {
    console.error('Failed to request notification permission:', error);
    return 'denied';
  }
}

/**
 * Triggers a browser native notification via the registered service worker.
 * Works immediately on the current device if permission is 'granted'.
 */
export async function showLocalNotification(
  title: string,
  options?: {
    body?: string;
    icon?: string;
    badge?: string;
    image?: string;
    url?: string;
  }
): Promise<boolean> {
  if (!isPushSupported()) return false;

  let permission = getNotificationPermission();
  if (permission === 'default') {
    permission = await requestNotificationPermission();
  }

  if (permission !== 'granted') {
    return false;
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    if (registration && registration.showNotification) {
      await registration.showNotification(title, {
        body: options?.body || 'New notification from G-Spirit Salon',
        icon: options?.icon || '/pwa-customer-192.png',
        badge: options?.badge || '/pwa-customer-192.png',
        image: options?.image,
        data: {
          url: options?.url || '/'
        },
        vibrate: [100, 50, 100]
      } as any);
      return true;
    }
  } catch (error) {
    console.error('Failed to display native notification:', error);
  }

  return false;
}

/**
 * Convert base64 VAPID public key to Uint8Array required by pushManager
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

/**
 * Subscribes user to Web Push if a VAPID public key is configured.
 */
export async function subscribeToWebPush(vapidPublicKey?: string): Promise<PushSubscriptionResult> {
  if (!isPushSupported()) {
    return { success: false, permission: 'denied', error: 'Push notifications are not supported by this browser.' };
  }

  const permission = await requestNotificationPermission();
  if (permission !== 'granted') {
    return { success: false, permission, error: 'Notification permission was not granted.' };
  }

  const key = vapidPublicKey || (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined);
  if (!key) {
    // Permission granted, local notifications can fire directly
    return {
      success: true,
      permission,
      subscription: null,
      error: 'VAPID public key not configured for background push delivery.'
    };
  }

  try {
    const registration = await navigator.serviceWorker.ready;
    let subscription = await registration.pushManager.getSubscription();
    if (!subscription) {
      subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(key)
      });
    }

    return { success: true, permission, subscription };
  } catch (err: any) {
    console.error('PushManager subscription failed:', err);
    return { success: false, permission, error: err?.message || 'Failed to subscribe to Web Push' };
  }
}
