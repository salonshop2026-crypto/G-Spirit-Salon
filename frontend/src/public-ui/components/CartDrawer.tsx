import React from "react";
import { Link } from "react-router-dom";
import { 
  ShoppingBag, 
  X, 
  Trash2, 
  Plus, 
  Minus, 
  ArrowRight, 
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Package
} from "lucide-react";
import { useCart } from "@/contexts/CartContext";

export interface CartDrawerProps {
  onClose?: () => void;
  onNavigate?: (to: string) => void;
}

export function CartDrawer({ onClose, onNavigate }: CartDrawerProps = {}) {
  const { 
    cartItems, 
    totalItemsCount, 
    totalPrice, 
    totalCashback, 
    isCartOpen, 
    setIsCartOpen, 
    removeFromCart, 
    updateQuantity, 
    clearCart 
  } = useCart();

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setIsCartOpen(false);
    }
  };

  const handleLinkNavigate = (e: React.MouseEvent, to: string) => {
    if (onNavigate) {
      e.preventDefault();
      onNavigate(to);
    } else {
      setIsCartOpen(false);
    }
  };

  if (!isCartOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <aside
        className="ml-auto flex h-full w-full sm:w-[420px] max-w-[100vw] sm:max-w-[420px] flex-col bg-white dark:bg-zinc-900 shadow-2xl border-l border-[#EAE4D9] dark:border-zinc-800 animate-in slide-in-from-right duration-200 relative overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 border-b border-[#EAE4D9] dark:border-zinc-800 bg-[#FAF8F5]/90 dark:bg-zinc-900/90 backdrop-blur-md shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-2xl bg-gradient-to-tr from-[#C9982E] via-[#F5D580] to-[#E5B558] p-[1.5px] shadow-xs shrink-0 flex items-center justify-center">
              <div className="h-full w-full rounded-2xl bg-[#FAF5EB] dark:bg-zinc-900 flex items-center justify-center">
                <ShoppingBag className="h-5 w-5 text-stone-950 dark:text-amber-400" />
              </div>
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="font-cinzel font-bold text-lg sm:text-xl tracking-tight text-stone-900 dark:text-stone-100 leading-none truncate">
                  Shopping Bag
                </h2>
                {totalItemsCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-[#C9982E] text-stone-950 text-[10px] font-black shadow-2xs shrink-0">
                    {totalItemsCount}
                  </span>
                )}
              </div>
              <p className="text-[11px] sm:text-xs text-stone-500 dark:text-zinc-400 mt-1 truncate">
                {totalItemsCount === 0 
                  ? "Your luxury bag is empty" 
                  : `${totalItemsCount} ${totalItemsCount === 1 ? 'item' : 'items'} ready for checkout`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            aria-label="Close Shopping Bag"
            className="grid h-9 w-9 place-items-center rounded-2xl bg-white dark:bg-zinc-800 border border-[#EAE4D9] dark:border-zinc-700 text-stone-700 dark:text-stone-200 hover:bg-[#F4EFE6] transition-all active:scale-95 shadow-2xs shrink-0 ml-2"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Drawer Body */}
        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-3 bg-[#FAF8F5]/50 dark:bg-zinc-950/40">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center px-4">
              <div className="h-16 w-16 rounded-3xl bg-amber-500/10 text-amber-600 grid place-items-center mb-3 border border-amber-500/20 shadow-xs">
                <ShoppingBag className="h-8 w-8 text-[#C9982E]" />
              </div>
              <h3 className="font-serif font-bold text-lg text-stone-900 dark:text-stone-100">
                Your Bag is Empty
              </h3>
              <p className="text-xs text-stone-500 dark:text-zinc-400 mt-1.5 max-w-xs leading-relaxed">
                Discover professional haircare, skincare, styling essentials & grooming luxury.
              </p>
              <Link
                to="/products"
                onClick={(e) => handleLinkNavigate(e, "/products")}
                className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-gradient-to-r from-[#F0C968] via-[#E2B755] to-[#D4A33B] text-stone-950 font-bold text-xs shadow-md hover:brightness-105 active:scale-95 transition-all"
              >
                <span>Browse Salon Store</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ) : (
            <>
              {/* Promotional Cashback Alert */}
              {totalCashback > 0 && (
                <div className="rounded-2xl bg-gradient-to-r from-amber-500/10 via-[#FDF5E6] to-amber-500/5 dark:from-amber-950/30 dark:via-zinc-900 dark:to-transparent border border-amber-500/25 p-3 flex items-center gap-2.5 shadow-2xs">
                  <div className="h-7 w-7 rounded-xl bg-[#C9982E] grid place-items-center shrink-0 text-stone-950 shadow-xs">
                    <Sparkles className="h-3.5 w-3.5 fill-stone-950 text-stone-950" />
                  </div>
                  <div className="text-[11px] sm:text-xs text-stone-800 dark:text-stone-200 leading-tight">
                    <span className="font-extrabold text-[#9A6F1A] dark:text-[#E5B558]">
                      ₹{totalCashback.toLocaleString("en-IN")} Cashback
                    </span>{" "}
                    earned! Valid on your next salon appointment.
                  </div>
                </div>
              )}

              {/* Product Items List */}
              <div className="space-y-2.5">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex gap-3 p-3 rounded-2xl bg-white dark:bg-zinc-900 border border-[#EAE4D9] dark:border-zinc-800 shadow-2xs hover:border-[#D6CCA8] transition-all"
                  >
                    {/* Item Image Container with Strict Responsive Sizing */}
                    <div className="w-20 h-20 sm:w-[84px] sm:h-[84px] rounded-xl bg-[#F6F8FA] dark:bg-zinc-800/80 border border-[#EAE4D9] dark:border-zinc-700/80 p-1.5 shrink-0 overflow-hidden flex items-center justify-center">
                      <img
                        src={item.image || "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754415/saloniq/public/general/gen_1556228578-0d85.jpg"}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                        onError={(e) => {
                          e.currentTarget.src = "https://res.cloudinary.com/wnxreq2w/image/upload/v1792754415/saloniq/public/general/gen_1556228578-0d85.jpg";
                        }}
                      />
                    </div>

                    {/* Item Information & Controls */}
                    <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                      <div>
                        {item.brand && (
                          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-400 tracking-wider uppercase truncate block">
                            {item.brand}
                          </span>
                        )}
                        <h4 
                          title={item.name}
                          className="text-xs sm:text-[13px] font-bold text-stone-900 dark:text-stone-100 line-clamp-2 leading-snug mt-0.5"
                        >
                          {item.name}
                        </h4>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs sm:text-sm font-black text-stone-950 dark:text-white">
                            ₹{item.price.toLocaleString("en-IN")}
                          </span>
                          {item.cashback !== undefined && item.cashback > 0 && (
                            <span className="text-[9.5px] font-bold text-emerald-700 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-300 px-1.5 py-0.5 rounded-md border border-emerald-200/80 dark:border-emerald-800/60">
                              +₹{item.cashback} CB
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Quantity & Delete Controls Row */}
                      <div className="flex items-center justify-between mt-2 pt-1.5 border-t border-stone-100 dark:border-zinc-800">
                        {/* Compact Luxury Stepper */}
                        <div className="inline-flex items-center gap-1 rounded-xl bg-stone-50 dark:bg-zinc-800 border border-[#EAE4D9] dark:border-zinc-700 p-0.5 shadow-2xs">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="h-6 w-6 rounded-lg grid place-items-center text-stone-600 hover:text-stone-950 hover:bg-white dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-700 transition-all active:scale-90"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="w-6 text-center text-xs font-black text-stone-900 dark:text-stone-100">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="h-6 w-6 rounded-lg grid place-items-center text-stone-600 hover:text-stone-950 hover:bg-white dark:text-zinc-300 dark:hover:text-white dark:hover:bg-zinc-700 transition-all active:scale-90"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Remove Item Button */}
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors"
                          title="Remove item"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Drawer Footer (Summary & Checkout) */}
        {cartItems.length > 0 && (
          <div className="p-4 sm:p-5 border-t border-[#EAE4D9] dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0 space-y-3 shadow-[0_-8px_20px_-6px_rgba(0,0,0,0.05)]">
            <div className="space-y-1.5 text-xs text-stone-500 dark:text-zinc-400">
              <div className="flex items-center justify-between">
                <span>Items Subtotal ({totalItemsCount} {totalItemsCount === 1 ? 'unit' : 'units'})</span>
                <span className="font-semibold text-stone-800 dark:text-stone-200">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span>Salon Delivery & Pickup</span>
                <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase text-[10px] tracking-wider">
                  FREE
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-dashed border-[#EAE4D9] dark:border-zinc-800 flex items-baseline justify-between">
              <div>
                <span className="text-xs text-stone-500 dark:text-zinc-400 block leading-tight">Total Amount</span>
                <span className="text-[10px] text-stone-400 dark:text-zinc-500">Inclusive of all taxes</span>
              </div>
              <div className="text-right">
                <span className="text-lg sm:text-xl font-extrabold text-stone-950 dark:text-stone-50 font-serif">
                  ₹{totalPrice.toLocaleString("en-IN")}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={clearCart}
                className="px-3.5 py-3 rounded-2xl border border-[#EAE4D9] dark:border-zinc-700 text-stone-600 hover:text-rose-600 dark:text-zinc-400 dark:hover:text-rose-400 hover:border-rose-200 text-xs font-bold transition-all active:scale-95 shrink-0"
              >
                Clear
              </button>

              <Link
                to="/account?tab=orders"
                onClick={(e) => handleLinkNavigate(e, "/account?tab=orders")}
                className="flex-1 inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#F0C968] via-[#E2B755] to-[#D4A33B] text-stone-950 font-extrabold text-xs sm:text-sm shadow-md hover:brightness-105 active:scale-[0.98] transition-all"
              >
                <span>Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="flex items-center justify-center gap-1.5 text-[10.5px] text-stone-500 dark:text-zinc-400 pt-0.5">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
              <span>100% Genuine Salon Products · Instant Confirmation</span>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}

export default CartDrawer;
