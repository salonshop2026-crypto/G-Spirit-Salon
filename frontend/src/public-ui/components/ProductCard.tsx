import { type Product, inr, productImg } from "../data";
import { toast } from "sonner";

export function ProductCard({ p, badge }: { p: Product; badge?: boolean }) {
  const handleAdd = () => {
    toast.success(`Added ${p.name} to bag!`, {
      description: `Get up to ₹${p.cashback.toLocaleString("en-IN")} cashback on your salon bill.`
    });
  };

  return (
    <article className="flex flex-col justify-between rounded-xl sm:rounded-2xl border border-[#EDE7DC] bg-white p-2 sm:p-2.5 shadow-2xs hover:shadow-md transition-all duration-200 group h-full">
      <div>
        {/* Product Image Container */}
        <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg sm:rounded-xl bg-[#F6F8FA] border border-[#EBEFF4] flex items-center justify-center p-1 sm:p-1.5">
          {badge && (
            <span className="absolute left-1.5 top-1.5 z-10 rounded-full bg-white/95 backdrop-blur-xs px-1.5 py-0.5 text-[9px] font-bold text-stone-800 shadow-xs border border-stone-200">
              Bestseller
            </span>
          )}
          <img 
            src={productImg(p.id)} 
            alt={p.name} 
            loading="lazy" 
            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105" 
          />
        </div>

        {/* Brand */}
        <div className="mt-1.5 text-[10px] sm:text-[11px] font-semibold text-stone-400 tracking-wider uppercase truncate">
          {p.brand}
        </div>

        {/* Product Name (max 2 lines with ellipsis, consistent height) */}
        <h3 
          title={p.name}
          className="mt-0.5 line-clamp-2 text-xs sm:text-[13px] font-bold text-stone-900 leading-snug min-h-[2rem] sm:min-h-[2.1rem]"
        >
          {p.name}
        </h3>

        {/* Short tags/description (max 1 line with ellipsis) */}
        {p.tags && (
          <p className="mt-0.5 line-clamp-1 text-[10px] sm:text-[11px] text-stone-400 leading-tight">
            {p.tags}
          </p>
        )}

        {/* Price */}
        <div className="mt-1 text-xs sm:text-sm font-black text-stone-950">
          {inr(p.price)}
        </div>

        {/* Compact Cashback Promotional Box */}
        <div className="mt-1 rounded-md sm:rounded-lg bg-[#E7F7ED] border border-[#D1F2DD] px-1.5 sm:px-2 py-0.5 sm:py-1 text-[9.5px] sm:text-[10.5px] text-[#1E7E34] leading-tight">
          <div className="truncate font-medium">
            Get up to <b className="font-bold">₹{p.cashback.toLocaleString("en-IN")}</b> cashback
          </div>
          <div className="text-[8.5px] sm:text-[9.5px] text-emerald-800/80 mt-0.5 truncate leading-none">
            Off any Enrich salon bill
          </div>
        </div>
      </div>

      {/* Compact Add to Bag Button */}
      <button 
        onClick={handleAdd}
        className="mt-2 w-full h-7 sm:h-8 rounded-full border border-stone-800 text-stone-900 font-bold text-[11px] sm:text-xs hover:bg-stone-950 hover:text-white transition-all active:scale-95 shadow-2xs flex items-center justify-center shrink-0"
      >
        Add
      </button>
    </article>
  );
}
