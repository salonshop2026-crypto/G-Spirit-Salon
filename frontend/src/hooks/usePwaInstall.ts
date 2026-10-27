import { useCallback, useEffect, useState } from 'react';
import { configurePwaIdentity, getPwaAppKind, type PwaAppKind } from '@/lib/pwa';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
  __pwaRole?: string;
  __consumed?: boolean;
}

declare global {
  interface Window {
    __saloniq_role_prompts?: Record<string, BeforeInstallPromptEvent | null>;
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
      const docKind = document.documentElement.dataset.pwaKind as PwaAppKind | undefined;
      if (docKind) return normalizeKind(docKind);
      return normalizeKind(getPwaAppKind(window.location.pathname));
    }
    return 'public';
  };

  const [effectiveKind, setEffectiveKind] = useState<PwaAppKind>(getInitialKind);

  const getRolePrompt = useCallback((role: PwaAppKind): BeforeInstallPromptEvent | null => {
    if (typeof window === 'undefined') return null;
    const prompt = window.__saloniq_role_prompts?.[role];
    if (prompt && !prompt.__consumed && prompt.__pwaRole === role) {
      return prompt;
    }
    return null;
  }, []);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    return getRolePrompt(getInitialKind());
  });

  const checkIsRoleInstalled = useCallback((role: PwaAppKind): boolean => {
    if (typeof window === 'undefined') return false;

    // 1. In standalone display mode: Check which app is actually active
    if (isStandaloneDisplayMode()) {
      const activeSessionRole = sessionStorage.getItem('saloniq_active_pwa_session');
      if (activeSessionRole) {
        return activeSessionRole === role;
      }
      const path = window.location.pathname;
      if (role === 'admin') return path === '/admin' || path.startsWith('/admin/');
      if (role === 'manager') return path === '/manager' || path.startsWith('/manager/');
      if (role === 'staff') return path === '/staff' || path.startsWith('/staff/');
      if (role === 'public') return !path.startsWith('/admin') && !path.startsWith('/manager') && !path.startsWith('/staff');
      return false;
    }

    // 2. In normal browser tab:
    // If browser actively provides an install prompt for this role, the app is eligible/not installed
    const activePrompt = window.__saloniq_role_prompts?.[role];
    if (activePrompt && !activePrompt.__consumed && activePrompt.__pwaRole === role) {
      return false;
    }

    // Check if an accepted install record exists for this specific role
    try {
      const record = localStorage.getItem(`saloniq_pwa_installed_${role}`);
      if (record) {
        return true;
      }
    } catch {}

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
      const currentRole = (document.documentElement.dataset.pwaKind as PwaAppKind) || targetKind;
      const normalizedRole = normalizeKind(currentRole);

      promptEvent.__pwaRole = normalizedRole;
      window.__saloniq_role_prompts = window.__saloniq_role_prompts || {};
      window.__saloniq_role_prompts[normalizedRole] = promptEvent;

      // Clear any previous stale install record for this role since browser says it is installable
      try {
        localStorage.removeItem(`saloniq_pwa_installed_${normalizedRole}`);
      } catch {}

      if (normalizedRole === targetKind) {
        setInstallPrompt(promptEvent);
        setInstalled(false);
      }
    };

    const handleInstalled = () => {
      if (typeof window !== 'undefined' && window.__saloniq_role_prompts) {
        window.__saloniq_role_prompts[targetKind] = null;
      }
      try {
        localStorage.setItem(
          `saloniq_pwa_installed_${targetKind}`,
          JSON.stringify({ role: targetKind, installedAt: Date.now() })
        );
      } catch {}

      setInstallPrompt(null);
      setInstalled(true);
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

    const promptToUse = getRolePrompt(effectiveKind);
    if (!promptToUse) {
      return 'unavailable';
    }

    try {
      // Mark as consumed immediately to prevent reuse
      promptToUse.__consumed = true;
      if (typeof window !== 'undefined' && window.__saloniq_role_prompts) {
        window.__saloniq_role_prompts[effectiveKind] = null;
      }
      setInstallPrompt(null);

      // Invoke prompt synchronously inside user gesture
      await promptToUse.prompt();
      const choice = await promptToUse.userChoice;

      if (choice.outcome === 'accepted') {
        try {
          localStorage.setItem(
            `saloniq_pwa_installed_${effectiveKind}`,
            JSON.stringify({ role: effectiveKind, installedAt: Date.now() })
          );
        } catch {}
        setInstalled(true);
        return 'accepted';
      }

      return choice.outcome;
    } catch (err) {
      console.warn('Install prompt execution failed:', err);
      return 'unavailable';
    }
  }, [effectiveKind, getRolePrompt, installed, isIos]);

  return {
    install,
    installed,
    installReady: Boolean(installPrompt || getRolePrompt(effectiveKind)),
    isIos,
    kind: effectiveKind,
  };
}
