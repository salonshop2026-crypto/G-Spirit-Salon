import { useState, useEffect, useMemo, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useHeroBanners } from "@/contexts/HeroBannersContext";
import { useHomepageContent } from "@/contexts/HomepageContentContext";
import { useServices } from "@/contexts/ServicesContext";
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
  MapPin,
  Sparkles,
  Navigation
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
    id: "banner-vip",
    src: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754272/saloniq/public/banners/hero-banner-3.jpg",
    alt: "G-Spirit Saloon - VIP Privilege & Premium Grooming",
    tag: "",
    headline: "",
    subhead: "",
    ctaText: "",
    to: "/services",
  },
  {
    id: "banner-fire",
    src: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754270/saloniq/public/banners/hero-banner-2.jpg",
    alt: "G-Spirit Saloon - Fire Haircut Specialist",
    tag: "",
    headline: "",
    subhead: "",
    ctaText: "",
    to: "/services",
  },
  {
    id: "banner-stylist",
    src: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754265/saloniq/public/banners/hero-banner-1.jpg",
    alt: "G-Spirit Saloon - Haircut & Styling by Gaurav Shinde",
    tag: "",
    headline: "",
    subhead: "",
    ctaText: "",
    to: "/services",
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
    id: "srv-color-full",
    name: "Hair Colour & Balayage",
    subtitle: "Trendy shades, expert application",
    price: "From ₹1,200",
    duration: "90 min",
    tag: "Popular",
    tagType: "popular",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754512/saloniq/public/general/gen_1522337360788-8.jpg",
    to: "/services?selected=srv-color-full&serviceName=Hair%20Colour%20%26%20Balayage&gender=Women",
  },
  {
    id: "srv-styling-ironing",
    name: "Haircut & Styling",
    subtitle: "Precision cut, perfect style",
    price: "From ₹400",
    duration: "45 min",
    tag: "Essential",
    tagType: "essential",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754514/saloniq/public/general/gen_1562322140-8bae.jpg",
    to: "/services?selected=srv-styling-ironing&serviceName=Haircut%20%26%20Styling&gender=Women",
  },
  {
    id: "srv-skin-facial",
    name: "Facial & Skin Care",
    subtitle: "Healthy, glowing skin",
    price: "From ₹800",
    duration: "60 min",
    tag: "Skin Glow",
    tagType: "skinglow",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754516/saloniq/public/general/gen_1570172619644-d.jpg",
    to: "/services?selected=srv-skin-facial&serviceName=Facial%20%26%20Skin%20Care&gender=Women",
  },
  {
    id: "srv-massage-regular-oil",
    name: "Head Massage & Spa",
    subtitle: "Deep relaxation, stress relief",
    price: "From ₹500",
    duration: "30 min",
    tag: "Relax",
    tagType: "relax",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754447/saloniq/public/general/gen_1519823551278-6.jpg",
    to: "/services?selected=srv-massage-regular-oil&serviceName=Head%20Massage%20%26%20Spa&gender=Women",
  },
];

// 4 Primary Featured Service Cards for Men
const FEATURED_MEN_SERVICES: FeaturedServiceItem[] = [
  {
    id: "srv-haircut-men-dry",
    name: "Haircut & Styling",
    subtitle: "Precision cut, perfect style",
    price: "From ₹400",
    duration: "45 min",
    tag: "Popular",
    tagType: "popular",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754518/saloniq/public/general/gen_1622286342621-4.jpg",
    to: "/services?selected=srv-haircut-men-dry&serviceName=Haircut%20%26%20Styling&gender=Men",
  },
  {
    id: "srv-shave-beardshape",
    name: "Beard Sculpt & Trim",
    subtitle: "Razor-sharp lines & hot towel",
    price: "From ₹300",
    duration: "25 min",
    tag: "Essential",
    tagType: "essential",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754520/saloniq/public/general/gen_1621605815971-f.jpg",
    to: "/services?selected=srv-shave-beardshape&serviceName=Beard%20Sculpt%20%26%20Trim&gender=Men",
  },
  {
    id: "srv-cleanup-dtan",
    name: "Men's Detan Facial",
    subtitle: "Deep pore cleanse & detox",
    price: "From ₹750",
    duration: "45 min",
    tag: "Skin Glow",
    tagType: "skinglow",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754522/saloniq/public/general/gen_1540555700478-4.jpg",
    to: "/services?selected=srv-cleanup-dtan&serviceName=Men%27s%20Detan%20Facial&gender=Men",
  },
  {
    id: "srv-massage-regular-oil",
    name: "Head Massage & Spa",
    subtitle: "Deep relaxation, stress relief",
    price: "From ₹500",
    duration: "30 min",
    tag: "Relax",
    tagType: "relax",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754447/saloniq/public/general/gen_1519823551278-6.jpg",
    to: "/services?selected=srv-massage-regular-oil&serviceName=Head%20Massage%20%26%20Spa&gender=Men",
  },
];

