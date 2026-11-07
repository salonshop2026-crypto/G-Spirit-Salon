import { useState, useEffect } from "react";
import { Sparkles, MapPin, UserCheck, ExternalLink, Building2 } from "lucide-react";
import { shopService, ShopRecord } from "@/services/shopService";
import { PUBLIC_SALON_MAP_URL } from "@/config/publicSalon";

export function StoresPage() {
  const [shops, setShops] = useState<ShopRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function loadShops() {
      try {
        const list = await shopService.getPublicShopsList();
        if (isMounted) {
          // Filter to active branches only
          const activeShops = list.filter((s) => s.status !== "inactive" && s.isAvailable !== false);
          setShops(activeShops.length > 0 ? activeShops : list);
        }
      } catch (err) {
        console.error("Failed to load salon branches:", err);
        if (isMounted) setLoadError(true);
      } finally {
        if (isMounted) setLoading(false);
      }
    }
    loadShops();
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <main className="container-x py-10 sm:py-16">
      {/* Page Header */}
      <div className="max-w-2xl">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF2DE] border border-[#E7D09C] text-[#8C6219] text-[11px] font-bold uppercase tracking-wider mb-3">
          <Sparkles className="h-3 w-3 text-[#A8792F]" />
          Official Salon Network
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-stone-900">
          Our Salons & Branches
        </h1>
        <p className="mt-2 text-sm sm:text-base text-stone-600 font-normal">
          Explore our premier salon destinations across India. Visit our branches for bespoke hair, skin, and wellness rituals.
        </p>
      </div>

      {/* Branches List */}
      <div className="mt-10">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="rounded-2xl border border-[#EAE4D9] bg-white/60 p-6 animate-pulse space-y-4"
              >
                <div className="h-6 w-3/4 bg-stone-200 rounded" />
                <div className="h-4 w-1/2 bg-stone-200 rounded" />
                <div className="h-12 w-full bg-stone-100 rounded" />
                <div className="h-10 w-full bg-stone-200 rounded-xl" />
              </div>
            ))}
          </div>
        ) : loadError || shops.length === 0 ? (
          <div className="rounded-2xl border border-[#EAE4D9] bg-white px-6 py-10 text-center">
            <Building2 className="mx-auto h-8 w-8 text-[#A8792F]" />
            <h2 className="mt-3 font-serif text-xl font-bold text-stone-900">Branch details are temporarily unavailable</h2>
            <p className="mt-1 text-sm text-stone-600">Please refresh the page or contact G-Spirit Salon directly.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {shops.map((shop, idx) => {
              const managerName = shop.manager?.fullName || "Senior Front Desk Concierge";

              return (
                <div
                  key={shop.id || idx}
                  className="rounded-2xl border border-[#EAE4D9] bg-white p-6 shadow-xs hover:shadow-md hover:border-[#C9982E] transition-all flex flex-col justify-between"
                >
                  <div className="space-y-4">
                    {/* Category 1: Branch Name */}
                    <div>
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#8C6219] uppercase tracking-wider">
                        <Building2 className="h-3.5 w-3.5 text-[#A8792F]" />
                        <span>Branch {idx + 1}</span>
                      </div>
                      <h2 className="font-serif text-xl font-bold text-stone-900 mt-1">
                        {shop.name}
                      </h2>
                    </div>

                    <div className="pt-2 border-t border-[#F0EBE1] space-y-3">
                      {/* Category 2: Manager Name */}
                      <div className="flex items-start gap-2.5">
                        <UserCheck className="h-4 w-4 text-[#A8792F] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                            Branch Manager
                          </span>
                          <span className="text-xs font-semibold text-stone-800">
                            {managerName}
                          </span>
                        </div>
                      </div>

                      {/* Category 3: Location & City */}
                      <div className="flex items-start gap-2.5">
                        <MapPin className="h-4 w-4 text-[#A8792F] shrink-0 mt-0.5" />
                        <div>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block">
                            Location & City
                          </span>
                          <p className="text-xs text-stone-700 leading-relaxed">
                            {shop.address}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Category 4: Map Link */}
                  <div className="pt-5 mt-4 border-t border-[#F0EBE1]">
                    <a
                      href={PUBLIC_SALON_MAP_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#FAF2DE] hover:bg-[#F3E5C2] border border-[#E7D09C] text-[#8C6219] font-bold text-xs tracking-wide transition-all shadow-2xs hover:shadow-xs active:scale-98"
                    >
                      <span>View on Google Maps</span>
                      <ExternalLink className="h-3.5 w-3.5 text-[#A8792F]" />
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default StoresPage;
