import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@/components/theme-provider'
import App from './App.tsx'
import './index.css'

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    __saloniq_deferred_prompt?: BeforeInstallPromptEvent;
  }
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e: Event) => {
    e.preventDefault();
    window.__saloniq_deferred_prompt = e as BeforeInstallPromptEvent;
    window.dispatchEvent(new CustomEvent('saloniq:pwa-prompt-ready'));
  });
}

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.warn('SALONIQ service worker registration failed:', error);
  });
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="saloniq_admin_theme_mode">
    <App />
  </ThemeProvider>
);
