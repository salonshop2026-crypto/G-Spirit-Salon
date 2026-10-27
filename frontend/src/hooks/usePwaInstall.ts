import { useCallback, useEffect, useState } from 'react';
import { configurePwaIdentity, getPwaAppKind, type PwaAppKind } from '@/lib/pwa';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  __pwaRole?: string;
}

declare global {
  interface Window {
    __saloniq_role_prompts?: Record<string, BeforeInstallPromptEvent | null>;
    __saloniq_deferred_prompt?: BeforeInstallPromptEvent | null;
  }
}

export type PwaInstallResult = 'accepted' | 'dismissed' | 'ios' | 'unavailable' | 'installed';

const isStandaloneDisplayMode = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
};

const normalizeKind = (kind?: PwaAppKind): PwaAppKind => {
  if (kind === 'customer') return 'public';
  return kind || 'public';
};

export function usePwaInstall(explicitKind?: PwaAppKind) {
  const getInitialKind = (): PwaAppKind => {
    if (explicitKind) return normalizeKind(explicitKind);
    if (typeof window !== 'undefined') {
      return normalizeKind(getPwaAppKind(window.location.pathname));
    }
    return 'public';
  };

  const [effectiveKind, setEffectiveKind] = useState<PwaAppKind>(getInitialKind);

  const getRolePrompt = useCallback((role: PwaAppKind): BeforeInstallPromptEvent | null => {
    if (typeof window === 'undefined') return null;

    // 1. Direct role prompt if available
    const directRolePrompt = window.__saloniq_role_prompts?.[role];
    if (directRolePrompt) return directRolePrompt;

    // 2. Any deferred prompt captured on the window
    const deferredPrompt = window.__saloniq_deferred_prompt;
    if (deferredPrompt) return deferredPrompt;

    // 3. Any prompt stored across role slots
    if (window.__saloniq_role_prompts) {
      const candidateRoles: PwaAppKind[] = ['public', 'admin', 'manager', 'staff'];
      for (const r of candidateRoles) {
        if (window.__saloniq_role_prompts[r]) {
          return window.__saloniq_role_prompts[r];
        }
      }
    }
    return null;
  }, []);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    return getRolePrompt(getInitialKind());
  });

  const checkIsRoleInstalled = useCallback((role: PwaAppKind): boolean => {
    if (typeof window === 'undefined') return false;

    // Rule 1: A normal browser tab is NEVER an installed app view.
    // When the user is visiting via Chrome/Safari/Firefox, the button must remain
    // actionable so they can install this specific dashboard app whenever they want.
    if (!isStandaloneDisplayMode()) {
      return false;
    }

    // Rule 2: In standalone mode, check if this window was opened with this role's session
    const activeSessionRole = sessionStorage.getItem('saloniq_active_pwa_session');
    if (activeSessionRole === role) {
      return true;
    }

    // Rule 3: In standalone mode, check if current path matches this role
    const path = window.location.pathname;
    if (role === 'admin' && (path === '/admin' || path.startsWith('/admin/'))) return true;
    if (role === 'manager' && (path === '/manager' || path.startsWith('/manager/'))) return true;
    if (role === 'staff' && (path === '/staff' || path.startsWith('/staff/'))) return true;
    if (role === 'public' && !path.startsWith('/admin') && !path.startsWith('/manager') && !path.startsWith('/staff')) return true;

    return false;
  }, []);

  const [installed, setInstalled] = useState<boolean>(() => checkIsRoleInstalled(getInitialKind()));
  const isIos = typeof window !== 'undefined' && /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  useEffect(() => {
    const targetKind = normalizeKind(explicitKind || getPwaAppKind(window.location.pathname));
    setEffectiveKind(targetKind);
    configurePwaIdentity(targetKind);

    const syncState = () => {
      const currentPrompt = getRolePrompt(targetKind);
      setInstallPrompt(currentPrompt);
      setInstalled(checkIsRoleInstalled(targetKind));
    };

    syncState();

    const handlePromptReady = (event: Event) => {
      const customEvent = event as CustomEvent<{ kind?: string }>;
      const eventKind = customEvent.detail?.kind;
      if (!eventKind || eventKind === targetKind || (eventKind === 'customer' && targetKind === 'public')) {
        syncState();
      }
    };

    const capturePrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      promptEvent.__pwaRole = targetKind;

      window.__saloniq_role_prompts = window.__saloniq_role_prompts || {};
      window.__saloniq_role_prompts[targetKind] = promptEvent;
      window.__saloniq_deferred_prompt = promptEvent;

      setInstallPrompt(promptEvent);
      setInstalled(false);
    };

    const handleInstalled = () => {
      if (typeof window !== 'undefined') {
        if (window.__saloniq_role_prompts) {
          window.__saloniq_role_prompts[targetKind] = null;
        }
        window.__saloniq_deferred_prompt = null;
      }
      setInstallPrompt(null);
      if (isStandaloneDisplayMode()) {
        setInstalled(true);
      }
    };

    window.addEventListener('beforeinstallprompt', capturePrompt);
    window.addEventListener('saloniq:pwa-prompt-ready', handlePromptReady);
    window.addEventListener('focus', syncState);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', capturePrompt);
      window.removeEventListener('saloniq:pwa-prompt-ready', handlePromptReady);
      window.removeEventListener('focus', syncState);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [explicitKind, getRolePrompt, checkIsRoleInstalled]);

  const install = useCallback(async (): Promise<PwaInstallResult> => {
    if (installed) return 'installed';
    if (isIos) return 'ios';

    // Ensure manifest in DOM matches effectiveKind BEFORE prompting
    configurePwaIdentity(effectiveKind);

    let promptToUse = installPrompt || getRolePrompt(effectiveKind);

    // If not immediately available, wait up to 1200ms for beforeinstallprompt event
    if (!promptToUse && typeof window !== 'undefined') {
      promptToUse = await new Promise<BeforeInstallPromptEvent | null>((resolve) => {
        let done = false;
        const timer = setTimeout(() => {
          if (!done) {
            done = true;
            window.removeEventListener('saloniq:pwa-prompt-ready', onReady);
            window.removeEventListener('beforeinstallprompt', onBefore);
            resolve(getRolePrompt(effectiveKind));
          }
        }, 1200);

        const onReady = () => {
          if (!done) {
            done = true;
            clearTimeout(timer);
            window.removeEventListener('saloniq:pwa-prompt-ready', onReady);
            window.removeEventListener('beforeinstallprompt', onBefore);
            resolve(getRolePrompt(effectiveKind));
          }
        };

        const onBefore = (e: Event) => {
          if (!done) {
            done = true;
            clearTimeout(timer);
            window.removeEventListener('saloniq:pwa-prompt-ready', onReady);
            window.removeEventListener('beforeinstallprompt', onBefore);
            resolve(e as BeforeInstallPromptEvent);
          }
        };

        window.addEventListener('saloniq:pwa-prompt-ready', onReady, { once: true });
        window.addEventListener('beforeinstallprompt', onBefore, { once: true });
      });
    }

    if (!promptToUse) return 'unavailable';

    try {
      await promptToUse.prompt();
      const choice = await promptToUse.userChoice;

      // Clean up consumed prompt
      if (typeof window !== 'undefined') {
        if (window.__saloniq_role_prompts) {
          window.__saloniq_role_prompts[effectiveKind] = null;
        }
        window.__saloniq_deferred_prompt = null;
      }
      setInstallPrompt(null);

      if (choice.outcome === 'accepted') {
        if (isStandaloneDisplayMode()) {
          setInstalled(true);
        }
        return 'accepted';
      }

      return choice.outcome;
    } catch (err) {
      if (typeof window !== 'undefined') {
        if (window.__saloniq_role_prompts) {
          window.__saloniq_role_prompts[effectiveKind] = null;
        }
        window.__saloniq_deferred_prompt = null;
      }
      setInstallPrompt(null);
      console.warn('Install prompt execution failed:', err);
      return 'unavailable';
    }
  }, [effectiveKind, getRolePrompt, installPrompt, installed, isIos]);

  return {
    install,
    installed,
    installReady: Boolean(installPrompt || getRolePrompt(effectiveKind)),
    isIos,
    kind: effectiveKind,
  };
}
