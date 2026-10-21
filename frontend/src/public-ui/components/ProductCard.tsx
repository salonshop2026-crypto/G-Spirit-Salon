import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";
import { inr, productImg } from "../data";
import { toast } from "sonner";

export interface ProductDisplayItem {
  id: string;
  name: string;
  brand?: string;
  category?: string;
  tags?: string;
  description?: string;
  price: number;
  stock?: number;
  image?: string;
  status?: 'active' | 'out_of_stock' | 'draft';
  cashback?: number;
}

export function ProductCard({ 
  p, 
  badge,
  variant 
}: { 
  p: ProductDisplayItem; 
  badge?: boolean;
  variant?: "store" | "default";
}) {
  const location = useLocation();
  const isStore = variant === "store" || location.pathname === "/products" || location.pathname === "/shop";
  const isOutOfStock = (p.stock !== undefined && p.stock <= 0) || p.status === 'out_of_stock';
  const cashback = p.cashback !== undefined ? p.cashback : (p.price > 3000 ? 3000 : p.price);

  const [imgSrc, setImgSrc] = useState<string>(() => {
    if (p.image && p.image.trim()) return p.image;
    return productImg(p.id);
  });

  useEffect(() => {
    if (p.image && p.image.trim()) {
      setImgSrc(p.image);
    } else {
      setImgSrc(productImg(p.id));
    }
  }, [p.image, p.id]);

  const handleImageError = () => {
    const fallback = productImg(p.id);
    if (imgSrc !== fallback) {
      setImgSrc(fallback);
    } else {
      setImgSrc("https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=300&h=300&fit=crop");
    }
  };

  const handleAdd = () => {
    if (isOutOfStock) {
      toast.error(`"${p.name}" is currently out of stock.`);
      return;
    }

    if (isStore) {
      toast.success(`Added ${p.name} to cart!`);
    } else {
      toast.success(`Added ${p.name} to bag!`, {
        description: `Get up to ₹${cashback.toLocaleString("en-IN")} cashback on your salon bill.`
      });
    }
  };

  // Minimal, compact Product Card specifically for Public Store page
  if (isStore) {
    return (
      <article className="flex flex-col justify-between rounded-xl sm:rounded-2xl border border-[#EDE7DC] bg-white p-2 sm:p-2.5 shadow-2xs hover:shadow-md transition-all duration-200 group h-full">
        <div>
          {/* Product Image Container */}
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg sm:rounded-xl bg-[#F6F8FA] border border-[#EBEFF4] flex items-center justify-center p-1.5 sm:p-2">
            <img 
              src={imgSrc} 
              alt={p.name} 
              loading="lazy" 
              onError={handleImageError}
              className={`h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 ${
                isOutOfStock ? "grayscale-50 opacity-70" : ""
              }`} 
            />
          </div>

          {/* 1. Product Name (Up to 2 lines with proper truncation, fixed height for row alignment) */}
          <h3 
            title={p.name}
            className="mt-1.5 line-clamp-2 text-xs sm:text-[13px] font-bold text-stone-900 leading-snug min-h-[2rem] sm:min-h-[2.1rem]"
          >
            {p.name}
          </h3>

          {/* 2. Product Price */}
          <div className="mt-1 text-xs sm:text-sm font-extrabold text-stone-950">
            {inr(p.price)}
          </div>
        </div>

        {/* 3. Add to Cart Button */}
        {isOutOfStock ? (
          <button 
            disabled
            aria-disabled="true"
            className="mt-2 w-full h-7 sm:h-8 rounded-full border border-stone-200 bg-stone-100 text-stone-400 font-bold text-[11px] sm:text-xs cursor-not-allowed shadow-none flex items-center justify-center shrink-0"
          >
            Out of Stock
          </button>
        ) : (
          <button 
            onClick={handleAdd}
            className="mt-2 w-full h-7 sm:h-8 rounded-full border border-stone-900 bg-white text-stone-900 font-bold text-[11px] sm:text-xs hover:bg-stone-950 hover:text-white transition-all active:scale-[0.98] shadow-2xs flex items-center justify-center shrink-0"
          >
            Add to Cart
          </button>
        )}
      </article>
    );
  }

  return (
    <article className="flex flex-col justify-between rounded-xl sm:rounded-2xl border border-[#EDE7DC] bg-white p-2 sm:p-2.5 shadow-2xs hover:shadow-md transition-all duration-200 group h-full">
      <div>
        {/* Product Image Container */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg sm:rounded-xl bg-[#F6F8FA] border border-[#EBEFF4] flex items-center justify-center p-1 sm:p-1.5">
          {isOutOfStock ? (
            <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-rose-600/90 text-white backdrop-blur-xs px-2 py-0.5 text-[9px] font-bold shadow-xs">
              Out of stock
            </span>
          ) : badge ? (
            <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-white/95 backdrop-blur-xs px-1.5 py-0.5 text-[9px] font-bold text-stone-800 shadow-xs border border-stone-200">
              Bestseller
            </span>
          ) : null}

          {/* Low stock alert badge */}
          {!isOutOfStock && p.stock !== undefined && p.stock > 0 && p.stock <= 3 && (
            <span className="absolute right-1.5 top-1.5 z-10 rounded-full bg-amber-500/95 text-white backdrop-blur-xs px-1.5 py-0.5 text-[8.5px] font-bold shadow-xs">
              Only {p.stock} left
            </span>
          )}

          <img 
            src={imgSrc} 
            alt={p.name} 
            loading="lazy" 
            onError={handleImageError}
            className={`h-full w-full object-contain transition-transform duration-300 group-hover:scale-105 ${
              isOutOfStock ? "grayscale-50 opacity-70" : ""
            }`} 
          />
        </div>

        {/* Brand */}
        <div className="mt-1.5 text-[10px] sm:text-[11px] font-semibold text-stone-400 tracking-wider uppercase truncate">
          {p.brand || "G-Spirit Luxury"}
        </div>

        {/* Product Name (max 2 lines with ellipsis, consistent height) */}
        <h3 
          title={p.name}
          className="mt-0.5 line-clamp-2 text-xs sm:text-[13px] font-bold text-stone-900 leading-snug min-h-[2rem] sm:min-h-[2.1rem]"
        >
          {p.name}
        </h3>

        {/* Short tags/description (max 1 line with ellipsis) */}
        {(p.description || p.tags) && (
          <p className="mt-0.5 line-clamp-1 text-[10px] sm:text-[11px] text-stone-400 leading-tight">
            {p.description || p.tags}
          </p>
        )}

        {/* Price */}
        <div className="mt-1 text-xs sm:text-sm font-black text-stone-950 flex items-center justify-between">
          <span>{inr(p.price)}</span>
          {p.stock !== undefined && (
            <span className={`text-[10px] font-semibold ${isOutOfStock ? "text-rose-600" : "text-emerald-700"}`}>
              {isOutOfStock ? "Sold out" : `${p.stock} in stock`}
            </span>
          )}
        </div>

        {/* Compact Cashback Promotional Box */}
        <div className="mt-1 rounded-md sm:rounded-lg bg-[#E7F7ED] border border-[#D1F2DD] px-1.5 sm:px-2 py-0.5 sm:py-1 text-[9.5px] sm:text-[10.5px] text-[#1E7E34] leading-tight">
          <div className="truncate font-medium">
            Get up to <b className="font-bold">₹{cashback.toLocaleString("en-IN")}</b> cashback
          </div>
          <div className="text-[8.5px] sm:text-[9.5px] text-emerald-800/80 mt-0.5 truncate leading-none">
            Off any G-spirit salon bill
          </div>
        </div>
      </div>

      {/* Action Button: Add or Out of Stock */}
      {isOutOfStock ? (
        <button 
          disabled
          aria-disabled="true"
          className="mt-2 w-full h-7 sm:h-8 rounded-full border border-stone-200 bg-stone-100 text-stone-400 font-bold text-[11px] sm:text-xs cursor-not-allowed shadow-none flex items-center justify-center shrink-0"
        >
          Out of Stock
        </button>
      ) : (
        <button 
          onClick={handleAdd}
          className="mt-2 w-full h-7 sm:h-8 rounded-full border border-stone-800 text-stone-900 font-bold text-[11px] sm:text-xs hover:bg-stone-950 hover:text-white transition-all active:scale-95 shadow-2xs flex items-center justify-center shrink-0"
        >
          Add
        </button>
      )}
    </article>
  );
}

export default ProductCard;
