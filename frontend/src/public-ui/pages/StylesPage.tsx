import React, { useState, useEffect, useRef, useCallback } from "react";
import { Link } from "react-router-dom";
import { 
  Heart, 
  Share2, 
  Bookmark, 
  Scissors, 
  Sparkles, 
  Check, 
  ChevronUp, 
  ChevronDown, 
  ChevronLeft, 
  ChevronRight,
  Calendar
} from "lucide-react";
import { useStyles, StyleItem } from "@/contexts/StylesContext";
import { toast } from "sonner";

// Helper for formatting like counts (e.g. 2420 -> 2.4k)
function formatCount(num: number): string {
  if (num >= 1000000) return (num / 1000000).toFixed(1).replace(/\.0$/, "") + "M";
  if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, "") + "k";
  return num.toString();
}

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
 * Full-screen portrait 9:16 image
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
 * Main Styles Page (Reels Feed)
 */
export function StylesPage() {
  const { styles } = useStyles();

  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);

  // Interaction State Persisted in LocalStorage
  const [likedMap, setLikedMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("saloniq_liked_styles");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [likeDeltas, setLikeDeltas] = useState<Record<string, number>>({});

  const [savedMap, setSavedMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("saloniq_saved_styles");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  const [followedMap, setFollowedMap] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem("saloniq_followed_stylists");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Track active post based on vertical scroll
  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    if (!el.clientHeight) return;
    const index = Math.round(el.scrollTop / el.clientHeight);
    if (index !== activeIndex && index >= 0 && index < styles.length) {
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
  }, [activeIndex, styles.length]);

  const scrollToIndex = (index: number) => {
    if (!containerRef.current) return;
    const target = Math.max(0, Math.min(styles.length - 1, index));
    const targetTop = target * containerRef.current.clientHeight;
    containerRef.current.scrollTo({
      top: targetTop,
      behavior: "smooth"
    });
    setActiveIndex(target);
  };

  // Toggle Like
  const handleToggleLike = (post: StyleItem) => {
    const isLiked = !!likedMap[post.id];
    const newLiked = !isLiked;
    
    setLikedMap((prev) => {
      const next = { ...prev, [post.id]: newLiked };
      localStorage.setItem("saloniq_liked_styles", JSON.stringify(next));
      return next;
    });

    setLikeDeltas((prev) => ({
      ...prev,
      [post.id]: (prev[post.id] || 0) + (newLiked ? 1 : -1)
    }));
  };

  // Share Style
  const handleShare = async (post: StyleItem) => {
    const shareData = {
      title: `${post.title} — G-Spirit Salon`,
      text: `Check out this gorgeous ${post.category} look at G-Spirit Salon!`,
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        // User cancelled or failed; fallback to clipboard
      }
    }

    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Style link copied to clipboard!");
    } catch {
      toast.info(`Sharing: ${post.title}`);
    }
  };

  // Toggle Save
  const handleToggleSave = (post: StyleItem) => {
    const isSaved = !!savedMap[post.id];
    const nextSaved = !isSaved;

    setSavedMap((prev) => {
      const next = { ...prev, [post.id]: nextSaved };
      localStorage.setItem("saloniq_saved_styles", JSON.stringify(next));
      return next;
    });

    if (nextSaved) {
      toast.success(`Saved "${post.title}" to inspiration!`, {
        description: "Show this look to your stylist during your visit."
      });
    } else {
      toast.info(`Removed "${post.title}" from saved styles`);
    }
  };

  // Toggle Follow
  const handleToggleFollow = (handle: string) => {
    const isFollowed = !!followedMap[handle];
    const nextFollow = !isFollowed;

    setFollowedMap((prev) => {
      const next = { ...prev, [handle]: nextFollow };
      localStorage.setItem("saloniq_followed_stylists", JSON.stringify(next));
      return next;
    });

    if (nextFollow) {
      toast.success(`Following ${handle}!`);
    }
  };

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
          {styles.map((post, index) => {
            const isBeforeAfter = post.imageMode === "before_after" && !!post.beforeImage;
            const isLiked = !!likedMap[post.id];
            const isSaved = !!savedMap[post.id];
            const currentLikes = post.likes + (likeDeltas[post.id] || 0);
            const handle = post.handle || "@gspirit.salon";
            const isFollowed = !!followedMap[handle];

            return (
              <article
                key={post.id}
                className="relative w-full h-full snap-start snap-always shrink-0 overflow-hidden flex items-center justify-center bg-black"
                style={{ height: "100%" }}
              >
                {/* 1. Full-Screen Visual Layer */}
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
                  className="absolute inset-x-0 bottom-0 h-72 bg-gradient-to-t from-black/95 via-black/50 to-transparent pointer-events-none z-10" 
                />

                {/* 4. Bottom-Left Style Information Overlay */}
                <div className="absolute left-4 bottom-5 right-20 z-20 pointer-events-auto flex flex-col gap-1.5">
                  {/* Stylist / Salon Avatar & Follow Button */}
                  <div className="flex items-center gap-2.5">
                    <div className="relative h-9 w-9 rounded-full p-[1.5px] bg-gradient-to-tr from-[#C9982E] via-[#F5D580] to-[#E5B558] shrink-0">
                      <img
                        src={post.avatar || "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80"}
                        alt={post.stylist || "G-Spirit"}
                        className="h-full w-full rounded-full object-cover"
                      />
                    </div>
                    <span className="font-semibold text-white text-sm tracking-tight drop-shadow-md">
                      {handle}
                    </span>
                    <button
                      onClick={() => handleToggleFollow(handle)}
                      className={`text-xs font-bold px-3 py-1 rounded-full transition-all active:scale-95 shadow-sm ${
                        isFollowed
                          ? "bg-white/25 backdrop-blur-md text-white border border-white/30"
                          : "bg-[#FDF6E2] text-stone-900 hover:bg-white"
                      }`}
                    >
                      {isFollowed ? (
                        <span className="flex items-center gap-1">
                          <Check className="h-3 w-3" /> Following
                        </span>
                      ) : (
                        "Follow"
                      )}
                    </button>
                  </div>

                  {/* Title */}
                  <h2 className="text-lg sm:text-xl font-bold text-white tracking-wide leading-snug drop-shadow-md mt-1">
                    {post.title}
                  </h2>

                  {/* Short Description */}
                  {post.description && (
                    <p className="text-xs text-stone-200 line-clamp-2 drop-shadow-sm leading-relaxed">
                      {post.description}
                    </p>
                  )}

                  {/* Hashtags */}
                  {post.hashtags && post.hashtags.length > 0 && (
                    <div className="flex flex-wrap gap-2 text-xs font-medium text-stone-300 drop-shadow-sm">
                      {post.hashtags.map((tag) => (
                        <span key={tag} className="hover:text-white transition-colors">
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Pagination Counter & Dots + Quick Book CTA */}
                  <div className="flex items-center justify-between mt-1 pt-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-white/90 drop-shadow-sm">
                        {index + 1} / {styles.length}
                      </span>
                      {/* Pagination Dots */}
                      <div className="flex items-center gap-1.5 ml-1">
                        {styles.map((_, dotIdx) => (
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
                      to={`/services`}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF5EB]/95 hover:bg-white text-stone-900 text-xs font-bold shadow-md transition-all active:scale-95"
                    >
                      <Calendar className="h-3 w-3 text-[#B38328]" />
                      <span>From ₹{post.price}</span>
                    </Link>
                  </div>
                </div>

                {/* 5. Right-Side Vertical Engagement Toolbar */}
                <div className="absolute right-3.5 bottom-24 z-30 flex flex-col items-center gap-5 pointer-events-auto">
                  {/* Like Button */}
                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={() => handleToggleLike(post)}
                      aria-label={isLiked ? "Unlike style" : "Like style"}
                      className="grid h-11 w-11 place-items-center rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-white shadow-xl hover:bg-black/50 transition-all active:scale-90"
                    >
                      <Heart
                        className={`h-6 w-6 transition-transform duration-200 ${
                          isLiked
                            ? "fill-[#FF385C] text-[#FF385C] scale-110 drop-shadow-[0_0_8px_rgba(255,56,92,0.6)]"
                            : "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                        }`}
                      />
                    </button>
                    <span className="text-[11px] font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] tracking-tight">
                      {formatCount(currentLikes)}
                    </span>
                  </div>

                  {/* Share Button */}
                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={() => handleShare(post)}
                      aria-label="Share style"
                      className="grid h-11 w-11 place-items-center rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-white shadow-xl hover:bg-black/50 transition-all active:scale-90"
                    >
                      <Share2 className="h-6 w-6 text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]" />
                    </button>
                    <span className="text-[11px] font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] tracking-tight">
                      Share
                    </span>
                  </div>

                  {/* Save Button */}
                  <div className="flex flex-col items-center gap-1">
                    <button
                      onClick={() => handleToggleSave(post)}
                      aria-label={isSaved ? "Remove from saved" : "Save style"}
                      className="grid h-11 w-11 place-items-center rounded-full bg-black/35 backdrop-blur-md border border-white/15 text-white shadow-xl hover:bg-black/50 transition-all active:scale-90"
                    >
                      <Bookmark
                        className={`h-6 w-6 transition-transform duration-200 ${
                          isSaved
                            ? "fill-white text-white scale-105 drop-shadow-[0_0_8px_rgba(255,255,255,0.7)]"
                            : "text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)]"
                        }`}
                      />
                    </button>
                    <span className="text-[11px] font-bold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)] tracking-tight">
                      Save
                    </span>
                  </div>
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
            disabled={activeIndex === styles.length - 1}
            aria-label="Next style"
            className="grid h-10 w-10 place-items-center rounded-full bg-stone-900 border border-stone-700 text-white shadow-xl hover:bg-stone-800 disabled:opacity-30 disabled:pointer-events-none transition-all active:scale-90"
          >
            <ChevronDown className="h-5 w-5" />
          </button>
        </div>

      </div>
    </div>
  );
}

export default StylesPage;
