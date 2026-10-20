import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useHeroBanners } from "@/contexts/HeroBannersContext";
import { 
  ChevronRight, 
  Crown,
  Gem,
  Leaf,
  Flower2,
  Users,
  Heart,
  Clock,
  Search,
  SlidersHorizontal,
  ArrowRight,
  Play,
  CheckCircle2, 
  Instagram, 
  Facebook, 
  Linkedin, 
  Youtube, 
  MessageCircle, 
  MapPin, 
  Award,
  X
} from "lucide-react";
import { products } from "../data";
import { ProductCard } from "../components/ProductCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const IMG = "https://storage.googleapis.com/media.enrichbeauty.com";

export interface HeroBanner {
  id: string;
  src: string;
  alt: string;
  tag: string;
  headline: string;
  subhead: string;
  ctaText: string;
  to: string;
}

const DEFAULT_BANNERS: HeroBanner[] = [
  {
    id: "banner-colour",
    src: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?auto=format&fit=crop&w=1600&q=80",
    alt: "G-Spirit Balayage & Colour Assurance",
    tag: "PREMIUM HAIR COLOUR",
    headline: "G-Spirit Balayage & Colour Assurance",
    subhead: "Expert colourists, bespoke formulas, and a complimentary pre-chair consultation.",
    ctaText: "Book Master Colourist",
    to: "/services",
  },
  {
    id: "banner-festival",
    src: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80",
    alt: "Beauty & Bling Festival",
    tag: "FESTIVAL SPECIAL",
    headline: "Beauty & Bling — Gifts Worth ₹3 Lakhs",
    subhead: "Spin the wheel & win assured luxury hampers on salon services & hair rituals",
    ctaText: "Explore Offers",
    to: "/services",
  },
  {
    id: "banner-cashback",
    src: `${IMG}/website/offers/offer-products-cashback-desktop.webp`,
    alt: "100% Product Cashback",
    tag: "100% CASHBACK PROMO",
    headline: "100% Cashback on Retail Products",
    subhead: "Shop Kérastase, L'Oréal & Redken and get full bill cashback on your salon visit",
    ctaText: "Shop Products",
    to: "/products",
  },
  {
    id: "banner-vip",
    src: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1600&q=80",
    alt: "G-Spirit VIP Membership",
    tag: "VIP PRIVILEGE",
    headline: "Black & Gold Membership Privileges",
    subhead: "Save up to 30% on every service with 12-month validity across all salons",
    ctaText: "Join VIP Club",
    to: "/membership",
  },
];

export interface FeaturedServiceItem {
  id: string;
  name: string;
  subtitle: string;
  price: string;
  duration: string;
  tag: string;
  tagType: "popular" | "essential" | "skinglow" | "relax";
  img: string;
  to: string;
}

