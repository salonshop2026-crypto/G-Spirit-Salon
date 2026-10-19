import React from "react";
import { useLocation } from "react-router-dom";
import { Navbar } from "./Navbar";
import { MobileTabBar } from "./MobileTabBar";

interface PublicLayoutProps {
  children: React.ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  const location = useLocation();
  const isStylesPage = location.pathname === "/styles";

  if (isStylesPage) {
    return (
      <div className="h-[100dvh] h-[100vh] w-full flex flex-col overflow-hidden bg-black text-stone-900 font-sans antialiased selection:bg-[#E5B558]/30">
        <Navbar />
        <div className="flex-1 min-h-0 relative w-full overflow-hidden">
          {children}
        </div>
        {/* Safe spacer for bottom mobile navigation bar */}
        <div className="h-[calc(62px+env(safe-area-inset-bottom))] md:hidden shrink-0 pointer-events-none" />
        <MobileTabBar />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF8F5] text-stone-900 font-sans antialiased selection:bg-[#E5B558]/30">
      <Navbar />
      <div className="flex-1 pb-20 md:pb-8">
        {children}
      </div>
      <MobileTabBar />
    </div>
  );
}

export default PublicLayout;
