import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useHeroBanners } from "@/contexts/HeroBannersContext";
import { 
  ChevronRight, 
  ChevronLeft,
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
  Award,
  X,
  Calendar,
  Star,
  ShieldCheck,
  Scissors,
  Droplets,
  ShoppingBag,
  Sparkles,
  MapPin
} from "lucide-react";
import { products } from "../data";
import { ProductCard } from "../components/ProductCard";
import { useStore } from "@/contexts/StoreContext";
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
    img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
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

// High-resolution Salon Spaces
const SALON_SPACES = [
  {
    title: "Styling Arena",
    subtitle: "Italian leather ergonomic chairs, ambient vanity mirrors & daylight illumination",
    img: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1200&q=80",
    icon: Scissors,
  },
  {
    title: "Hydro Spa Lounge",
    subtitle: "Reclining hydro-massage wash beds & soothing aromatherapeutic soundscapes",
    img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=80",
    icon: Droplets,
  },
  {
    title: "VIP Skin Suite",
    subtitle: "Acoustically isolated sanctuary for bespoke hydra therapies & medical peels",
    img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=1200&q=80",
    icon: Flower2,
  },
  {
    title: "Reception & Boutique",
    subtitle: "Full retail showcase of Kérastase, L'Oréal Professionnel & Redken beauty collections",
    img: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?auto=format&fit=crop&w=1200&q=80",
    icon: ShoppingBag,
  },
];
const SHOP_IMAGES = SALON_SPACES;