// 4 Primary Featured Service Cards for Women (matching reference image)
const FEATURED_WOMEN_SERVICES: FeaturedServiceItem[] = [
  {
    id: "w-colour",
    name: "Hair Colour & Balayage",
    subtitle: "Trendy shades, expert application",
    price: "From ₹1,200",
    duration: "90 min",
    tag: "Popular",
    tagType: "popular",
    img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
  {
    id: "w-cut",
    name: "Haircut & Styling",
    subtitle: "Precision cut, perfect style",
    price: "From ₹400",
    duration: "45 min",
    tag: "Essential",
    tagType: "essential",
    img: "https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
  {
    id: "w-facial",
    name: "Facial & Skin Care",
    subtitle: "Healthy, glowing skin",
    price: "From ₹800",
    duration: "60 min",
    tag: "Skin Glow",
    tagType: "skinglow",
    img: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
  {
    id: "w-massage",
    name: "Head Massage & Spa",
    subtitle: "Deep relaxation, stress relief",
    price: "From ₹500",
    duration: "30 min",
    tag: "Relax",
    tagType: "relax",
    img: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
];

// 4 Primary Featured Service Cards for Men
const FEATURED_MEN_SERVICES: FeaturedServiceItem[] = [
  {
    id: "m-cut",
    name: "Haircut & Styling",
    subtitle: "Precision cut, perfect style",
    price: "From ₹400",
    duration: "45 min",
    tag: "Popular",
    tagType: "popular",
    img: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
  {
    id: "m-beard",
    name: "Beard Sculpt & Trim",
    subtitle: "Razor-sharp lines & hot towel",
    price: "From ₹300",
    duration: "25 min",
    tag: "Essential",
    tagType: "essential",
    img: "https://images.unsplash.com/photo-1621605815971-fbc98d665033?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
  {
    id: "m-facial",
    name: "Men's Detan Facial",
    subtitle: "Deep pore cleanse & detox",
    price: "From ₹750",
    duration: "45 min",
    tag: "Skin Glow",
    tagType: "skinglow",
    img: "https://images.unsplash.com/photo-1512290900672-1f41443717d2?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
  {
    id: "m-spa",
    name: "Head Massage & Spa",
    subtitle: "Deep relaxation, stress relief",
    price: "From ₹500",
    duration: "30 min",
    tag: "Relax",
    tagType: "relax",
    img: "https://images.unsplash.com/photo-1519823551278-64ac92734fb1?auto=format&fit=crop&w=800&q=80",
    to: "/services",
  },
];

// Complete Catalog for Live Search Fallback
const WOMEN_CATALOG = [
  ...FEATURED_WOMEN_SERVICES,
  { id: "w-wash", name: "Hair Wash & Blow Dry", subtitle: "Express volume & shine", price: "From ₹550", duration: "35 min", tag: "Express", tagType: "essential" as const, img: `${IMG}/website/assets/card-l2-wash-female-a7fd5772-800w.webp`, to: "/services" },
  { id: "w-kerastase", name: "Kérastase Fusio-Dose", subtitle: "Custom ritual elixir", price: "From ₹2,450", duration: "45 min", tag: "Luxury Ritual", tagType: "popular" as const, img: `${IMG}/website/assets/card-l2-kerastase-female-9efb09cd-800w.webp`, to: "/services" },
  { id: "w-smooth", name: "Texture & Keratin Smooth", subtitle: "Silky frizz-free finish", price: "From ₹5,500", duration: "120 min", tag: "Signature", tagType: "essential" as const, img: `${IMG}/website/assets/card-l2-texture-female-0cf8ae2d-800w.webp`, to: "/services" },
  { id: "w-hydra", name: "Hydra Deep Cleanse", subtitle: "Nourishing facial glow", price: "From ₹1,300", duration: "60 min", tag: "Skin Glow", tagType: "skinglow" as const, img: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=600&q=80", to: "/services" },
];

const MEN_CATALOG = [
  ...FEATURED_MEN_SERVICES,
  { id: "m-colour", name: "Men's Colour & Grey Blend", subtitle: "Natural undetectable coverage", price: "From ₹1,200", duration: "40 min", tag: "Popular", tagType: "popular" as const, img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&w=600&q=80", to: "/services" },
  { id: "m-scalp", name: "Scalp Therapy Anti-Dandruff", subtitle: "Clinical tea-tree treatment", price: "From ₹1,400", duration: "45 min", tag: "Clinical Care", tagType: "essential" as const, img: "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?auto=format&fit=crop&w=600&q=80", to: "/services" },
  { id: "m-beardspa", name: "Royal Beard Spa", subtitle: "Hydration & aromatic balm", price: "From ₹750", duration: "30 min", tag: "Relax", tagType: "relax" as const, img: "https://images.unsplash.com/photo-1507081323647-4d2504a4b919?auto=format&fit=crop&w=600&q=80", to: "/services" },
];

// High-resolution Shop Images
const SHOP_IMAGES = [
  {
    title: "Main Styling Arena",
    subtitle: "Italian leather ergonomic chairs, ambient vanity mirrors & daylight illumination",
    img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Kérastase Hydro Spa Lounge",
    subtitle: "Reclining hydro-massage wash beds & soothing aromatherapeutic soundscapes",
    img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Private VIP Skin & Facial Suite",
    subtitle: "Acoustically isolated sanctuary for bespoke hydra therapies & medical peels",
    img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80",
  },
  {
    title: "Marble Reception & Boutique",
    subtitle: "Full retail showcase of Kérastase, L'Oréal Professionnel & Redken beauty collections",
    img: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1200&q=80",
  },
];

export function HomePage() {
  const [g, setG] = useState<"Women" | "Men">("Women");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  // Hero Banners from Admin Context (Dynamic with Safe Fallback)
  const { activeBanners: bannersList } = useHeroBanners();

  const [activeBannerIndex, setActiveBannerIndex] = useState(0);

  // Modal states
  const [selectedShopImg, setSelectedShopImg] = useState<{ title: string; subtitle: string; img: string } | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  // Auto-slide Hero Banners
  useEffect(() => {
    if (bannersList.length <= 1) return;
    const interval = setInterval(() => {
      setActiveBannerIndex((prev) => (prev + 1) % bannersList.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [bannersList.length]);

  const handleNextBanner = () => {
    setActiveBannerIndex((prev) => (prev + 1) % bannersList.length);
  };

  const currentBanner = bannersList[activeBannerIndex] || bannersList[0];

  // Services filtering
  const baseFeatured = g === "Women" ? FEATURED_WOMEN_SERVICES : FEATURED_MEN_SERVICES;
  const fullCatalog = g === "Women" ? WOMEN_CATALOG : MEN_CATALOG;
  
  const displayedServices = searchQuery.trim()
    ? fullCatalog.filter((s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.tag.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : baseFeatured;

  return (
    <main className="pb-16 overflow-x-hidden">
      {/* ============================================================ */}
      {/* 1. HERO CAMPAIGN BANNER: Edge-to-Edge Flush on Both Sides    */}
      {/* ============================================================ */}
      <section className="relative w-full overflow-hidden bg-stone-950">
        <div className="relative w-full aspect-[16/12] sm:aspect-[21/9] md:aspect-[24/9] min-h-[410px] sm:min-h-[480px] group">
          {/* Banner Model Photo (Responsive Picture) */}
          <picture className="absolute inset-0 h-full w-full">
            {currentBanner.mobileSrc && (
              <source media="(max-width: 640px)" srcSet={currentBanner.mobileSrc} />
            )}
            <img
              src={currentBanner.src}
              alt={currentBanner.headline || currentBanner.title || 'Salon Promotion'}
              className="absolute inset-0 h-full w-full object-cover object-[center_15%] sm:object-center transition-transform duration-700 ease-out group-hover:scale-102"
            />
          </picture>

          {/* Luxury Left Shadow Gradient for Crisp Headline Contrast */}
          <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/55 to-transparent z-10" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-transparent to-black/20 z-10" />

          {/* Banner Typography & CTA */}
          <div className="relative z-20 h-full max-w-[1200px] mx-auto flex flex-col justify-between p-4 sm:p-8 md:p-10 pb-16 sm:pb-20">
            {/* Top Eyebrow */}
            <div>
              <span className="text-[9.5px] sm:text-xs font-bold tracking-[0.25em] text-[#E5B558] uppercase drop-shadow-sm">
                {currentBanner.tag || "PREMIUM HAIR COLOUR"}
              </span>

              {/* Main Luxury Serif Headline (Dynamic with Gold Ampersand Accent) */}
              <h1 className="font-serif text-2xl sm:text-4xl md:text-5xl font-extrabold text-white leading-[1.12] mt-1.5 sm:mt-2 drop-shadow-md max-w-xs sm:max-w-xl">
                {currentBanner.headline && currentBanner.headline.includes('&') ? (
                  currentBanner.headline.split('&').map((segment, idx, arr) => (
                    <span key={idx}>
                      {segment.trim()}
                      {idx < arr.length - 1 && (
                        <> <span className="font-normal italic text-[#F4CF74]">&</span> </>
                      )}
                    </span>
                  ))
                ) : (
                  currentBanner.headline || "G-Spirit Balayage & Colour Assurance"
                )}
              </h1>

              {/* Subtitle Description */}
              <p className="text-stone-200 text-[11px] sm:text-sm font-normal max-w-[240px] sm:max-w-md leading-relaxed mt-1.5 sm:mt-2.5 drop-shadow-xs line-clamp-2 sm:line-clamp-none">
                {currentBanner.subtitle || (currentBanner as any).subhead || "Expert colourists, bespoke formulas, and a complimentary pre-chair consultation."}
              </p>

              {/* CTA Button */}
              <Link
                to={currentBanner.to || "/services"}
                className="mt-3 sm:mt-4 bg-gradient-to-r from-[#F0C968] via-[#E2B755] to-[#D4A33B] text-stone-950 font-bold text-xs sm:text-sm px-4 sm:px-6 py-2 sm:py-2.5 rounded-full inline-flex items-center gap-1.5 shadow-md hover:brightness-105 active:scale-95 transition-all"
              >
                <span>{currentBanner.ctaText || "Explore Offers"}</span>
                <ArrowRight className="h-3.5 w-3.5 stroke-[2.5]" />
              </Link>
            </div>

            {/* Bottom Controls Row: Dots + Cursive Story Accent */}
            <div className="flex items-end justify-between w-full mb-3 sm:mb-4">
              {/* Pagination Dots for all active banners */}
              <div className="flex items-center gap-1.5 z-20">
                {bannersList.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveBannerIndex(idx)}
                    aria-label={`Go to slide ${idx + 1}`}
                    className={`transition-all rounded-full ${
                      activeBannerIndex === idx
                        ? "w-6 h-1.5 sm:w-7 sm:h-2 bg-[#E5B558] shadow-xs"
                        : "w-1.5 h-1.5 sm:w-2 sm:h-2 bg-white/45 hover:bg-white"
                    }`}
                  />
                ))}
              </div>

              {/* Cursive Brand Accent: "Colour Your Story" */}
              <div className="font-cursive text-2xl sm:text-4xl text-[#F4CF74] -rotate-12 select-none drop-shadow-md pr-1 sm:pr-4">
                Colour Your Story
              </div>
            </div>
          </div>

          {/* Next Banner Chevron Button */}
          <button
            onClick={handleNextBanner}
            aria-label="Next Banner"
            className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 grid h-8 w-8 sm:h-10 sm:w-10 place-items-center rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 transition-all opacity-85 group-hover:opacity-100 active:scale-95 shadow-sm"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. OVERLAPPING ROUNDED CONTENT SHEET (Feels like up on it)   */}
      {/* ============================================================ */}
      <div className="relative z-30 -mt-8 sm:-mt-12 rounded-t-[32px] sm:rounded-t-[44px] bg-[#FAF8F5] pt-5 sm:pt-7 pb-12 shadow-[0_-12px_36px_rgba(0,0,0,0.18)] border-t border-[#EAE4D9]/80">
        <div className="container-x">

      {/* ============================================================ */}
      {/* 2. SEARCH BAR & SEGMENTED GENDER SWITCHER                    */}
      {/* ============================================================ */}
      <section className="mt-4">
        {/* Search Bar */}
        <div className="relative">
          <div className="flex items-center gap-3 w-full bg-white rounded-full border border-[#EAE4D9] px-4 py-3 shadow-2xs focus-within:border-[#D4A33B] transition-all">
            <Search className="h-4.5 w-4.5 text-stone-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services, stylists or treatments..."
              className="w-full bg-transparent text-xs sm:text-sm text-stone-900 placeholder:text-stone-400 outline-none"
            />
            {searchQuery ? (
              <button
                onClick={() => setSearchQuery("")}
                className="text-stone-400 hover:text-stone-700 p-0.5"
                title="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            ) : null}
            <button 
              onClick={() => navigate("/services")}
              aria-label="Filter Services"
              className="text-stone-800 hover:text-stone-950 shrink-0 p-0.5"
            >
              <SlidersHorizontal className="h-4.5 w-4.5 text-stone-800" />
            </button>
          </div>
        </div>

        {/* Segmented Gender Switcher Pill */}
        <div className="mt-3 flex rounded-full bg-[#EFECE6] p-1 border border-[#E5DEC3]/60 shadow-inner">
          <button
            onClick={() => setG("Women")}
            className={`rounded-full py-2.5 flex-1 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-all duration-200 ${
              g === "Women"
                ? "bg-gradient-to-r from-[#DFB260] to-[#E5BE72] text-[#2C1802] shadow-sm"
                : "text-stone-600 hover:text-stone-900 font-semibold"
            }`}
          >
            <span className="text-base leading-none">♀</span>
            <span>Women</span>
          </button>
          <button
            onClick={() => setG("Men")}
            className={`rounded-full py-2.5 flex-1 flex items-center justify-center gap-2 text-xs sm:text-sm font-bold transition-all duration-200 ${
              g === "Men"
                ? "bg-gradient-to-r from-[#DFB260] to-[#E5BE72] text-[#2C1802] shadow-sm"
                : "text-stone-600 hover:text-stone-900 font-semibold"
            }`}
          >
            <span className="text-base leading-none">♂</span>
            <span>Men</span>
          </button>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 3. BOOK A SERVICE SECTION (2x2 Grid matching reference)       */}
      {/* ============================================================ */}
      <section className="mt-7">
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
              Book a Service
            </h2>
            <p className="text-xs text-stone-500 mt-0.5 font-normal">
              Choose from our expert services and let us bring out your best look.
            </p>
          </div>
          <Link
            to="/services"
            className="text-xs sm:text-sm font-bold text-[#B38328] hover:text-[#916517] flex items-center gap-1 shrink-0 ml-2 group"
          >
            <span>View All</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* 2-Column Grid of Service Cards */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
          {displayedServices.map((s) => (
            <Link
              key={s.id || s.name}
              to={s.to || "/services"}
              className="relative aspect-[4/4.8] sm:aspect-[4/4.2] rounded-2xl overflow-hidden shadow-2xs hover:shadow-lg transition-all active:scale-[0.98] group cursor-pointer border border-[#EAE4D9]/80 bg-stone-950"
            >
              {/* Background Image */}
              <img
                src={s.img}
                alt={s.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-106"
              />

              {/* Tag Badge Top Left */}
              <div className="absolute top-2.5 left-2.5 z-10">
                {s.tagType === "popular" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E5B558] text-stone-950 px-2.5 py-0.5 text-[10px] font-bold shadow-xs">
                    <Crown className="h-3 w-3 fill-stone-950 text-stone-950" />
                    <span>{s.tag}</span>
                  </span>
                )}
                {s.tagType === "essential" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-900/80 backdrop-blur-md border border-white/20 text-white px-2.5 py-0.5 text-[10px] font-semibold shadow-xs">
                    <Gem className="h-3 w-3 text-white" />
                    <span>{s.tag}</span>
                  </span>
                )}
                {s.tagType === "skinglow" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E5B558] text-stone-950 px-2.5 py-0.5 text-[10px] font-bold shadow-xs">
                    <Leaf className="h-3 w-3 fill-stone-950 text-stone-950" />
                    <span>{s.tag}</span>
                  </span>
                )}
                {s.tagType === "relax" && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#E5B558] text-stone-950 px-2.5 py-0.5 text-[10px] font-bold shadow-xs">
                    <Flower2 className="h-3 w-3 text-stone-950" />
                    <span>{s.tag}</span>
                  </span>
                )}
              </div>

              {/* Circular Action Arrow Affordance (Right Middle) */}
              <div className="absolute right-2.5 bottom-12 sm:bottom-14 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/20 hover:bg-white/35 backdrop-blur-md border border-white/30 text-white flex items-center justify-center transition-all group-hover:scale-105 z-10 shadow-xs">
                <ChevronRight className="h-4 w-4" />
              </div>

              {/* Bottom Details with Dark Gradient Vignette */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-transparent flex flex-col justify-end p-3 sm:p-4 pointer-events-none">
                <div className="font-bold text-white text-xs sm:text-sm leading-snug drop-shadow-xs line-clamp-1">
                  {s.name}
                </div>
                <div className="text-[10px] sm:text-xs text-stone-300 font-normal line-clamp-1 mt-0.5">
                  {s.subtitle}
                </div>
                <div className="mt-1 flex items-center justify-between text-[11px] sm:text-xs pt-0.5">
                  <span className="font-bold text-[#F4CF74] drop-shadow-xs">{s.price}</span>
                  <span className="text-stone-300 font-medium text-[10px] sm:text-[11px] flex items-center gap-1">
                    <Clock className="h-3 w-3 text-stone-400" /> {s.duration}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. PROMOTIONAL SALON EXPERIENCE BANNER                         */}
      {/* ============================================================ */}
      <section className="mt-6">
        <div className="relative overflow-hidden rounded-2xl bg-[#0D0B09] text-white border border-white/10 shadow-lg p-4 sm:p-6 flex flex-row items-center justify-between gap-3 sm:gap-6">
          {/* Left Column Content */}
          <div className="flex-1 min-w-0 pr-1">
            <span className="text-[9px] sm:text-[10px] tracking-[0.22em] text-[#D4AF37] font-bold uppercase block">
              EXPERIENCE THE G-SPIRIT TOUCH
            </span>
            <h3 className="font-serif text-base sm:text-xl md:text-2xl font-bold text-white mt-1 leading-snug">
              Professional Care.<br />
              Personalised for You.
            </h3>
            <p className="text-stone-300 text-[10.5px] sm:text-xs mt-1.5 leading-relaxed max-w-[220px] sm:max-w-sm font-normal">
              Premium products, expert stylists and a relaxing ambience, all in one place.
            </p>
            <Link
              to="/services"
              className="bg-gradient-to-r from-[#F0C968] via-[#E2B755] to-[#D4A33B] text-stone-950 font-bold text-[11px] sm:text-xs px-3.5 sm:px-4 py-2 rounded-full inline-flex items-center gap-1.5 shadow-sm hover:brightness-105 active:scale-95 transition-all mt-3"
            >
              <span>Book Your Experience</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </div>

          {/* Right Column Video Thumbnail with Play Button */}
          <div
            onClick={() => setVideoModalOpen(true)}
            className="relative w-32 sm:w-44 aspect-[4/3] rounded-xl overflow-hidden shrink-0 group/video cursor-pointer border border-white/15 shadow-md"
          >
            <img
              src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80"
              alt="G-Spirit Salon Ambiance"
              className="h-full w-full object-cover transition-transform duration-500 group-hover/video:scale-108"
            />
            <div className="absolute inset-0 bg-black/40 flex flex-col items-center justify-center p-1 transition-colors group-hover/video:bg-black/30">
              <div className="w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-black/60 border border-white/40 text-white flex items-center justify-center backdrop-blur-xs group-hover/video:scale-110 transition-transform shadow-md">
                <Play className="h-4 w-4 fill-white translate-x-0.5 text-white" />
              </div>
              <span className="text-[9px] sm:text-[10px] text-white/95 font-semibold text-center mt-1 drop-shadow-sm">
                Watch Our Story
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 5. BENEFITS AND TRUST INDICATORS ROW                          */}
      {/* ============================================================ */}
      <section className="mt-6 border-y border-[#EAE4D9] py-4 bg-[#FAF7F2]/60">
        <div className="grid grid-cols-4 divide-x divide-[#E5DEC3]">
          {/* 1. Premium Products */}
          <div className="flex flex-col items-center text-center px-1">
            <Gem className="h-5 w-5 sm:h-6 sm:w-6 text-[#A47622] mb-1.5 stroke-[1.6]" />
            <span className="text-[10px] sm:text-xs font-semibold text-stone-800 leading-tight">
              Premium<br />Products
            </span>
          </div>

          {/* 2. Expert Stylists */}
          <div className="flex flex-col items-center text-center px-1">
            <Users className="h-5 w-5 sm:h-6 sm:w-6 text-[#A47622] mb-1.5 stroke-[1.6]" />
            <span className="text-[10px] sm:text-xs font-semibold text-stone-800 leading-tight">
              Expert<br />Stylists
            </span>
          </div>

          {/* 3. Hygienic & Safe */}
          <div className="flex flex-col items-center text-center px-1">
            <Flower2 className="h-5 w-5 sm:h-6 sm:w-6 text-[#A47622] mb-1.5 stroke-[1.6]" />
            <span className="text-[10px] sm:text-xs font-semibold text-stone-800 leading-tight">
              Hygienic &<br />Safe Environment
            </span>
          </div>

          {/* 4. Personalised Consultation */}
          <div className="flex flex-col items-center text-center px-1">
            <Heart className="h-5 w-5 sm:h-6 sm:w-6 text-[#A47622] mb-1.5 stroke-[1.6]" />
            <span className="text-[10px] sm:text-xs font-semibold text-stone-800 leading-tight">
              Personalised<br />Consultation
            </span>
          </div>
        </div>
      </section>

      {/* ============================================================ */}
      {/* 6. BESTSELLERS IN STORE                                       */}
      {/* ============================================================ */}
      <section className="mt-10">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
            Bestsellers in Store
          </h2>
          <Link to="/products" className="text-xs font-bold text-[#B38328] hover:underline">
            Shop all →
          </Link>
        </div>
        <div className="no-scrollbar mt-4 flex gap-3 sm:gap-4 overflow-x-auto pb-2">
          {products.slice(0, 8).map((p) => (
            <div key={p.id} className="w-[170px] sm:w-[220px] shrink-0">
              <ProductCard p={p} badge />
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. ABOUT DIRECTOR & LUXURY SALON AMBIENCE                     */}
      {/* ============================================================ */}
      <section className="mt-12 relative">
        <div className="relative overflow-hidden rounded-3xl border border-white/20 shadow-xl p-5 sm:p-8 text-white">
          <img
            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80"
            alt="G-Spirit Salon Ambiance"
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/90 via-black/85 to-black/95 backdrop-blur-[1px]" />

          <div className="relative z-10 text-center sm:text-left sm:flex items-start gap-6">
            <div className="mx-auto sm:mx-0 shrink-0 relative w-24 h-24 sm:w-28 sm:h-28">
              <img
                src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80"
                alt="G-Spirit Salon Director"
                className="h-full w-full rounded-full object-cover ring-4 ring-amber-400/90 shadow-xl p-0.5 bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300"
              />
              <span className="absolute bottom-0 right-0 grid h-7 w-7 place-items-center rounded-full bg-amber-500 text-slate-950 ring-2 ring-white shadow-md">
                <CheckCircle2 className="h-4 w-4 fill-slate-950 text-white" />
              </span>
            </div>

            <div className="mt-4 sm:mt-0 flex-1">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span className="rounded-full bg-amber-400/20 border border-amber-400/40 px-3 py-0.5 text-[11px] font-extrabold text-amber-300 uppercase tracking-wider">
                  Founder & Director
                </span>
                <span className="rounded-full bg-white/10 border border-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-zinc-200 flex items-center gap-1">
                  <Award className="h-3 w-3 text-amber-400" /> 12+ Years Artistry
                </span>
              </div>

              <h3 className="mt-2 text-xl sm:text-2xl font-black tracking-tight text-white font-serif">
                Tejas K. & The G-Spirit Masters
              </h3>

              <p className="mt-1 text-xs font-bold text-amber-400">
                Salon Director & Creative Hair Specialist
              </p>

              <p className="mt-2.5 text-xs sm:text-sm text-zinc-300 leading-relaxed font-normal">
                Guided by a decade-long devotion to luxury hair architecture, precision colour science, and personalized scalp
                therapies, Tejas established G-Spirit Salon to deliver an unmatched standard of artistry and hospitality.
              </p>

              {/* Metric Highlights */}
              <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-center">
                <div className="rounded-xl bg-black/40 backdrop-blur-md p-2.5 border border-white/15">
                  <div className="text-base sm:text-lg font-black text-white">12+ Yrs</div>
                  <div className="text-[10px] text-zinc-400 font-semibold">Mastery</div>
                </div>
                <div className="rounded-xl bg-black/40 backdrop-blur-md p-2.5 border border-white/15">
                  <div className="text-base sm:text-lg font-black text-amber-400">4.9 ★</div>
                  <div className="text-[10px] text-zinc-400 font-semibold">25K+ Clients</div>
                </div>
                <div className="rounded-xl bg-black/40 backdrop-blur-md p-2.5 border border-white/15">
                  <div className="text-base sm:text-lg font-black text-white">7 Salons</div>
                  <div className="text-[10px] text-zinc-400 font-semibold">Flagships</div>
                </div>
                <div className="rounded-xl bg-black/40 backdrop-blur-md p-2.5 border border-white/15">
                  <div className="text-base sm:text-lg font-black text-emerald-400">100%</div>
                  <div className="text-[10px] text-zinc-400 font-semibold">Certified</div>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="mt-5 pt-4 border-t border-white/15">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <a
                    href="https://instagram.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-pink-500/20 border border-pink-400/40 text-pink-300 text-xs font-bold hover:scale-105 transition-transform"
                  >
                    <Instagram className="h-3.5 w-3.5" /> @gspirit.salon
                  </a>
                  <a
                    href="https://wa.me/919876543210"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold hover:scale-105 transition-transform"
                  >
                    <MessageCircle className="h-3.5 w-3.5" /> WhatsApp Chat
                  </a>
                  <a
                    href="https://facebook.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-blue-500/20 border border-blue-400/40 text-blue-300 text-xs font-bold hover:scale-105 transition-transform"
                  >
                    <Facebook className="h-3.5 w-3.5" /> Facebook
                  </a>
                  <a
                    href="https://youtube.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-500/20 border border-red-400/40 text-red-300 text-xs font-bold hover:scale-105 transition-transform"
                  >
                    <Youtube className="h-3.5 w-3.5" /> Masterclasses
                  </a>
                  <a
                    href="https://linkedin.com"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-sky-500/20 border border-sky-400/40 text-sky-300 text-xs font-bold hover:scale-105 transition-transform"
                  >
                    <Linkedin className="h-3.5 w-3.5" /> LinkedIn
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Shop Spaces Gallery */}
          <div className="relative z-10 mt-8 pt-6 border-t border-white/15">
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h4 className="text-base sm:text-lg font-black text-white font-serif">
                  Our Salon Spaces & Ambience
                </h4>
                <p className="text-xs text-zinc-300 font-normal">
                  Experience the interior beauty, private spa suites & hygiene standards
                </p>
              </div>
              <Link to="/stores" className="text-xs font-bold text-amber-400 hover:underline">
                View 7 Locations →
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3.5">
              {SHOP_IMAGES.map((shop) => (
                <div
                  key={shop.title}
                  onClick={() => setSelectedShopImg(shop)}
                  className="group relative rounded-2xl overflow-hidden aspect-[4/3] bg-zinc-950 border border-white/20 shadow-xs hover:shadow-md cursor-pointer transition-all active:scale-[0.98]"
                >
                  <img
                    src={shop.img}
                    alt={shop.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-2.5">
                    <span className="text-[11px] sm:text-xs font-bold text-white drop-shadow-sm leading-tight">
                      {shop.title}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* End container-x and overlapping sheet */}
        </div>
      </div>

      {/* ============================================================ */}
      {/* DIALOG: Video Story Lightbox                                 */}
      {/* ============================================================ */}
      <Dialog open={videoModalOpen} onOpenChange={setVideoModalOpen}>
        <DialogContent className="max-w-xl p-0 overflow-hidden rounded-2xl bg-stone-950 border-stone-800 text-white">
          <DialogHeader className="p-4 sm:p-5 border-b border-stone-800">
            <DialogTitle className="font-serif text-lg sm:text-xl font-bold flex items-center gap-2">
              <Play className="h-5 w-5 text-[#E5B558] fill-[#E5B558]" />
              The G-Spirit Story & Artistry
            </DialogTitle>
          </DialogHeader>
          <div className="p-4 sm:p-6 space-y-4">
            <div className="relative aspect-video rounded-xl overflow-hidden bg-black border border-white/10 shadow-lg">
              <img
                src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80"
                alt="G-Spirit Interior Film"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                <div className="rounded-full bg-white/20 backdrop-blur-md p-4 border border-white/30">
                  <Play className="h-8 w-8 fill-white text-white translate-x-0.5" />
                </div>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-stone-300 leading-relaxed">
              Step inside G-Spirit Salon: where master European precision cutting meets bespoke Kérastase scalp elixirs,
              crafted uniquely for your individual texture and lifestyle.
            </p>
            <div className="pt-2 flex justify-end">
              <Link
                to="/services"
                onClick={() => setVideoModalOpen(false)}
                className="px-5 py-2 rounded-full bg-gradient-to-r from-[#F0C968] to-[#D4A33B] text-stone-950 font-bold text-xs"
              >
                Explore All Services
              </Link>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* ============================================================ */}
      {/* DIALOG: Shop Image Lightbox                                  */}
      {/* ============================================================ */}
      <Dialog open={!!selectedShopImg} onOpenChange={(open) => !open && setSelectedShopImg(null)}>
        {selectedShopImg && (
          <DialogContent className="max-w-xl p-0 overflow-hidden rounded-2xl bg-zinc-950 border-zinc-800 text-white">
            <div className="relative aspect-[16/10] w-full">
              <img src={selectedShopImg.img} alt={selectedShopImg.title} className="h-full w-full object-cover" />
            </div>
            <div className="p-4 sm:p-6">
              <h3 className="text-lg font-black text-white font-serif">{selectedShopImg.title}</h3>
              <p className="mt-1 text-xs text-zinc-300 font-medium">{selectedShopImg.subtitle}</p>
              <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-3">
                <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
                  <MapPin className="h-3 w-3 text-amber-400" /> Vikhroli & Bandra West Branches
                </span>
                <Link
                  to="/stores"
                  onClick={() => setSelectedShopImg(null)}
                  className="px-3 py-1.5 rounded-full bg-amber-400 text-slate-950 font-black text-xs"
                >
                  Locate Salon
                </Link>
              </div>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}

export default HomePage;

