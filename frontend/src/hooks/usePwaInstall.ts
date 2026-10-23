import { useCallback, useEffect, useState } from 'react';
import { configurePwaIdentity, getPwaAppKind, type PwaAppKind } from '@/lib/pwa';

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __saloniq_deferred_prompt?: BeforeInstallPromptEvent | null;
  }
}

export type PwaInstallResult = 'accepted' | 'dismissed' | 'ios' | 'unavailable' | 'installed';

const isStandalone = () => {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
  );
};

export function usePwaInstall(explicitKind?: PwaAppKind) {
  const [effectiveKind, setEffectiveKind] = useState<PwaAppKind>(() => {
    if (explicitKind) return explicitKind;
    if (typeof window !== 'undefined') {
      return getPwaAppKind(window.location.pathname);
    }
    return 'customer';
  });

  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(() => {
    if (typeof window !== 'undefined' && window.__saloniq_deferred_prompt) {
      return window.__saloniq_deferred_prompt;
    }
    return null;
  });

  const [installed, setInstalled] = useState(() => isStandalone());
  const isIos = typeof window !== 'undefined' && /iphone|ipad|ipod/i.test(window.navigator.userAgent);

  useEffect(() => {
    const targetKind = explicitKind || getPwaAppKind(window.location.pathname);
    setEffectiveKind(targetKind);
    configurePwaIdentity(targetKind);

    const syncPrompt = () => {
      if (window.__saloniq_deferred_prompt) {
        setInstallPrompt(window.__saloniq_deferred_prompt);
      }
    };

    syncPrompt();

    const capturePrompt = (event: Event) => {
      event.preventDefault();
      const promptEvent = event as BeforeInstallPromptEvent;
      window.__saloniq_deferred_prompt = promptEvent;
      setInstallPrompt(promptEvent);
      console.log('[PWA] beforeinstallprompt captured for kind:', targetKind);
    };

    const handlePromptReady = () => {
      syncPrompt();
    };

    const handleInstalled = () => {
      if (typeof window !== 'undefined') {
        window.__saloniq_deferred_prompt = null;
      }
      setInstallPrompt(null);
      setInstalled(true);
      console.log('[PWA] appinstalled event received');
    };

    window.addEventListener('beforeinstallprompt', capturePrompt);
    window.addEventListener('saloniq:pwa-prompt-ready', handlePromptReady);
    window.addEventListener('focus', syncPrompt);
    window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', capturePrompt);
      window.removeEventListener('saloniq:pwa-prompt-ready', handlePromptReady);
      window.removeEventListener('focus', syncPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, [explicitKind]);

  const install = useCallback(async (): Promise<PwaInstallResult> => {
    if (installed) return 'installed';
    if (isIos) return 'ios';

    const promptToUse = installPrompt || (typeof window !== 'undefined' ? window.__saloniq_deferred_prompt : null);
    if (!promptToUse) return 'unavailable';

    try {
      await promptToUse.prompt();
      const choice = await promptToUse.userChoice;
      // The prompt event can only be called once, regardless of outcome
      if (typeof window !== 'undefined') {
        window.__saloniq_deferred_prompt = null;
      }
      setInstallPrompt(null);
      return choice.outcome;
    } catch (err) {
      if (typeof window !== 'undefined') {
        window.__saloniq_deferred_prompt = null;
      }
      setInstallPrompt(null);
      console.warn('Install prompt execution failed:', err);
      return 'unavailable';
    }
  }, [installPrompt, installed, isIos]);

  return {
    install,
    installed,
    installReady: Boolean(installPrompt || (typeof window !== 'undefined' && window.__saloniq_deferred_prompt)),
    isIos,
    kind: effectiveKind,
  };
}