// Complete Catalog for Live Search Fallback
const WOMEN_CATALOG = [
  ...FEATURED_WOMEN_SERVICES,
  { id: "w-wash", name: "Hair Wash & Blow Dry", subtitle: "Express volume & shine", price: "From ₹550", duration: "35 min", tag: "Express", tagType: "essential" as const, img: `${IMG}/website/assets/card-l2-wash-female-a7fd5772-800w.webp`, to: "/services?selected=w-wash" },
  { id: "w-kerastase", name: "Kérastase Fusio-Dose", subtitle: "Custom ritual elixir", price: "From ₹2,450", duration: "45 min", tag: "Luxury Ritual", tagType: "popular" as const, img: `${IMG}/website/assets/card-l2-kerastase-female-9efb09cd-800w.webp`, to: "/services?selected=w-kerastase" },
  { id: "w-smooth", name: "Texture & Keratin Smooth", subtitle: "Silky frizz-free finish", price: "From ₹5,500", duration: "120 min", tag: "Signature", tagType: "essential" as const, img: `${IMG}/website/assets/card-l2-texture-female-0cf8ae2d-800w.webp`, to: "/services?selected=w-smooth" },
  { id: "w-hydra", name: "Hydra Deep Cleanse", subtitle: "Nourishing facial glow", price: "From ₹1,300", duration: "60 min", tag: "Skin Glow", tagType: "skinglow" as const, img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754524/saloniq/public/general/gen_1570172619644-d.jpg", to: "/services?selected=w-hydra" },
];

const MEN_CATALOG = [
  ...FEATURED_MEN_SERVICES,
  { id: "m-colour", name: "Men's Colour & Grey Blend", subtitle: "Natural undetectable coverage", price: "From ₹1,200", duration: "40 min", tag: "Popular", tagType: "popular" as const, img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754526/saloniq/public/general/gen_1503951914875-4.jpg", to: "/services?selected=m-colour" },
  { id: "m-scalp", name: "Scalp Therapy Anti-Dandruff", subtitle: "Clinical tea-tree treatment", price: "From ₹1,400", duration: "45 min", tag: "Clinical Care", tagType: "essential" as const, img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754528/saloniq/public/general/gen_1582095133179-b.jpg", to: "/services?selected=m-scalp" },
  { id: "m-beardspa", name: "Royal Beard Spa", subtitle: "Hydration & aromatic balm", price: "From ₹750", duration: "30 min", tag: "Relax", tagType: "relax" as const, img: "https://images.unsplash.com/photo-1507081323647-4d2504a4b919?auto=format&fit=crop&w=600&q=80", to: "/services?selected=m-beardspa" },
];

// High-resolution Salon Spaces
const SALON_SPACES = [
  {
    title: "Styling Arena",
    subtitle: "Ergonomic hydraulic chairs, ambient vanity mirrors & daylight illumination",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754364/saloniq/public/spaces/styling-arena.jpg",
    icon: Scissors,
  },
  {
    title: "Executive Floor",
    subtitle: "Spacious styling stations, professional styling trolleys & air-conditioned lounge",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754360/saloniq/public/spaces/salon-floor.jpg",
    icon: Droplets,
  },
  {
    title: "Storefront & Entrance",
    subtitle: "Signature G-Spirit facade, glass entrance & welcoming reception lounge",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754359/saloniq/public/spaces/salon-entrance.jpg",
    icon: Crown,
  },
  {
    title: "Honors & Boutique",
    subtitle: "Prestigious industry awards, sacred blessing shrine & professional product showcase",
    img: "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754362/saloniq/public/spaces/salon-reception.jpg",
    icon: Award,
  },
];
const SHOP_IMAGES = SALON_SPACES;

export function HomePage() {
  const [g, setG] = useState<"Men" | "Women">("Men");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  // Hero Banners from Admin Context (Dynamic with Safe Fallback)
  const { activeBanners: bannersList } = useHeroBanners();

  // Homepage Content from Admin Context (Director, Promotional Marquee, Salon Spaces)
  const {
    director,
    activePromotionalBanners,
    activeSalonSpaces,
    activeShopsCount,
  } = useHomepageContent();

  const resolveSpaceIcon = (iconName?: string) => {
    switch (iconName?.toLowerCase()) {
      case 'droplets': return Droplets;
      case 'crown': return Crown;
      case 'award': return Award;
      case 'star': return Star;
      case 'heart': return Heart;
      case 'mappin': return MapPin;
      case 'sparkles': return Sparkles;
      case 'scissors':
      default:
        return Scissors;
    }
  };

  const dynamicSalonSpaces = useMemo(() => {
    if (activeSalonSpaces && activeSalonSpaces.length > 0) {
      return activeSalonSpaces.map((s) => ({
        id: s.id,
        title: s.title,
        subtitle: s.subtitle,
        img: s.imageUrl,
        icon: resolveSpaceIcon(s.iconName),
      }));
    }
    return SALON_SPACES;
  }, [activeSalonSpaces]);

  // Store products & orders from Admin Context (Data-driven sales ranking)
  const { products: storeProducts, orders } = useStore();
  const displayProducts = useMemo(() => {
    const published = storeProducts.filter(p => p.status !== 'draft');
    return published.length > 0 ? published : products;
  }, [storeProducts]);

  // Bestsellers Sales Ranking Engine (Issue 2A)
  // Ranks products by confirmed completed orders (units sold -> revenue -> order count)
  const bestsellerProducts = useMemo(() => {
    // 1. Eligible orders: confirmed & completed status and completed payment
    const eligibleOrders = (orders || []).filter(
      (o) => o.orderStatus === 'completed' && o.paymentStatus === 'completed'
    );

    // 2. Sales aggregation per product ID
    const salesStats = new Map<string, { unitsSold: number; revenue: number; orderCount: number }>();
    eligibleOrders.forEach((order) => {
      const uniqueProductsInOrder = new Set<string>();
      (order.items || []).forEach((item) => {
        if (!item.productId) return;
        const current = salesStats.get(item.productId) || { unitsSold: 0, revenue: 0, orderCount: 0 };
        current.unitsSold += Number(item.quantity) || 1;
        current.revenue += (Number(item.price) || 0) * (Number(item.quantity) || 1);
        if (!uniqueProductsInOrder.has(item.productId)) {
          current.orderCount += 1;
          uniqueProductsInOrder.add(item.productId);
        }
        salesStats.set(item.productId, current);
      });
    });

    // 3. Pool of active, published products (non-draft)
    const activeProducts = storeProducts.filter((p) => p.status !== 'draft');
    const catalogPool = activeProducts.length > 0 ? activeProducts : products;

    // 4. Products with verified sales ranked by volume -> revenue -> order count
    const productsWithSales = catalogPool
      .filter((p) => salesStats.has(p.id) && (salesStats.get(p.id)?.unitsSold || 0) > 0)
      .sort((a, b) => {
        const statsA = salesStats.get(a.id)!;
        const statsB = salesStats.get(b.id)!;
        if (statsB.unitsSold !== statsA.unitsSold) return statsB.unitsSold - statsA.unitsSold;
        if (statsB.revenue !== statsA.revenue) return statsB.revenue - statsA.revenue;
        return statsB.orderCount - statsA.orderCount;
      });

    // 5. If fewer than 4 have sales, backfill with active, in-stock catalog products
    if (productsWithSales.length < 4) {
      const soldIds = new Set(productsWithSales.map((p) => p.id));
      const remainingCandidates = catalogPool
        .filter((p) => !soldIds.has(p.id) && (!('status' in p) || (p as { status?: string }).status === 'active'))
        .sort((a, b) => {
          const stockA = 'stock' in a && typeof (a as { stock?: number }).stock === 'number' ? (a as { stock: number }).stock : 10;
          const stockB = 'stock' in b && typeof (b as { stock?: number }).stock === 'number' ? (b as { stock: number }).stock : 10;
          return stockB - stockA;
        });

      const backfilled = [...productsWithSales, ...remainingCandidates];
      if (backfilled.length >= 4) return backfilled.slice(0, 4);

      // Ultimate fallback if active in-stock pool is small
      const allOthers = catalogPool.filter((p) => !soldIds.has(p.id));
      return [...productsWithSales, ...allOthers].slice(0, 4);
    }

    return productsWithSales.slice(0, 4);
  }, [storeProducts, orders]);

  // Live salon services from ServicesContext (reconciled against Tanmay Surse Hair.pdf)
  const { services: liveServices, catalogError } = useServices();

  const dynamicGenderCatalog = useMemo<FeaturedServiceItem[]>(() => {
    const active = liveServices.filter(s => s.isActive !== false);
    const forGender = active.filter(s => {
      const gen = s.genderApplicable || 'Unisex';
      return gen === g || gen === 'Unisex';
    });

    const sorted = [...forGender].sort((a, b) => {
      const orderA = a.displayOrder ?? 0;
      const orderB = b.displayOrder ?? 0;
      if (orderA !== orderB) return orderA - orderB;
      return a.name.localeCompare(b.name);
    });

    return sorted.map(s => {
      let priceFormatted = `₹${s.price.toLocaleString('en-IN')}`;
      if (s.priceType === 'range' && s.priceMax) {
        priceFormatted = `₹${s.price.toLocaleString('en-IN')} – ₹${s.priceMax.toLocaleString('en-IN')}`;
      } else if (s.priceType === 'starting') {
        priceFormatted = `From ₹${s.price.toLocaleString('en-IN')}`;
      } else if (s.priceType === 'tiered' && s.priceMax) {
        priceFormatted = `₹${s.price} – ₹${s.priceMax}`;
      }

      const tagType: 'popular' | 'essential' | 'skinglow' | 'relax' =
        s.badge?.toLowerCase() === 'popular' ? 'popular' :
        s.badge?.toLowerCase() === 'trending' ? 'popular' :
        s.badge?.toLowerCase() === 'essential' ? 'essential' :
        s.badge?.toLowerCase() === 'relax' ? 'relax' : 'popular';

      return {
        id: s.id,
        name: s.name,
        subtitle: s.description || s.category,
        price: priceFormatted,
        duration: `${s.duration} min`,
        tag: s.badge || (s.isFeatured ? 'Featured' : s.category),
        tagType,
        img: s.imageUrl || 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754410/saloniq/public/general/gen_1560869713-7d0a.jpg',
        to: `/services?selected=${encodeURIComponent(s.id)}&serviceName=${encodeURIComponent(s.name)}&gender=${encodeURIComponent(g)}`,
      };
    });
  }, [liveServices, g]);

  const [activeBannerIndex, setActiveBannerIndex] = useState(0);

  // Modal states
  const [selectedShopImg, setSelectedShopImg] = useState<{ title: string; subtitle: string; img: string } | null>(null);
  const [videoModalOpen, setVideoModalOpen] = useState(false);

  // Founder Section: Showcase Train Animation (activates when scrolled into view)
  const trainRef = useRef<HTMLDivElement>(null);
  const [trainInView, setTrainInView] = useState(false);

  useEffect(() => {
    const el = trainRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTrainInView(true);
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Hero Carousel Touch Swiping & Autoplay Management
  const heroTouchStartX = useRef<number | null>(null);
  const heroTouchStartY = useRef<number | null>(null);
  const heroAutoplayTimerRef = useRef<NodeJS.Timeout | null>(null);

  const resetHeroAutoplay = () => {
    if (heroAutoplayTimerRef.current) clearInterval(heroAutoplayTimerRef.current);
    if (bannersList.length > 1) {
      heroAutoplayTimerRef.current = setInterval(() => {
        setActiveBannerIndex((prev) => (prev + 1) % bannersList.length);
      }, 5000);
    }
  };

  // Auto-slide Hero Banners (Preserved 5s feature)
  useEffect(() => {
    if (bannersList.length <= 1) return;
    heroAutoplayTimerRef.current = setInterval(() => {
      setActiveBannerIndex((prev) => (prev + 1) % bannersList.length);
    }, 5000);
    return () => {
      if (heroAutoplayTimerRef.current) clearInterval(heroAutoplayTimerRef.current);
    };
  }, [bannersList.length]);

  const handleNextBanner = () => {
    setActiveBannerIndex((prev) => (prev + 1) % bannersList.length);
    resetHeroAutoplay();
  };

  const handlePrevBanner = () => {
    setActiveBannerIndex((prev) => (prev - 1 + bannersList.length) % bannersList.length);
    resetHeroAutoplay();
  };

  const handleHeroTouchStart = (e: React.TouchEvent) => {
    heroTouchStartX.current = e.touches[0].clientX;
    heroTouchStartY.current = e.touches[0].clientY;
  };

  const handleHeroTouchEnd = (e: React.TouchEvent) => {
    if (heroTouchStartX.current === null || heroTouchStartY.current === null) return;
    const endX = e.changedTouches[0].clientX;
    const endY = e.changedTouches[0].clientY;
    const diffX = heroTouchStartX.current - endX;
    const diffY = heroTouchStartY.current - endY;

    // Minimum swipe threshold of 45px, predominantly horizontal
    if (Math.abs(diffX) > 45 && Math.abs(diffX) > Math.abs(diffY)) {
      if (diffX > 0) {
        // Swiped Left -> Next Slide
        handleNextBanner();
      } else {
        // Swiped Right -> Previous Slide
        handlePrevBanner();
      }
    }
    heroTouchStartX.current = null;
    heroTouchStartY.current = null;
  };

  const currentBanner = bannersList[activeBannerIndex] || bannersList[0];
  const bannerMeta = DEFAULT_BANNERS[activeBannerIndex % DEFAULT_BANNERS.length];
  const headline = currentBanner.headline !== undefined ? currentBanner.headline : (bannerMeta?.headline ?? "");
  const subhead = currentBanner.subtitle !== undefined ? currentBanner.subtitle : (currentBanner.subhead !== undefined ? currentBanner.subhead : (bannerMeta?.subhead ?? ""));
  const tag = currentBanner.tag !== undefined ? currentBanner.tag : (bannerMeta?.tag ?? "");
  const ctaText = currentBanner.ctaText || bannerMeta?.ctaText || "Book Experience";

  // Services filtering from verified catalog
  const fallbackFeatured = g === "Men" ? FEATURED_MEN_SERVICES : FEATURED_WOMEN_SERVICES;
  const baseFeatured = dynamicGenderCatalog.length >= 4
    ? dynamicGenderCatalog.slice(0, 4)
    : (dynamicGenderCatalog.length > 0 ? dynamicGenderCatalog : fallbackFeatured);

  const displayedServices = searchQuery.trim()
    ? dynamicGenderCatalog.filter((s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.tag.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : baseFeatured;

  // Sub-renderers to keep code DRY across Mobile Sticky Rollover and Desktop 2-Column Grid
  const renderHeroBanner = (isDesktop: boolean) => (
    <section
      className={
        isDesktop
          ? "w-full overflow-hidden bg-stone-950 rounded-3xl border border-[#ECE5D8] shadow-md h-[520px] xl:h-[540px] flex flex-col relative group select-none"
          : "w-full overflow-hidden bg-stone-950 flex flex-col relative group select-none"
      }
    >
      <div
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
        className={
          isDesktop
            ? "relative w-full h-full flex-1 overflow-hidden"
            : "relative w-full aspect-[9/10] sm:aspect-[21/9] min-h-[350px] max-h-[460px] sm:min-h-[420px] sm:max-h-none overflow-hidden touch-pan-y"
        }
      >
        {/* Full-bleed Promotional Image (Non-navigational per Issue 5) */}
        <div className="block w-full h-full relative select-none">
          <img
            src={currentBanner.src}
            alt="G-Spirit Saloon Banner"
            className="h-full w-full object-cover object-[center_24%] transition-all duration-700 ease-out group-hover:scale-103"
          />
        </div>

        {/* Carousel Slide Indicators */}
        {bannersList.length > 1 && (
          <div className="absolute bottom-3 sm:bottom-4 inset-x-0 z-20 flex items-center justify-center gap-1.5 pointer-events-auto">
            {bannersList.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setActiveBannerIndex(idx);
                  resetHeroAutoplay();
                }}
                aria-label={`Go to slide ${idx + 1}`}
                className={`transition-all rounded-full cursor-pointer shadow-xs ${
                  activeBannerIndex === idx
                    ? "w-6 h-2 bg-[#E5B558] shadow-md shadow-amber-500/50"
                    : "w-2 h-2 bg-white/70 hover:bg-white backdrop-blur-xs"
                }`}
              />
            ))}
          </div>
        )}

        {/* Navigation Arrows (Desktop Hover) */}
        {bannersList.length > 1 && (
          <>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handlePrevBanner();
              }}
              aria-label="Previous Slide"
              className="absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 z-20 grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover:opacity-100 active:scale-95 shadow-md cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                handleNextBanner();
              }}
              aria-label="Next Slide"
              className="absolute right-3 sm:right-4 top-1/2 -translate-y-1/2 z-20 grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-md border border-white/20 transition-all opacity-0 group-hover:opacity-100 active:scale-95 shadow-md cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>
    </section>
  );

  const renderBookAService = (isDesktop: boolean) => (
    <div
      className={
        isDesktop
          ? "rounded-3xl bg-white/95 backdrop-blur-xs p-5 xl:p-6 pb-5 shadow-md border border-[#ECE5D8] flex flex-col justify-between h-[520px] xl:h-[540px]"
          : "container-x flex flex-col justify-between"
      }
    >
      <div className="flex flex-col h-full justify-between">
        {/* Header Row: Title & Subtext on Left, Men/Women Pill on Right */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-[#ECE5D8]/80">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-serif text-xl sm:text-2xl lg:text-[22px] xl:text-2xl font-bold text-stone-900 tracking-tight">
                  Book a Service
                </h2>
                <Link
                  to="/services"
                  className="text-xs font-bold text-[#B38328] hover:text-[#916517] flex items-center gap-1 group ml-1"
                >
                  <span>View All</span>
                  <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 mt-0.5">
                Choose from our master services and let us bring out your best look.
              </p>
            </div>

            {/* Segmented Gender Switcher Pill */}
            <div className="flex rounded-full bg-[#F6F3ED] p-1 border border-[#E7DFD1] shadow-inner w-full sm:w-auto shrink-0">
              <button
                type="button"
                onClick={() => setG("Men")}
                className={`flex-1 sm:flex-initial rounded-full px-4 sm:px-5 py-2 sm:py-1.5 flex items-center justify-center gap-1.5 text-xs font-bold transition-all duration-300 cursor-pointer ${
                  g === "Men"
                    ? "bg-[linear-gradient(90deg,#F03853_0%,#E85B88_28%,#9360E4_68%,#4E7EE3_100%)] text-white shadow-sm"
                    : "text-stone-400 hover:text-stone-700 font-semibold"
                }`}
              >
                <span className={`text-sm leading-none ${g === "Men" ? "text-white" : "text-stone-400"}`}>♂</span>
                <span>Men</span>
              </button>
              <button
                type="button"
                onClick={() => setG("Women")}
                className={`flex-1 sm:flex-initial rounded-full px-4 sm:px-5 py-2 sm:py-1.5 flex items-center justify-center gap-1.5 text-xs font-bold transition-all duration-300 cursor-pointer ${
                  g === "Women"
                    ? "bg-[linear-gradient(90deg,#F03853_0%,#E85B88_28%,#9360E4_68%,#4E7EE3_100%)] text-white shadow-sm"
                    : "text-stone-400 hover:text-stone-700 font-semibold"
                }`}
              >
                <span className={`text-sm leading-none ${g === "Women" ? "text-white" : "text-stone-400"}`}>♀</span>
                <span>Women</span>
              </button>
            </div>
          </div>

          {/* Compact Search Bar */}
          {catalogError && (
            <div role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-semibold text-red-700">
              {catalogError} Public booking is temporarily unavailable.
            </div>
          )}
          <div className="relative mt-2.5 sm:mt-3">
            <div className="flex items-center gap-2.5 w-full bg-white lg:bg-[#FAF8F5] rounded-full border border-[#EAE4D9] px-3.5 py-2 shadow-2xs focus-within:border-[#D4A33B] focus-within:ring-2 focus-within:ring-[#D4A33B]/20 transition-all">
              <Search className="h-4 w-4 text-stone-400 shrink-0" />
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
                  className="text-stone-400 hover:text-stone-700 p-0.5 cursor-pointer"
                  title="Clear search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              ) : null}
              <button
                onClick={() => navigate("/services")}
                aria-label="Filter Services"
                className="text-stone-800 hover:text-stone-950 shrink-0 p-0.5 cursor-pointer"
              >
                <SlidersHorizontal className="h-4 w-4 text-stone-800" />
              </button>
            </div>
          </div>
        </div>

        {/* 2x2 Grid of Service Cards */}
        <section className="mt-2.5 sm:mt-3 flex-1 flex flex-col justify-between">
          {displayedServices.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-2xl border border-[#EAE4D9] text-xs text-stone-500">
              No services found matching "{searchQuery}".
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3.5 flex-1">
              {displayedServices.slice(0, 4).map((s) => {
                const targetUrl = s.to && s.to.startsWith("/services") && s.to.includes("?")
                  ? s.to
                  : `/services?selected=${encodeURIComponent(s.id)}&serviceName=${encodeURIComponent(s.name)}&gender=${encodeURIComponent(g)}`;

                return (
                  <Link
                    key={s.id || s.name}
                    to={targetUrl}
                    state={{ selectedServiceId: s.id, serviceName: s.name, gender: g }}
                    className="relative h-[142px] sm:h-[155px] lg:h-auto lg:aspect-auto rounded-2xl overflow-hidden shadow-2xs hover:shadow-md hover:border-[#D4AF37]/60 transition-all active:scale-[0.98] group cursor-pointer border border-[#EAE4D9]/80 bg-stone-950 flex flex-col justify-end"
                  >
                    <img
                      src={s.img}
                      alt={s.name}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-106"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />
                    <div className="relative z-10 p-2.5 sm:p-3 flex items-end justify-between pointer-events-none">
                      <div className="min-w-0 pr-1">
                        <div className="font-bold text-white text-xs sm:text-sm leading-snug drop-shadow-xs line-clamp-2">
                          {s.name}
                        </div>
                        <div className="mt-0.5 text-[11px] sm:text-xs font-bold text-[#F4CF74] drop-shadow-xs">
                          {s.price}
                        </div>
                      </div>
                      <span className="shrink-0 w-6 h-6 rounded-full bg-white/20 backdrop-blur-xs flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <ArrowRight className="h-3 w-3 text-[#F4CF74]" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );

  const renderViewAllCard = (isDesktop: boolean) => (
    <div className={isDesktop ? "flex flex-col" : "container-x"}>
      <section className={isDesktop ? "h-[450px] xl:h-[470px] flex flex-col" : "flex flex-col"}>
        <Link
          to="/services"
          aria-label="View All Services - Men's Grooming"
          className="group relative block overflow-hidden rounded-2xl sm:rounded-3xl border border-[#D4AF37]/35 bg-[#0D0B09] shadow-md hover:shadow-xl hover:border-[#D4AF37]/60 transition-all duration-300 active:scale-[0.99] cursor-pointer h-full flex flex-col"
        >
          <div className="relative w-full h-full aspect-[16/7.5] sm:aspect-[16/8] lg:aspect-auto flex-1 min-h-[145px] sm:min-h-[175px] max-h-[185px] sm:max-h-none lg:max-h-none lg:min-h-0 overflow-hidden">
            <img
              src="https://res.cloudinary.com/wnxreq2w/image/upload/v1792754292/saloniq/public/showcase/mens-services-showcase.jpg"
              alt="G-Spirit Men's Salon Services - Haircuts, Beard Styling, Shaving & Hair Styling"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
              loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-transparent pointer-events-none z-10" />
            <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl sm:rounded-3xl pointer-events-none z-10" />
            <div className="absolute bottom-3 left-3 sm:bottom-4 sm:left-4 lg:bottom-5 lg:left-5 z-20 pointer-events-auto">
              <span className="inline-flex items-center gap-2 px-3.5 sm:px-5 py-1.5 sm:py-2.5 rounded-full bg-black/75 hover:bg-black/95 backdrop-blur-md border border-[#E5B558]/80 text-[#F5D580] hover:text-white font-cinzel font-bold text-[11px] sm:text-sm tracking-wider shadow-xl transition-all group-hover:scale-105 active:scale-95">
                <span>View All Services</span>
                <ArrowRight className="h-3 w-3 sm:h-4 sm:w-4 text-[#E5B558] transition-transform group-hover:translate-x-1" />
              </span>
            </div>
          </div>
        </Link>
      </section>
    </div>
  );

  const renderBestsellers = (isDesktop: boolean) => (
    <div className={isDesktop ? "flex flex-col" : "container-x"}>
      <section className="rounded-2xl sm:rounded-3xl border border-[#ECE5D8] bg-white/95 backdrop-blur-xs p-3.5 sm:p-4 lg:p-4.5 shadow-md flex flex-col justify-between lg:h-[450px] xl:h-[470px] overflow-hidden">
        <div className="flex items-center justify-between pb-2 border-b border-[#ECE5D8]/80 shrink-0">
          <div>
            <h2 className="font-serif text-lg sm:text-xl font-bold tracking-tight text-stone-900">
              Bestsellers in Store
            </h2>
            <p className="text-[10px] sm:text-xs text-stone-500 mt-0.5">
              Salon-grade hair care, styling & skin essentials
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-bold text-[#B38328] hover:text-[#916517] flex items-center gap-1 group"
          >
            <span>View Store</span>
            <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        {/* 2x2 Grid of Compact Product Cards (Ranked by Sales) */}
        <div className="grid grid-cols-2 gap-2 sm:gap-2.5 mt-2 flex-1">
          {bestsellerProducts.map((p) => (
            <ProductCard key={p.id} p={p} variant="compact" />
          ))}
        </div>
      </section>
    </div>
  );

  return (
    <main className="overflow-x-clip">
      {/* ========================================================================= */}
      {/* 1. MOBILE EXPERIENCE (< 1024px): Sticky Hero & Rollover Content Sheet     */}
      {/* ========================================================================= */}
      <div className="block lg:hidden">
        {/* Sticky Full-Bleed Hero Carousel: Remains pinned beneath the header as page scrolls */}
        <div className="sticky top-[68px] z-0 w-full">
          {renderHeroBanner(false)}
        </div>

        {/* Rollover Rounded Sheet that smoothly glides up over the hero upon scroll */}
        <div className="relative z-10 -mt-7 sm:-mt-9 rounded-t-[32px] sm:rounded-t-[44px] bg-[#FAF8F5] pt-5 sm:pt-6 pb-2 shadow-[0_-16px_40px_rgba(0,0,0,0.16)] border-t border-[#EAE4D9]/80">
          <div className="space-y-6">
            {renderBookAService(false)}
            {renderViewAllCard(false)}
            {renderBestsellers(false)}
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* 2. DESKTOP EXPERIENCE (>= 1024px): Two-Column Studio Layout               */}
      {/* ========================================================================= */}
      <div className="hidden lg:block lg:container-x lg:pt-6 xl:pt-8">
        <div className="grid grid-cols-2 gap-6 lg:gap-7 xl:gap-8 items-stretch">
          {/* Row 1 Left: Hero */}
          <div className="flex flex-col">
            {renderHeroBanner(true)}
          </div>
          {/* Row 1 Right: Book a Service */}
          <div className="flex flex-col">
            {renderBookAService(true)}
          </div>
          {/* Row 2 Left: Bestsellers */}
          <div className="flex flex-col">
            {renderBestsellers(true)}
          </div>
          {/* Row 2 Right: View All Services */}
          <div className="flex flex-col">
            {renderViewAllCard(true)}
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* 2. REMAINING HOMEPAGE SECTIONS (In full-width container-x)   */}
      {/* ============================================================ */}
      <div className="container-x">
        {/* ============================================================ */}
        {/* 5. BENEFITS AND TRUST INDICATORS ROW                          */}
        {/* ============================================================ */}
        <section className="mt-8 lg:mt-12 rounded-2xl sm:rounded-3xl border border-[#EAE4D9] py-5 sm:py-7 lg:py-8 bg-[#FAF7F2]/80 shadow-2xs">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-y md:divide-y-0 md:divide-x divide-[#E5DEC3] gap-y-4 md:gap-y-0">
            {/* 1. Premium Products */}
            <div className="flex flex-col items-center text-center px-3 sm:px-4">
              <Gem className="h-6 w-6 sm:h-7 sm:w-7 text-[#A47622] mb-2 stroke-[1.6]" />
              <span className="text-xs sm:text-sm font-semibold text-stone-800 leading-snug">
                Premium Products
              </span>
              <span className="hidden sm:block text-[11px] text-stone-500 mt-0.5">
                Authentic luxury brands & formulations
              </span>
            </div>

            {/* 2. Expert Stylists */}
            <div className="flex flex-col items-center text-center px-3 sm:px-4">
              <Users className="h-6 w-6 sm:h-7 sm:w-7 text-[#A47622] mb-2 stroke-[1.6]" />
              <span className="text-xs sm:text-sm font-semibold text-stone-800 leading-snug">
                Expert Stylists
              </span>
              <span className="hidden sm:block text-[11px] text-stone-500 mt-0.5">
                Certified master artists & colourists
              </span>
            </div>

            {/* 3. Hygienic & Safe */}
            <div className="flex flex-col items-center text-center px-3 sm:px-4 pt-4 md:pt-0">
              <Flower2 className="h-6 w-6 sm:h-7 sm:w-7 text-[#A47622] mb-2 stroke-[1.6]" />
              <span className="text-xs sm:text-sm font-semibold text-stone-800 leading-snug">
                Hygienic & Safe
              </span>
              <span className="hidden sm:block text-[11px] text-stone-500 mt-0.5">
                Single-use kits & sterilized tools
              </span>
            </div>

            {/* 4. Personalised Consultation */}
            <div className="flex flex-col items-center text-center px-3 sm:px-4 pt-4 md:pt-0">
              <Heart className="h-6 w-6 sm:h-7 sm:w-7 text-[#A47622] mb-2 stroke-[1.6]" />
              <span className="text-xs sm:text-sm font-semibold text-stone-800 leading-snug">
                Personalised Care
              </span>
              <span className="hidden sm:block text-[11px] text-stone-500 mt-0.5">
                Bespoke pre-service consultations
              </span>
            </div>
          </div>
        </section>

        {/* ============================================================ */}
        {/* 7. ABOUT DIRECTOR & LUXURY SALON SPACES                      */}
        {/* ============================================================ */}
      <section className="mt-12 lg:mt-16 relative">
        {/* Founder & Director Luxury Light Card */}
        <div className="relative overflow-hidden rounded-2xl sm:rounded-3xl border border-[#ECE5D8] bg-gradient-to-br from-[#FFFDF9] via-[#FAF6F0] to-[#F5EFEB] px-2.5 sm:px-6 lg:px-8 pt-4 sm:pt-7 pb-0 shadow-[0_8px_30px_rgba(0,0,0,0.03)]">
          {/* Subtle warm salon interior background watermark */}
          <img
            src="https://res.cloudinary.com/wnxreq2w/image/upload/v1792754532/saloniq/public/general/gen_1560066984-138d.jpg"
            alt="G-Spirit Salon Ambiance"
            className="absolute inset-0 h-full w-full object-cover object-right opacity-20 mix-blend-multiply pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFDF9]/95 via-[#FFFDF9]/85 to-transparent pointer-events-none" />

          <div className="relative z-10 lg:grid lg:grid-cols-12 lg:gap-10 lg:items-center">
            {/* Left Column (lg:col-span-7): Director Header, Bio & Social */}
            <div className="lg:col-span-7">
              <div className="flex items-center sm:items-start gap-4 sm:gap-6">
                {/* Profile Photo with Luxury Gold Ring */}
                <div className="shrink-0 relative">
                  <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-1 bg-gradient-to-tr from-[#D4A33B] via-[#F8E7BE] to-[#B8872B] shadow-md overflow-hidden flex items-center justify-center">
                    <img
                      src={director.photoUrl}
                      alt={director.directorName}
                      className="h-full w-full rounded-full object-cover scale-[1.06]"
                    />
                  </div>
                </div>

                {/* Title & Info */}
                <div className="flex-1 min-w-0">
                  <span className="inline-block rounded-md bg-[#FAF2DE] border border-[#E7D09C] px-2.5 py-0.5 text-[10px] sm:text-[11px] font-bold text-[#8C6219] uppercase tracking-wider">
                    {director.tag || 'FOUNDER & DIRECTOR'}
                  </span>
                  <h3 className="mt-1 text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight leading-tight">
                    {director.directorName}
                  </h3>
                  <p className="mt-0.5 text-xs sm:text-sm font-semibold text-[#A8792F] leading-snug">
                    {director.designation}
                  </p>
                  <div className="mt-1.5 flex items-center gap-1.5 text-xs text-stone-600 font-medium">
                    <Award className="h-3.5 w-3.5 text-[#B58536] shrink-0" />
                    <span>{director.experienceLabel}</span>
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="my-4 lg:my-5 h-px bg-gradient-to-r from-amber-300/40 via-amber-200/20 to-transparent" />

              {/* Bio Quote */}
              <p className="text-xs sm:text-sm text-stone-600 leading-relaxed font-normal">
                {director.bio}
              </p>

              {/* Connect with our director Bar */}
              <div className="mt-5 rounded-2xl bg-[#F8F5EE]/90 border border-[#ECE5D8] p-3.5 sm:p-4 shadow-xs">
                <h4 className="font-serif font-semibold text-stone-900 text-xs sm:text-sm mb-3">
                  Connect with our director
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3">
                  {/* WhatsApp */}
                  <a
                    href={director.whatsappUrl || 'https://wa.me/918408018194'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                    title={`WhatsApp: ${director.whatsappUrl}`}
                  >
                    <div className="w-4 h-4 rounded-full bg-[#25D366] flex items-center justify-center text-white shrink-0 shadow-xs">
                      <MessageCircle className="w-2.5 h-2.5 fill-white text-[#25D366]" />
                    </div>
                    <span className="text-xs font-medium text-stone-800">WhatsApp</span>
                  </a>

                  {/* Instagram */}
                  <a
                    href={director.instagramUrl || 'https://www.instagram.com/g_spirit_unisex_salon_?vrfl=YjlqYW9vZXc1dnA1'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                    title="Instagram Profile"
                  >
                    <svg className="w-4 h-4 rounded-md shrink-0" viewBox="0 0 24 24" fill="none">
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
                    <span className="text-xs font-medium text-stone-800">Instagram</span>
                  </a>

                  {/* Facebook */}
                  <a
                    href={director.facebookUrl || 'https://www.facebook.com/share/1Dvy9FmXJs/'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                    title="Facebook Page"
                  >
                    <svg className="w-4 h-4 rounded-full shrink-0" viewBox="0 0 24 24" fill="none">
                      <circle cx="12" cy="12" r="12" fill="#1877F2" />
                      <path d="M15.5 12H13V20H9.7V12H8V9.2H9.7V7.2C9.7 5.7 10.6 4 13.5 4H15.8V6.7H14.1C13.4 6.7 13 7.1 13 7.8V9.2H15.8L15.5 12Z" fill="white" />
                    </svg>
                    <span className="text-xs font-medium text-stone-800">Facebook</span>
                  </a>

                  {/* YouTube */}
                  <a
                    href={director.youtubeUrl || 'https://youtube.com/@gspiritunisexsalon1737?si=35YObzzTzMtbh4-0'}
                    target="_blank"
                    rel="noreferrer"
                    className="flex items-center gap-1.5 hover:opacity-80 transition-opacity"
                    title="YouTube Channel"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none">
                      <rect width="24" height="24" rx="5" fill="#FF0000" />
                      <path d="M10 8.5L16 12L10 15.5V8.5Z" fill="white" />
                    </svg>
                    <span className="text-xs font-medium text-stone-800">YouTube</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Right Column (lg:col-span-5): Metric Highlights (2x2 Grid) */}
            <div className="mt-5 lg:mt-0 grid grid-cols-2 gap-3 sm:gap-4 lg:col-span-5">
              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3.5 sm:p-4 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <Calendar className="h-5 w-5 text-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight">
                    {director.statExperienceValue}
                  </div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">
                    {director.statExperienceLabel}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3.5 sm:p-4 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <Star className="h-5 w-5 text-[#A8792F] fill-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight flex items-center gap-1">
                    <span>{director.statRatingValue}</span>
                    <Star className="h-4 w-4 fill-[#9A6F1A] text-[#9A6F1A]" />
                  </div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">
                    {director.statRatingLabel}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3.5 sm:p-4 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <MapPin className="h-5 w-5 text-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight">
                    {director.statLocationsValue || activeShopsCount}
                  </div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">
                    {director.statLocationsLabel}
                  </div>
                </div>
              </div>

              <div className="rounded-2xl bg-white/95 border border-[#ECE5D8] p-3.5 sm:p-4 shadow-xs flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#FAF5EB] border border-[#EFE5D3] flex items-center justify-center shrink-0">
                  <ShieldCheck className="h-5 w-5 text-[#A8792F]" />
                </div>
                <div>
                  <div className="font-serif font-bold text-xl sm:text-2xl text-[#9A6F1A] leading-tight">
                    {director.statCertifiedValue}
                  </div>
                  <div className="text-[11px] sm:text-xs text-stone-600 font-medium">
                    {director.statCertifiedLabel}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Showcase Train: Team Success, 5 Generations, Products Stylist */}
          <div ref={trainRef} className="relative z-10 -mx-2.5 sm:-mx-6 lg:-mx-8 mt-6 sm:mt-8 border-t border-[#ECE5D8] overflow-hidden">
            <style>{`
              @keyframes directorTrainMarquee {
                0% {
                  transform: translateX(0%);
                }
                100% {
                  transform: translateX(-50%);
                }
              }
            `}</style>

            <div className="relative w-full aspect-[932/499] overflow-hidden bg-stone-950">
              <div
                className="flex h-full hover:[animation-play-state:paused] active:[animation-play-state:paused]"
                style={{
                  width: `${activePromotionalBanners.length * 200}%`,
                  animation: trainInView
                    ? `directorTrainMarquee ${Math.max(16, activePromotionalBanners.length * 8)}s linear infinite`
                    : "none",
                }}
              >
                {/* Train Carriage Set 1 */}
                <div className="flex h-full shrink-0" style={{ width: "50%" }}>
                  {activePromotionalBanners.map((banner, idx) => (
                    <div
                      key={`promo-set1-${banner.id || idx}`}
                      className="h-full shrink-0"
                      style={{ width: `${100 / activePromotionalBanners.length}%` }}
                    >
                      <img
                        src={banner.imageUrl}
                        alt={banner.title || 'Promotional Banner'}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>

                {/* Train Carriage Set 2: Duplicate for seamless loop */}
                <div className="flex h-full shrink-0" style={{ width: "50%" }}>
                  {activePromotionalBanners.map((banner, idx) => (
                    <div
                      key={`promo-set2-${banner.id || idx}`}
                      className="h-full shrink-0"
                      style={{ width: `${100 / activePromotionalBanners.length}%` }}
                    >
                      <img
                        src={banner.imageUrl}
                        alt={banner.title || 'Promotional Banner'}
                        className="h-full w-full object-cover"
                        loading="lazy"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Our Salon Spaces Section */}
        <div className="mt-10 lg:mt-14">
          <div className="flex items-end justify-between mb-4">
            <div>
              <h3 className="font-serif text-2xl sm:text-3xl font-bold text-stone-900 tracking-tight">
                Our Salon Spaces
              </h3>
              <p className="text-xs sm:text-sm text-stone-500 mt-0.5">
                Explore our signature salon and barber lounges
              </p>
            </div>
            <a
              href="https://www.google.com/maps/dir/?api=1&destination=G-Spirit+Salon+Koregaon+Park+Pune+Maharashtra+411001"
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs sm:text-sm font-bold text-[#8C6219] hover:text-[#704E12] flex items-center gap-1.5 transition-colors group cursor-pointer"
            >
              <Navigation className="h-3.5 w-3.5 text-[#8C6219]" />
              <span>Get Direction</span>
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
            </a>
          </div>

          {/* Salon Spaces Grid: 2 cols on mobile, 4 cols on md+ */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 lg:gap-5">
            {dynamicSalonSpaces.map((space) => {
              const SpaceIcon = space.icon;
              return (
                <div
                  key={space.title}
                  onClick={() => setSelectedShopImg(space)}
                  className="group rounded-2xl overflow-hidden border border-[#ECE5D8] bg-white shadow-xs hover:shadow-lg transition-all cursor-pointer active:scale-[0.99]"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-stone-100">
                    <img
                      src={space.img}
                      alt={space.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-106"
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

      {/* End container-x */}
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
                src="https://res.cloudinary.com/wnxreq2w/image/upload/v1792754535/saloniq/public/general/gen_1560066984-138d.jpg"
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
              Step inside G-Spirit Salon: where master European precision cutting meets bespoke KÃ©rastase scalp elixirs,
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
            </div>
          </DialogContent>
        )}
      </Dialog>
    </main>
  );
}

export default HomePage;

