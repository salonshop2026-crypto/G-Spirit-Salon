import { CheckCircle2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { usePwaInstall } from '@/hooks/usePwaInstall';
import { getPwaAppKind, type PwaAppKind } from '@/lib/pwa';
import { useLocation } from 'react-router-dom';

interface PwaInstallButtonProps {
  compact?: boolean;
  className?: string;
  kind?: PwaAppKind;
}

export function PwaInstallButton({ compact = false, className, kind }: PwaInstallButtonProps) {
  let locationPath = '';
  try {
    const loc = useLocation();
    locationPath = loc.pathname;
  } catch {
    locationPath = typeof window !== 'undefined' ? window.location.pathname : '';
  }

  const resolvedKind = kind || getPwaAppKind(locationPath);
  const normalizedKind = resolvedKind === 'customer' ? 'public' : resolvedKind;
  const { install, installed, isIos } = usePwaInstall(normalizedKind);
  const pwaOrigins: Record<string, string> = {
    public: 'https://app.gspiritsalon.com/install',
    admin: 'https://admin.gspiritsalon.com/admin',
    manager: 'https://manager.gspiritsalon.com/manager',
    staff: 'https://staff.gspiritsalon.com/staff',
  };
  const expectedPwaHost = new URL(pwaOrigins[normalizedKind]).hostname;
  const isDedicatedPwaOrigin = typeof window !== 'undefined' && window.location.hostname === expectedPwaHost;
  const displayInstalled = isDedicatedPwaOrigin && installed;

  const appNames: Record<string, string> = {
    customer: 'G-Spirit Salon — Public',
    public: 'G-Spirit Salon — Public',
    admin: 'G-Spirit Admin',
    manager: 'G-Spirit Manager',
    staff: 'G-Spirit Staff',
  };

  const appName = appNames[normalizedKind] || 'G-Spirit Salon — Public';

  const handleInstall = async () => {
    if (!isDedicatedPwaOrigin) {
      window.location.assign(`${pwaOrigins[normalizedKind]}?install=1`);
      return;
    }

    if (displayInstalled) {
      toast.success(`${appName} is already open as an installed app.`);
      return;
    }

    const result = await install();

    if (result === 'accepted') {
      toast.success(`Installing ${appName}...`);
    } else if (result === 'dismissed') {
      // User cancelled install prompt
    } else if (result === 'installed') {
      toast.success(`${appName} is already open as an installed app.`);
    } else if (result === 'ios' || isIos) {
      toast.info('In Safari, tap Share (square with arrow) and choose "Add to Home Screen".', { duration: 5000 });
    } else if (result === 'unavailable') {
      const isMobile = typeof navigator !== 'undefined' && (
        /android|iphone|ipad|ipod/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints > 1 && /mac/i.test(navigator.userAgent))
      );
      if (isMobile) {
        toast.info(
          `To install ${appName}: Tap Chrome menu (⋮) → "Install app".`,
          { duration: 4000 }
        );
      } else {
        toast.info(
          `To install ${appName}: Click install icon (⊕) in browser address bar, or menu (⋮) → "Install page as app...".`,
          { duration: 4000 }
        );
      }
    }
  };

  return (
    <Button
      type="button"
      onClick={handleInstall}
      disabled={displayInstalled}
      aria-label={displayInstalled ? `${appName} is installed` : `Install ${appName} app`}
      className={cn(
        'font-bold transition-colors focus-visible:ring-2 focus-visible:ring-violet-400 focus-visible:ring-offset-2',
        compact
          ? 'h-9 w-full justify-start rounded-xl border border-gray-700 bg-gray-900 px-3 text-xs text-gray-100 shadow-none hover:bg-gray-800 disabled:border-emerald-500/20 disabled:bg-gray-900 disabled:text-emerald-400'
          : 'h-10 rounded-xl bg-violet-600 px-4 text-xs text-white shadow-md shadow-violet-600/20 hover:bg-violet-500 disabled:bg-emerald-600 disabled:text-white',
        className
      )}
    >
      {displayInstalled ? <CheckCircle2 className="mr-2 h-4 w-4 text-emerald-400" /> : <Download className="mr-2 h-4 w-4" />}
      {displayInstalled ? 'App Installed' : `Install ${appName}`}
    </Button>
  );
}
