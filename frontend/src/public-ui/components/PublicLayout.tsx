import {brand} from '@/config/brand'
import React, { useLayoutEffect, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";
import { MobileTabBar } from "./MobileTabBar";
import { Footer } from "./Footer";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const location = useLocation();
  useLayoutEffect(() => {
    const root = document.documentElement
    if (brand.publicDesign !== 'AP0001') root.dataset.design = brand.publicDesign
    if (brand.accent) {
      root.style.setProperty('--tone', brand.accent)
      root.style.setProperty('--bronze', brand.accent)
      root.style.setProperty('--plum', `linear-gradient(125deg, ${brand.accent}, var(--ink))`)
    }
    return () => {
      delete root.dataset.design
      if (brand.accent) ['--tone', '--bronze', '--plum'].forEach(key => root.style.removeProperty(key))
    }
  }, [])

  const isStylesPage = location.pathname === "/styles";

  // Instantly reset scroll position to top when navigating between public routes
  useEffect(() => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTo(0, 0);
    document.body.scrollTo(0, 0);
  }, [location.pathname]);

  // Permanently enforce light mode on all public pages, regardless of device system dark mode
  useEffect(() => {
    const enforceLightMode = () => {
      if (document.documentElement.classList.contains("dark")) {
        document.documentElement.classList.remove("dark");
      }
      document.documentElement.style.colorScheme = "light";
      document.body.style.colorScheme = "light";

      const themeColorMeta = document.getElementById("app-theme-color");
      if (themeColorMeta) {
        themeColorMeta.setAttribute("content", brand.apps.public.color);
      }

      try {
        if (localStorage.getItem("theme") === "dark" || localStorage.getItem("theme") === "system") {
          localStorage.setItem("theme", "light");
        }
      } catch {
        // Theme normalization is best-effort when browser storage is unavailable.
      }
    };

    enforceLightMode();

    // Guard against any external or asynchronous script adding 'dark' class
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes" && mutation.attributeName === "class") {
          if (document.documentElement.classList.contains("dark")) {
            document.documentElement.classList.remove("dark");
          }
        }
      }
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
    };
  }, [location.pathname]);

  if (isStylesPage) {
    return (
      <div data-salon-client={location.pathname.split("/")[1] || "home"} className="public-theme-root h-[100dvh] h-[100vh] w-full flex flex-col overflow-hidden bg-black text-stone-900 font-sans antialiased selection:bg-[#E5B558]/30">
        <Navbar />
        <div className="flex-1 min-h-0 relative w-full overflow-hidden">
          {children}
        </div>
        {/* Safe spacer for bottom mobile navigation bar */}
        <div className="h-[calc(82px+env(safe-area-inset-bottom))] md:hidden shrink-0 pointer-events-none" />
        <MobileTabBar />
      </div>
    );
  }

  return (
    <div data-salon-client={location.pathname.split("/")[1] || "home"} className="public-theme-root min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 font-sans antialiased selection:bg-[#E5B558]/30">
      <Navbar />
      <div data-client-content className="flex-1 pb-20 md:pb-0">
        {children}
      </div>
      <div className="hidden md:block">
        <Footer />
      </div>
      <MobileTabBar />
    </div>
  );
}

export default PublicLayout;
