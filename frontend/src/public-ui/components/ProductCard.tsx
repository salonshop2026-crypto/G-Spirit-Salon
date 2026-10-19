import { type Product, inr, productImg } from "../data";
import { toast } from "sonner";

export function ProductCard({ p, badge }: { p: Product; badge?: boolean }) {
  const handleAdd = () => {
    toast.success(`Added ${p.name} to bag!`, {
      description: `Get up to ₹${p.cashback.toLocaleString("en-IN")} cashback on your salon bill.`
    });
  };

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-[#EDE7DC] bg-white p-3 shadow-2xs hover:shadow-md transition-all duration-200 group">
      <div>
        {/* Product Image Container */}
        <div className="relative aspect-square overflow-hidden rounded-xl bg-[#F6F8FA] border border-[#EBEFF4] flex items-center justify-center">
          {badge && (
            <span className="absolute left-2 top-2 z-10 rounded-full bg-white/95 backdrop-blur-xs px-2 py-0.5 text-[10px] font-bold text-stone-800 shadow-xs border border-stone-200">
              Bestseller
            </span>
          )}
          <img 
            src={productImg(p.id)} 
            alt={p.name} 
            loading="lazy" 
            className="h-full w-full object-contain p-2.5 transition-transform duration-300 group-hover:scale-105" 
          />
        </div>

        {/* Brand & Name */}
        <div className="mt-2.5 text-[11px] sm:text-xs font-semibold text-stone-500 tracking-tight">
          {p.brand}
        </div>
        <h3 
          title={p.name}
          className="mt-0.5 line-clamp-2 text-[13px] sm:text-[14px] font-bold text-stone-900 leading-snug"
        >
          {p.name}
        </h3>

        {/* Short tags/description */}
        {p.tags && (
          <p className="mt-1 line-clamp-1 text-[11px] text-stone-400">
            {p.tags}
          </p>
        )}

        {/* Price */}
        <div className="mt-2 text-sm sm:text-base font-black text-stone-950">
          {inr(p.price)}
        </div>

        {/* Cashback Promotional Box */}
        <div className="mt-2 rounded-xl bg-[#E7F7ED] border border-[#D1F2DD] px-2.5 py-1.5 text-[11px] text-[#1E7E34] leading-tight">
          <div>
            Get up to <b>₹{p.cashback.toLocaleString("en-IN")}</b> cashback
          </div>
          <div className="text-[10px] text-emerald-800/80 mt-0.5">
            Off any Enrich salon bill
          </div>
        </div>
      </div>

      {/* Add to Bag Button */}
      <button 
        onClick={handleAdd}
        className="mt-3 w-full h-9 rounded-full border border-stone-800 text-stone-900 font-bold text-xs sm:text-sm hover:bg-stone-950 hover:text-white transition-all active:scale-95 shadow-2xs"
      >
        Add
      </button>
    </article>
  );
}
