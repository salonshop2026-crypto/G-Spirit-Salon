import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { 
  Bookmark, 
  Scissors, 
  Sparkles, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  Calendar,
  Loader2
} from "lucide-react";
import { useStyles, StyleItem } from "@/contexts/StylesContext";
import { CustomerAuthModal } from "@/public-ui/components/CustomerAuthModal";
import { toast } from "sonner";

/**
 * Interactive Before & After Comparison Slider
 * Allows smooth horizontal dragging or tapping to inspect transformation
 * while preserving vertical swipe gestures for feed navigation.
 */
function BeforeAfterSlider({ 
  beforeImg, 
  afterImg, 
  title 
}: { 
  beforeImg: string; 
  afterImg: string; 
  title: string; 
}) {
  const [sliderPos, setSliderPos] = useState(50);
  const [isDragging, setIsDragging] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const updatePosition = useCallback((clientX: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = clientX - rect.left;
    const percent = Math.max(5, Math.min(95, (x / rect.width) * 100));
    setSliderPos(percent);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(true);
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    updatePosition(e.clientX);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updatePosition(e.clientX);
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-full overflow-hidden select-none bg-stone-950"
    >
      {/* AFTER Image (Full background layer) */}
      <img
        src={afterImg}
        alt={`${title} - After`}
        className="absolute inset-0 w-full h-full object-cover pointer-events-none"
        loading="eager"
      />

      {/* BEFORE Image (Clipped layer) */}
      <div 
        className="absolute inset-0 w-full h-full overflow-hidden pointer-events-none transition-[clip-path] duration-75"
        style={{ clipPath: `inset(0 calc(100% - ${sliderPos}%) 0 0)` }}
      >
        <img
          src={beforeImg}
          alt={`${title} - Before`}
          className="absolute inset-0 w-full h-full object-cover pointer-events-none"
          loading="eager"
        />
      </div>

      {/* Draggable Divider Line & Handle */}
      <div 
        className="absolute top-0 bottom-0 w-[2px] bg-white/95 shadow-[0_0_12px_rgba(0,0,0,0.7)] pointer-events-none z-20"
        style={{ left: `${sliderPos}%` }}
      >
        {/* Circular Handle */}
        <div 
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 h-8 w-8 rounded-full border border-white/95 bg-black/45 backdrop-blur-md shadow-2xl flex items-center justify-center text-white pointer-events-none"
        >
          <div className="flex items-center text-white text-[10px] font-bold tracking-tighter">
            <ChevronLeft className="h-3 w-3 -mr-0.5" />
            <ChevronRight className="h-3 w-3 -ml-0.5" />
          </div>
        </div>
      </div>

      {/* Dedicated Touch Hit-Area for Slider (Prevents vertical reel interruption on handle drag) */}
      <div
        className="absolute top-0 bottom-0 w-16 -translate-x-1/2 z-20 cursor-ew-resize touch-none"
        style={{ left: `${sliderPos}%` }}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
      />

      {/* BEFORE Badge */}
      <div className="absolute top-14 left-4 z-20 pointer-events-none">
        <span className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold tracking-wider uppercase shadow-md">
          BEFORE
        </span>
      </div>

      {/* AFTER Badge */}
      <div className="absolute top-14 right-4 z-20 pointer-events-none">
        <span className="px-3 py-1 rounded-full bg-black/40 backdrop-blur-md border border-white/20 text-white text-[11px] font-bold tracking-wider uppercase shadow-md">
          AFTER
        </span>
      </div>
    </div>
  );
}

/**
 * Single Image Post View
 * Full-screen portrait image
 */
function SingleImagePost({ 
  img, 
  title 
}: { 
  img: string; 
  title: string; 
}) {
  return (
    <div className="relative w-full h-full overflow-hidden select-none bg-stone-950">
      <img
        src={img}
        alt={title}
        className="w-full h-full object-cover pointer-events-none"
        loading="eager"
      />
    </div>
  );
}

/**
 * Main Styles Page (Public Styles Showcase)
 */
export function StylesPage() {
  const { styles, loading, isStyleSaved, toggleSaveStyle } = useStyles();
  const [searchParams] = useSearchParams();
  const deepLinkStyleId = searchParams.get("styleId");

  // Filter only published styles for the public showcase
  const publishedStyles = styles.filter(s => s.is_published !== false);

  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Auth modal for unauthenticated visitors trying to bookmark
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [pendingSavePost, setPendingSavePost] = useState<StyleItem | null>(null);

  // Auto-scroll to styleId if provided in query params
  useEffect(() => {
    if (deepLinkStyleId && publishedStyles.length > 0) {
      const targetIdx = publishedStyles.findIndex(s => s.id === deepLinkStyleId);
      if (targetIdx !== -1) {
        // Small delay to allow container layout rendering
        setTimeout(() => {
          scrollToIndex(targetIdx);
        }, 150);
      }
    }
  }, [deepLinkStyleId, publishedStyles]);

  // Track active post based on vertical scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (!el.clientHeight) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    if (index !== activeIndex && index >= 0 && index < publishedStyles.length) {
      setActiveIndex(index);
    }
  };

  // Keyboard navigation for desktop (Up/Down arrow)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!containerRef.current) return;
      if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        scrollToIndex(activeIndex + 1);
      } else if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        scrollToIndex(activeIndex - 1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [activeIndex, publishedStyles.length]);

  const scrollToIndex = (index: number) => {
    if (!containerRef.current) return;
    const target = Math.max(0, Math.min(publishedStyles.length - 1, index));
    const targetTop = target * containerRef.current.clientHeight;
    containerRef.current.scrollTo({
      top: targetTop,
      behavior: "smooth"
    });
    setActiveIndex(target);
  };

  // Toggle Save Post
  const handleToggleSave = async (post: StyleItem) => {
    const customerPhone = localStorage.getItem("enrich_customer_phone");
    if (!customerPhone) {
      // Prompt customer to sign in via OTP
      setPendingSavePost(post);
      setIsAuthModalOpen(true);
      return;
    }

    const saved = await toggleSaveStyle(post.id, customerPhone);
    if (saved) {
      toast.success(`Saved "${post.title}" to your account!`, {
        description: "View anytime under Account → Saved Posts."
      });
    } else {
      toast.info(`Removed "${post.title}" from saved posts`);
    }
  };

  // Callback when customer logs in via OTP modal
  const handleAuthSuccess = async (phone: string) => {
    if (pendingSavePost) {
      const saved = await toggleSaveStyle(pendingSavePost.id, phone);
      if (saved) {
        toast.success(`Saved "${pendingSavePost.title}" to your account!`, {
          description: "View anytime under Account → Saved Posts."
        });
      }
      setPendingSavePost(null);
    }
  };

  if (loading && publishedStyles.length === 0) {
    return (
      <div className="relative w-full h-[calc(100vh-84px)] bg-black flex flex-col items-center justify-center text-white">
        <Loader2 className="h-8 w-8 animate-spin text-[#F5D580] mb-3" />
        <p className="text-sm font-semibold tracking-wide">Loading Styles Showcase...</p>
      </div>
    );
  }

  if (publishedStyles.length === 0) {
    return (
      <div className="relative w-full h-[calc(100vh-84px)] bg-black flex flex-col items-center justify-center text-white p-6 text-center">
        <Sparkles className="h-12 w-12 text-[#F5D580] mb-3 opacity-60" />
        <h2 className="text-xl font-bold">No published styles yet</h2>
        <p className="text-xs text-stone-400 mt-1 max-w-sm">
          Our stylists are curating fresh salon transformations. Check back soon!
        </p>
        <Link
          to="/services"
          className="mt-4 px-5 py-2.5 rounded-full bg-[#FAF5EB] text-stone-950 text-xs font-bold shadow-md hover:bg-white"
        >
          Explore Salon Services
        </Link>
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-black flex items-center justify-center overflow-hidden">
      {/* Desktop Container Framing: Centered 9:16 mobile frame on desktop */}
      <div className="relative w-full h-full md:max-w-[420px] md:h-[calc(100vh-84px)] md:my-auto md:rounded-[32px] md:overflow-hidden md:shadow-2xl md:border md:border-stone-800/80 bg-black">
        
        {/* Vertical Feed Container with CSS Scroll Snap */}
        <div
          ref={containerRef}
          onScroll={handleScroll}
          className="w-full h-full overflow-y-scroll snap-y snap-mandatory scrollbar-none overscroll-y-contain"
          style={{ scrollSnapType: "y mandatory", WebkitOverflowScrolling: "touch" }}
        >
          {publishedStyles.map((post, index) => {
            const isBeforeAfter = post.imageMode === "before_after" && !!post.beforeImage;
            const isSaved = isStyleSaved(post.id);

            return (
              <article
                key={post.id}
                className="relative w-full h-full snap-start snap-always shrink-0 overflow-hidden flex items-center justify-center bg-black"
                style={{ height: "100%" }}
              >
                {/* 1. Full-Screen Visual Layer (Before/After Slider or Single Photo) */}
                {isBeforeAfter ? (
                  <BeforeAfterSlider
                    beforeImg={post.beforeImage}
                    afterImg={post.afterImage}
                    title={post.title}
                  />
                ) : (
                  <SingleImagePost
                    img={post.afterImage || post.beforeImage}
                    title={post.title}
                  />
                )}

                {/* 2. Top-Left Category Badge */}
                <div className="absolute top-4 left-4 z-20 pointer-events-none">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/45 backdrop-blur-md border border-white/20 text-white text-xs font-semibold shadow-md">
                    {post.category.toLowerCase().includes("hair") ? (
                      <Scissors className="h-3.5 w-3.5 text-[#F5D580]" />
                    ) : (
                      <Sparkles className="h-3.5 w-3.5 text-[#F5D580]" />
                    )}
                    <span>{post.category}</span>
                  </div>
                </div>

                {/* 3. Bottom Gradient Backdrop for Overlay Readability */}
                <div 
                  className="absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/95 via-black/50 to-transparent pointer-events-none z-10" 
                />

                {/* 4. Bottom Style Information Overlay */}
                <div className="absolute left-4 bottom-5 right-20 z-20 pointer-events-auto flex flex-col gap-1.5">
                  {/* Title */}
                  <h2 className="text-lg sm:text-xl font-bold text-white tracking-wide leading-snug drop-shadow-md">
                    {post.title}
                  </h2>

                  {/* Description */}
                  {post.description && (
                    <p className="text-xs text-stone-200 line-clamp-2 drop-shadow-sm leading-relaxed">
                      {post.description}
                    </p>
                  )}

                  {/* Navigation & Pricing Row */}
                  <div className="flex items-center justify-between mt-1 pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white/90 drop-shadow-sm">
                        {index + 1} / {publishedStyles.length}
                      </span>
                      {/* Pagination Dots */}
                      <div className="flex items-center gap-1.5 ml-1">
                        {publishedStyles.map((_, dotIdx) => (
                          <button
                            key={dotIdx}
                            aria-label={`Jump to style ${dotIdx + 1}`}
                            onClick={() => scrollToIndex(dotIdx)}
                            className={`rounded-full transition-all ${
                              dotIdx === index
                                ? "w-2 h-2 bg-[#F5A623] shadow-[0_0_6px_#F5A623]"
                                : "w-1.5 h-1.5 bg-white/40 hover:bg-white/70"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Book This Look CTA */}
                    <Link
                      to="/services"
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5EB]/95 hover:bg-white text-stone-900 text-xs font-bold shadow-md transition-all active:scale-95"
                    >
                      <Calendar className="h-3 w-3 text-[#B38328]" />
                      <span>From ₹{post.price}</span>
                    </Link>
                  </div>
                </div>

                {/* 5. Right-Side Single Customer Action: Save / Saved Bookmark Button */}
                <div className="absolute right-3.5 bottom-20 z-30 flex flex-col items-center gap-1 pointer-events-auto">
                  <button
                    onClick={() => handleToggleSave(post)}
                    aria-label={isSaved ? "Remove from saved looks" : "Save this look"}
                    className={`grid h-12 w-12 place-items-center rounded-full backdrop-blur-md border shadow-2xl transition-all active:scale-90 ${
                      isSaved
                        ? "bg-amber-400 border-amber-300 text-slate-950 shadow-amber-500/30"
                        : "bg-black/40 border-white/20 text-white hover:bg-black/60"
                    }`}
                  >
                    <Bookmark
                      className={`h-6 w-6 transition-transform duration-200 ${
                        isSaved
                          ? "fill-slate-950 text-slate-950 scale-110"
                          : "text-white"
                      }`}
                    />
                  </button>
                  <span className={`text-[11px] font-bold drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] tracking-tight ${
                    isSaved ? "text-amber-300" : "text-white"
                  }`}>
                    {isSaved ? "Saved" : "Save"}
                  </span>
                </div>
              </article>
            );
          })}
        </div>

        {/* Desktop Next/Previous Chevrons (only on md+ screen) */}
        <div className="hidden md:flex flex-col gap-2 absolute -right-14 top-1/2 -translate-y-1/2 z-40">
          <button
            onClick={() => scrollToIndex(activeIndex - 1)}
            disabled={activeIndex === 0}
            aria-label="Previous style"
            className="grid h-10 w-10 place-items-center rounded-full bg-stone-900 border border-stone-700 text-white shadow-xl hover:bg-stone-800 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-90"
          >
            <ChevronUp className="h-5 w-5" />
          </button>
          <button
            onClick={() => scrollToIndex(activeIndex + 1)}
            disabled={activeIndex === publishedStyles.length - 1}
            aria-label="Next style"
            className="grid h-10 w-10 place-items-center rounded-full bg-stone-900 border border-stone-700 text-white shadow-xl hover:bg-stone-800 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-90"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>

      </div>

      {/* Customer OTP Authentication Modal */}
      <CustomerAuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          setPendingSavePost(null);
        }}
        onSuccess={handleAuthSuccess}
        title="Sign In to Save This Look"
        description="Verify your mobile number to save hairstyle inspiration directly to your customer account."
      />
    </div>
  );
}

export default StylesPage;