export function HomePage() {
  const [g, setG] = useState<"Men" | "Women">("Men");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  // Hero Banners from Admin Context (Dynamic with Safe Fallback)
  const { activeBanners: bannersList } = useHeroBanners();

  // Store products from Admin Context (Dynamic with Safe Fallback)
  const { products: storeProducts } = useStore();
  const displayProducts = useMemo(() => {
    const published = storeProducts.filter(p => p.status !== 'draft');
    return published.length > 0 ? published : products;
  }, [storeProducts]);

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
  const baseFeatured = g === "Men" ? FEATURED_MEN_SERVICES : FEATURED_WOMEN_SERVICES;
  const fullCatalog = g === "Men" ? MEN_CATALOG : WOMEN_CATALOG;
  
  const displayedServices = searchQuery.trim()
    ? fullCatalog.filter((s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.tag.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : baseFeatured;

  return (
    <main className="overflow-x-clip">
      {/* ============================================================ */}
      {/* 1. HERO CAMPAIGN BANNER: Sticky Rollover Luxury Header       */}
      {/* ============================================================ */}
      <section className="sticky top-[68px] z-10 w-full overflow-hidden bg-stone-950">
        <div className="relative w-full aspect-[16/10] sm:aspect-[21/9] md:aspect-[24/9] min-h-[340px] sm:min-h-[460px] group select-none">
          {/* Full-bleed Promotional Image */}
          <img
            src={currentBanner.src}
            alt="Salon Promotion"
            className="absolute inset-0 h-full w-full object-cover object-center transition-all duration-700 ease-out"
          />

          {/* Subtle Bottom Vignette Gradient to gently ground pagination dots */}
          <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/60 to-transparent pointer-events-none z-10" />

          {/* Bottom Pagination Dots */}
          {bannersList.length > 1 && (
            <div className="absolute bottom-8 sm:bottom-12 inset-x-0 z-20 flex items-center justify-center gap-2 pointer-events-auto">
              {bannersList.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveBannerIndex(idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`transition-all rounded-full cursor-pointer ${
                    activeBannerIndex === idx
                      ? "w-7 h-2 bg-[#E5B558] shadow-md shadow-amber-500/30"
                      : "w-2 h-2 bg-white/60 hover:bg-white backdrop-blur-xs"
                  }`}
                />
              ))}
            </div>
          )}

          {/* Navigation Chevron Arrows (Previous & Next) */}
          {bannersList.length > 1 && (
            <>
              <button
                onClick={() => setActiveBannerIndex((prev) => (prev - 1 + bannersList.length) % bannersList.length)}
                aria-label="Previous Slide"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-20 grid h-9 w-9 sm:h-11 sm:w-11 place-items-center rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover:opacity-100 active:scale-95 shadow-md"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                onClick={handleNextBanner}
                aria-label="Next Slide"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-20 grid h-9 w-9 sm:h-11 sm:w-11 place-items-center rounded-full bg-black/30 hover:bg-black/60 text-white backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover:opacity-100 active:scale-95 shadow-md"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 2. OVERLAPPING ROUNDED CONTENT SHEET (Rolls Over Hero Image) */}
      {/* ============================================================ */}
      <div className="relative z-20 -mt-6 sm:-mt-10 rounded-t-[32px] sm:rounded-t-[44px] bg-[#FAF8F5] pt-5 sm:pt-7 pb-3 sm:pb-5 shadow-[0_-16px_40px_rgba(0,0,0,0.16)] border-t border-[#EAE4D9]/80">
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

        {/* 2-Column Grid of Service Cards (Minimum text: only service name & price) */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
          {displayedServices.map((s) => (
            <Link
              key={s.id || s.name}
              to={s.to || "/services"}
              className="relative aspect-[4/4.5] sm:aspect-[4/4.2] rounded-2xl overflow-hidden shadow-2xs hover:shadow-lg transition-all active:scale-[0.98] group cursor-pointer border border-[#EAE4D9]/80 bg-stone-950"
            >
              {/* Background Image */}
              <img
                src={s.img}
                alt={s.name}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-106"
              />

              {/* Bottom Details with Dark Gradient Vignette: ONLY service name and price */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent flex flex-col justify-end p-3 sm:p-4 pointer-events-none">
                <div className="font-bold text-white text-xs sm:text-sm leading-snug drop-shadow-xs line-clamp-1">
                  {s.name}
                </div>
                <div className="mt-1 text-[11px] sm:text-xs font-bold text-[#F4CF74] drop-shadow-xs">
                  {s.price}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 4. LARGE CARD: VIEW ALL SERVICES                             */}
      {/* ============================================================ */}
      <section className="mt-4">
        <Link
          to="/services"
          className="group relative block overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/35 bg-[#0D0B09] shadow-md hover:shadow-xl hover:border-[#D4AF37]/60 transition-all duration-300 active:scale-[0.99] cursor-pointer"
        >
          {/* Background Image Container with generous height & 95% visibility */}
          <div className="relative aspect-[16/10] sm:aspect-[21/9] min-h-[220px] sm:min-h-[260px] w-full overflow-hidden">
            <img
              src="/promo-experience.jpg"
              alt="View all services"
              className="absolute inset-0 h-full w-full object-cover object-center opacity-95 transition-transform duration-700 group-hover:scale-105"
              loading="lazy"
            />

            {/* Subtle bottom vignette to support button contrast while keeping 95% image clarity */}
            <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/55 to-transparent pointer-events-none" />

            {/* Inner Vignette / Gold Trim Ring */}
            <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl sm:rounded-3xl pointer-events-none" />

            {/* Button positioned on bottom left corner with 50% transparency and stylish font */}
            <div className="absolute bottom-3.5 left-3.5 sm:bottom-5 sm:left-5 z-10">
              <span className="inline-flex items-center gap-2 px-4.5 sm:px-5 py-2.5 sm:py-3 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/35 hover:border-[#E5B558] text-white hover:text-[#F5D580] font-cinzel font-bold text-xs sm:text-sm tracking-wider shadow-xl transition-all group-hover:scale-105 active:scale-95">
                <span>View all services</span>
                <ArrowRight className="h-4 w-4 text-[#E5B558] transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </Link>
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
            View Store →
          </Link>
        </div>
        <div className="no-scrollbar mt-4 flex gap-3 sm:gap-4 overflow-x-auto pb-2">
          {displayProducts.slice(0, 8).map((p) => (
            <div key={p.id} className="w-[170px] sm:w-[220px] shrink-0">
              <ProductCard p={p} badge />
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/* 7. ABOUT DIRECTOR & LUXURY SALON SPACES                      */}
      {/* ============================================================ */}
      <section className="mt-12 relative">
        {/* Founder & Director Luxury Light Card */}
        <div className="relative overflow-hidden rounded-3xl border border-[#ECE5D8] bg-gradient-to-br from-[#FFFDF9] via-[#FAF6F0] to-[#F5EFEB] p-5 sm:p-7 shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
          {/* Subtle warm salon interior background watermark */}
          <img
            src="https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=1600&q=80"
            alt="G-Spirit Salon Ambiance"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-20 mix-blend-multiply pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF9]/95 via-[#FFFDF9]/85 to-transparent pointer-events-none" />

          <div className="relative z-10">
            {/* Header: Photo + Name & Badges */}
            <div className="flex items-center sm:items-start gap-4 sm:gap-6">
              {/* Profile Photo with Luxury Gold Ring */}
              <div className="shrink-0 relative">
                <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-[#D4A33B] via-[#F8E7BE] to-[#B8872B] shadow-md">
                  <img
                    src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=600&q=80"
                    alt="Tejas K."
                    className="h-full w-full rounded-full object-cover border-2 border-white"
                  />
                </div>
              </div>

              {/* Title & Info */}
              <div className="flex-1 min-w-0">
                <span className="inline-block rounded-md bg-[#FAF2DE] border border-[#E7D09C] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#8C6219] uppercase tracking-wider">
                  FOUNDER & DIRECTOR
                </span>
                <h3 className="mt-1 text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
                  Tejas K.
                </h3>
                <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#A8792F] leading-snug">
                  Salon Director & Creative Hair Specialist
                </p>
                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-600 font-medium">
                  <Award className="h-3.5 w-3.5 text-[#B58536] shrink-0" />
                  <span>12+ Years of Artistry</span>
                </div>
              </div>
            </div>

            {/* Divider */}
            <div className="my-4 h-px bg-gradient-to-r from-amber-300/40 via-amber-200/20 to-transparent" />

            {/* Bio Quote */}
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
              Guided by a decade-long devotion to luxury hair architecture, precision colour science, and personalized scalp
              therapies, Tejas established G-Spirit Salon to deliver an unmatched standard of artistry and hospitality.
            </p>

            {/* Metric Highlights (2x2 Grid) */}
            <div className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3.5">
              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3 sm:p-3.5 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5 text-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight">12+</div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">Years of expertise</div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3 sm:p-3.5 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <Star className="h-5 w-5 text-[#A8792F] fill-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight">4.9 ★</div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">Client rating</div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3 sm:p-3.5 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5 text-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight">7</div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">Salon locations</div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3 sm:p-3.5 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-5 w-5 text-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight">100%</div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">Certified</div>
                </div>
              </div>
            </div>

            {/* Connect with our director Bar */}
            <div className="mt-4 rounded-2xl bg-[#F8F5EE]/90 border border-[#ECE5D8] p-3.5 sm:p-4 shadow-xs">
              <h4 className="font-serif font-semibold text-stone-900 text-sm sm:text-base mb-3">
                Connect with our director
              </h4>
              <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
                {/* Instagram */}
                <a
                  href="https://instagram.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <svg className="w-5 h-5 rounded-md shrink-0" viewBox="0 0 24 24" fill="none">
                    <defs>
                      <linearGradient id="ig-grad-founder" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#f09433" />
                        <stop offset="25%" stopColor="#e6683c" />
                        <stop offset="50%" stopColor="#dc2743" />
                        <stop offset="75%" stopColor="#cc2366" />
                        <stop offset="100%" stopColor="#bc1888" />
                      </linearGradient>
                    </defs>
                    <rect width="24" height="24" rx="6" fill="url(#ig-grad-founder)" />
                    <rect x="5.5" y="5.5" width="13" height="13" rx="3.5" stroke="#fff" strokeWidth="1.5" />
                    <circle cx="12" cy="12" r="3.2" stroke="#fff" strokeWidth="1.5" />
                    <circle cx="15.8" cy="8.2" r="0.9" fill="#fff" />
                  </svg>
                  <span className="text-xs sm:text-sm font-medium text-stone-800">Instagram</span>
                </a>

                <span className="h-4 w-px bg-stone-300" />

                {/* WhatsApp */}
                <a
                  href="https://wa.me/919876543210"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <div className="w-5 h-5 rounded-full bg-[#25D366] flex items-center justify-center text-white shrink-0 shadow-xs">
                    <MessageCircle className="w-3.5 h-3.5 fill-white text-[#25D366]" />
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-stone-800">WhatsApp</span>
                </a>

                <span className="h-4 w-px bg-stone-300" />

                {/* LinkedIn */}
                <a
                  href="https://linkedin.com"
                  target="_blank"
                  rel="noreferrer"
                  className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                >
                  <div className="w-5 h-5 rounded-md bg-[#0A66C2] flex items-center justify-center text-white shrink-0 shadow-xs">
                    <span className="text-[10px] font-black leading-none font-sans">in</span>
                  </div>
                  <span className="text-xs sm:text-sm font-medium text-stone-800">LinkedIn</span>
                </a>

                {/* Action arrow button on right */}
                <button
                  type="button"
                  onClick={() => navigate("/contact")}
                  aria-label="Connect with Director"
                  className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gradient-to-tr from-[#9B6E28] to-[#C99846] flex items-center justify-center text-white shadow-sm hover:scale-105 active:scale-95 transition-all shrink-0 ml-auto"
                >
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Our Salon Spaces Section */}
        <div className="mt-8">
          <div className="flex items-end justify-between mb-3.5">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                Our Salon Spaces
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                Explore our signature experiences
              </p>
            </div>
            <Link
              to="/stores"
              className="text-xs sm:text-sm font-semibold text-[#8C6219] hover:text-[#704E12] flex items-center gap-1 transition-colors group"
            >
              <span>View all</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:gap-4">
            {SALON_SPACES.map((space) => {
              const SpaceIcon = space.icon;
              return (
                <div
                  key={space.title}
                  onClick={() => setSelectedShopImg(space)}
                  className="group rounded-2xl overflow-hidden border border-[#ECE5D8] bg-white shadow-xs hover:shadow-md transition-all cursor-pointer active:scale-[0.99]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    <img
                      src={space.img}
                      alt={space.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="px-3 py-2.5 sm:px-3.5 sm:py-3 flex items-center gap-2 bg-white">
                    <SpaceIcon className="h-4 w-4 text-[#A8792F] shrink-0" />
                    <span className="text-xs sm:text-sm font-medium text-stone-800 truncate">
                      {space.title}
                    </span>
                  </div>
                </div>
              );
            })}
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
          <DialogContent className="max-w-xl p-0 overflow-hidden rounded-2xl bg-[#FCFAF7] border-[#ECE5D8] text-stone-900 shadow-2xl">
            <div className="relative aspect-[16/10] w-full bg-stone-100">
              <img src={selectedShopImg.img} alt={selectedShopImg.title} className="h-full w-full object-cover" />
            </div>
            <div className="p-4 sm:p-6">
              <h3 className="text-lg font-bold text-stone-900 font-serif">{selectedShopImg.title}</h3>
              <p className="mt-1 text-xs sm:text-sm text-stone-600 font-medium">{selectedShopImg.subtitle}</p>
              <div className="mt-4 flex items-center justify-between border-t border-[#ECE5D8] pt-3">
                <span className="text-[11px] sm:text-xs text-stone-500 font-medium flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-[#A8792F]" /> Vikhroli & Bandra West Branches
                </span>
                <Link
                  to="/stores"
                  onClick={() => setSelectedShopImg(null)}
                  className="px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#D4A33B] to-[#B8872B] text-white font-bold text-xs hover:opacity-90 transition-opacity"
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

