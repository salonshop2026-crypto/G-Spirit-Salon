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
    const directRolePrompt = window.__saloniq_role_prompts?.[role];
    if (directRolePrompt) return directRolePrompt;

    const legacyPrompt = window.__saloniq_deferred_prompt;
    if (legacyPrompt && (!legacyPrompt.__pwaRole || legacyPrompt.__pwaRole === role)) {
      return legacyPrompt;
    }
    return null;
  }, []);

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    return getRolePrompt(getInitialKind());
  });

  const checkIsRoleInstalled = useCallback((role: PwaAppKind): boolean => {
    if (typeof window === 'undefined') return false;

    // Rule 1: If the browser is currently offering an install prompt for this role, it is NOT installed
    if (getRolePrompt(role)) {
      return false;
    }

    // Rule 2: If the window is standalone AND was launched via this role's launch token
    const isStandalone = isStandaloneDisplayMode();
    const activeSessionRole = sessionStorage.getItem('saloniq_active_pwa_session');
    if (isStandalone && activeSessionRole === role) {
      return true;
    }

    // Rule 3: Confirmed installation recorded from a verified appinstalled event
    const recordedInstalled = localStorage.getItem(`saloniq_installed_${role}`) === 'true';
    if (recordedInstalled) {
      return true;
    }

    // Default: Not confirmed installed (do not lock out the user)
    return false;
  }, [getRolePrompt]);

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
        if (window.__saloniq_deferred_prompt?.__pwaRole === targetKind) {
          window.__saloniq_deferred_prompt = null;
        }
        localStorage.setItem(`saloniq_installed_${targetKind}`, 'true');
      }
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

    const promptToUse = installPrompt || getRolePrompt(effectiveKind);
    if (!promptToUse) return 'unavailable';

    try {
      await promptToUse.prompt();
      const choice = await promptToUse.userChoice;

      // The prompt event can only be called once, regardless of outcome
      if (typeof window !== 'undefined') {
        if (window.__saloniq_role_prompts) {
          window.__saloniq_role_prompts[effectiveKind] = null;
        }
        if (window.__saloniq_deferred_prompt?.__pwaRole === effectiveKind) {
          window.__saloniq_deferred_prompt = null;
        }
      }
      setInstallPrompt(null);

      if (choice.outcome === 'accepted') {
        if (typeof window !== 'undefined') {
          localStorage.setItem(`saloniq_installed_${effectiveKind}`, 'true');
        }
        setInstalled(true);
      }

      return choice.outcome;
    } catch (err) {
      if (typeof window !== 'undefined') {
        if (window.__saloniq_role_prompts) {
          window.__saloniq_role_prompts[effectiveKind] = null;
        }
        if (window.__saloniq_deferred_prompt?.__pwaRole === effectiveKind) {
          window.__saloniq_deferred_prompt = null;
        }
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
