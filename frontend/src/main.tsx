import { createRoot } from 'react-dom/client'
import { ThemeProvider } from '@/components/theme-provider'
import App from './App.tsx'
import './index.css'
import { areSalonV2ShadowReadsEnabled } from '@/lib/salonV2'
import { runSalonV2ShadowReadAudit } from '@/services/salonV2ShadowReadService'



if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js').catch((error) => {
    console.warn('SALONIQ service worker registration failed:', error);
  });
}

if (areSalonV2ShadowReadsEnabled) {
  void runSalonV2ShadowReadAudit()
    .then((result) => {
      if (result && !result.matches) console.warn('salon_v2 shadow-read mismatch detected.', result.comparisons);
    })
    .catch((error) => console.warn('salon_v2 shadow-read audit failed safely; legacy data remains active.', error));
}

createRoot(document.getElementById("root")!).render(
  <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} storageKey="saloniq_admin_theme_mode">
    <App />
  </ThemeProvider>
);
