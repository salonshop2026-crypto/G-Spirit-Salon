import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState } from "react";
import { 
  Menu, 
  X, 
  Bell, 
  Calendar, 
  ShoppingBag, 
  Sparkles, 
  CheckCircle2, 
  Scissors,
  Home,
  MapPin,
  Crown,
  User,
  ShieldCheck,
  ArrowRight,
  Image as ImageIcon
} from "lucide-react";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { usePublicNotifications, isFlyerNotification } from "@/contexts/PublicNotificationsContext";

const links = [
  { to: "/services", label: "Services" },
  { to: "/products", label: "Products" },
  { to: "/stores", label: "Salons" },
  { to: "/membership", label: "Membership" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedFlyer, setSelectedFlyer] = useState<string | null>(null);
  const [bellTab, setBellTab] = useState<'all' | 'notifications' | 'flyers'>('all');
  const location = useLocation();
  const navigate = useNavigate();

  const {
    publicNotifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    isRead,
  } = usePublicNotifications();


  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#EAE4D9] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="container-x flex h-[68px] items-center justify-between gap-2 px-2 sm:px-4">
          {/* Top Left: Squircle Sidebar Menu Button */}
          <div className="flex items-center shrink-0">
            <button
              aria-label="Toggle Sidebar Menu"
              onClick={() => setOpen(true)}
              className="grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-2xl bg-white border border-[#EAE4D9] text-stone-900 shadow-2xs hover:bg-[#F4EFE6] transition-all active:scale-95"
            >
              <Menu className="h-5 w-5 text-stone-900" />
            </button>
          </div>

          {/* Center: Branding (G-SPIRIT SALON with Circular Emblem) */}
          <div className="flex-1 text-center min-w-0 px-2 flex justify-center">
            <Link to="/" className="inline-flex items-center justify-center gap-2.5 group">
              {/* Luxury Gold Emblem with Stylized G & Crown */}
              <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-gradient-to-tr from-[#C9982E] via-[#F5D580] to-[#E5B558] p-[1.5px] shadow-xs shrink-0 flex items-center justify-center">
                <div className="h-full w-full rounded-full bg-gradient-to-b from-[#FAF5EB] via-[#F4E3BD] to-[#E9CA7C] flex items-center justify-center relative overflow-hidden">
                  <span className="font-serif font-black text-stone-950 text-xl sm:text-2xl tracking-tighter leading-none -mt-0.5">
                    G
                  </span>
                  <Crown className="h-2.5 w-2.5 text-stone-900 absolute top-1 right-2 fill-stone-900" />
                </div>
              </div>

              {/* Serif Brand Typography */}
              <div className="flex flex-col text-left">
                <span className="font-cinzel text-lg sm:text-xl font-bold tracking-widest text-stone-900 leading-none group-hover:text-[#B38328] transition-colors">
                  G-SPIRIT
                </span>
                <span className="text-[9px] sm:text-[10px] tracking-[0.38em] font-medium text-stone-500 uppercase leading-tight mt-0.5">
                  SALON
                </span>
              </div>
            </Link>
          </div>

          {/* Top Right: Squircle Notification Bell with Unread Badge */}
          <div className="flex items-center justify-end shrink-0">
            <button
              onClick={() => setNotificationsOpen(true)}
              className="relative grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-2xl bg-white border border-[#EAE4D9] text-stone-900 shadow-2xs hover:bg-[#F4EFE6] transition-all active:scale-95"
              title="Notifications & Offers"
              aria-label="Notifications & Offers"
            >
              <Bell className="h-5 w-5 text-stone-900" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#FF3B69] text-white text-[10px] font-bold flex items-center justify-center ring-2 ring-white shadow-xs">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Notifications Dialog */}
      <Dialog open={notificationsOpen} onOpenChange={setNotificationsOpen}>
        <DialogContent className="max-w-md max-h-[85vh] flex flex-col rounded-2xl bg-card border-border p-4 sm:p-6">
          <DialogHeader className="pb-2 border-b border-border/50">
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2 text-base font-bold">
                <Bell className="h-4 w-4 text-amber-500" /> Notifications & Offers
              </DialogTitle>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-[11px] font-semibold text-amber-500 hover:text-amber-400"
                >
                  Mark all read
                </button>
              )}
            </div>
            <DialogDescription className="text-xs text-muted-foreground">
              Latest announcements, exclusive offers, and promotional flyers
            </DialogDescription>

            {/* Filter Tabs */}
            <div className="flex items-center gap-1 p-1 bg-muted/40 rounded-xl text-xs font-semibold mt-2 border border-border/40">
              <button
                type="button"
                onClick={() => setBellTab('all')}
                className={`flex-1 py-1 px-2 rounded-lg text-center transition-all ${
                  bellTab === 'all'
                    ? 'bg-background text-foreground shadow-2xs font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                All ({publicNotifications.length})
              </button>
              <button
                type="button"
                onClick={() => setBellTab('notifications')}
                className={`flex-1 py-1 px-2 rounded-lg text-center transition-all ${
                  bellTab === 'notifications'
                    ? 'bg-background text-foreground shadow-2xs font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Updates ({publicNotifications.filter(n => !isFlyerNotification(n)).length})
              </button>
              <button
                type="button"
                onClick={() => setBellTab('flyers')}
                className={`flex-1 py-1 px-2 rounded-lg text-center transition-all ${
                  bellTab === 'flyers'
                    ? 'bg-background text-foreground shadow-2xs font-bold'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                Flyers ({publicNotifications.filter(n => isFlyerNotification(n)).length})
              </button>
            </div>
          </DialogHeader>

          <div className="space-y-3 mt-2 overflow-y-auto pr-1 flex-1 max-h-[55vh]">
            {(() => {
              const displayedItems = publicNotifications.filter((item) => {
                if (bellTab === 'notifications') return !isFlyerNotification(item);
                if (bellTab === 'flyers') return isFlyerNotification(item);
                return true;
              });

              if (displayedItems.length === 0) {
                return (
                  <div className="text-center py-8">
                    <Bell className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-40" />
                    <p className="text-xs font-semibold text-foreground">You're all caught up!</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">No notifications in this section.</p>
                  </div>
                );
              }

              return displayedItems.map((item) => {
                const read = isRead(item.id);
                const isFlyer = isFlyerNotification(item);

                // 1. Text-based Push Notification Card (has title and message)
                if (!isFlyer) {
                  const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={item.id}
                      onClick={() => markAsRead(item.id)}
                      className={`rounded-2xl border p-3.5 flex flex-col gap-2 transition-all duration-200 cursor-pointer ${
                        read
                          ? 'border-border/60 bg-muted/15 opacity-80 hover:opacity-100'
                          : 'border-amber-500/40 bg-card shadow-2xs ring-1 ring-amber-500/20'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div className="h-8 w-8 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                            <Bell className="h-4 w-4" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs sm:text-sm font-bold text-foreground leading-snug truncate">
                              {item.title}
                            </h4>
                            <span className="text-[10px] text-muted-foreground font-medium">
                              {formattedDate}
                            </span>
                          </div>
                        </div>
                        {!read && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FF3B69] text-white shrink-0 shadow-2xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            NEW
                          </span>
                        )}
                      </div>

                      {item.message && (
                        <p className="text-xs text-muted-foreground leading-relaxed pl-10">
                          {item.message}
                        </p>
                      )}

                      {/* Optional attached image */}
                      {item.imageUrl && (
                        <div
                          className="mt-1 pl-10"
                          onClick={(e) => {
                            e.stopPropagation();
                            markAsRead(item.id);
                            setSelectedFlyer(item.imageUrl || null);
                          }}
                        >
                          <div className="group/img relative rounded-xl overflow-hidden border border-border/50 max-h-36 w-full cursor-zoom-in bg-stone-900">
                            <img
                              src={item.imageUrl}
                              alt={item.title || 'Notification visual'}
                              className="w-full h-36 object-cover transition-transform duration-200 group-hover/img:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/20 group-hover/img:bg-transparent transition-colors" />
                            <div className="absolute bottom-2 right-2 text-[10px] font-semibold bg-black/70 text-white px-2 py-0.5 rounded-full backdrop-blur-md flex items-center gap-1">
                              <ImageIcon className="h-2.5 w-2.5" />
                              Tap to expand
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                }

                // 2. Image-only Promotional Flyer Card (existing visual poster)
                const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                });

                return (
                  <div
                    key={item.id}
                    onClick={() => {
                      markAsRead(item.id);
                      if (item.imageUrl) setSelectedFlyer(item.imageUrl);
                    }}
                    className={`group relative rounded-2xl overflow-hidden border cursor-pointer transition-all duration-200 hover:shadow-md ${
                      read
                        ? 'border-border/60 bg-muted/20 opacity-80 hover:opacity-100'
                        : 'border-amber-500/50 bg-card ring-2 ring-amber-500/20 shadow-xs'
                    }`}
                  >
                    <div className="relative aspect-[16/9] w-full overflow-hidden bg-stone-900">
                      <img
                        src={item.imageUrl}
                        alt="Salon Promotional Flyer"
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30 pointer-events-none" />

                      {/* Top Badges */}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between pointer-events-none">
                        <span className="text-[10px] font-bold tracking-wider uppercase px-2 py-0.5 rounded-full bg-black/60 text-white backdrop-blur-md">
                          Flyer • {formattedDate}
                        </span>
                        {!read && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FF3B69] text-white shadow-xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            NEW
                          </span>
                        )}
                      </div>

                      {/* Bottom action hint */}
                      <div className="absolute bottom-2.5 right-2.5 flex items-center gap-1 px-2.5 py-1 rounded-full bg-black/70 text-white text-[11px] font-medium backdrop-blur-md group-hover:bg-amber-500 group-hover:text-slate-950 transition-colors">
                        <span>View Flyer</span>
                        <ArrowRight className="h-3 w-3" />
                      </div>
                    </div>
                  </div>
                );
              });
            })()}
          </div>

          <div className="pt-2 border-t border-border/50">
            <button
              onClick={() => {
                setNotificationsOpen(false);
                navigate("/services");
              }}
              className="w-full py-2.5 rounded-full bg-maroon text-maroon-foreground text-xs font-bold hover:bg-maroon/90 transition-colors"
            >
              Explore Services
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Enlarged Promotional Flyer Lightbox */}
      <Dialog open={!!selectedFlyer} onOpenChange={(open) => !open && setSelectedFlyer(null)}>
        <DialogContent className="max-w-xl p-3 sm:p-4 rounded-2xl bg-stone-950 border-stone-800 text-white">
          <div className="relative w-full rounded-xl overflow-hidden bg-black flex items-center justify-center max-h-[75vh]">
            {selectedFlyer && (
              <img
                src={selectedFlyer}
                alt="Salon Promotional Flyer"
                className="max-h-[75vh] w-auto max-w-full object-contain rounded-lg"
              />
            )}
          </div>
          <div className="pt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-stone-400 font-medium">G-Spirit Promotional Flyer</span>
            <button
              type="button"
              onClick={() => {
                setSelectedFlyer(null);
                setNotificationsOpen(false);
                navigate("/services");
              }}
              className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 text-xs font-bold transition-colors"
            >
              Explore Services
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Sidebar Slide-over Drawer with >90% Blur & Bold Black Text - Opens from LEFT */}
      {open && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-2xl animate-in fade-in duration-200"
          onClick={() => setOpen(false)}
        >
          <aside
            className="mr-auto flex h-full w-80 max-w-[85vw] flex-col gap-2 bg-white/95 dark:bg-zinc-900/95 backdrop-blur-3xl p-5 shadow-2xl border-r border-zinc-200 dark:border-zinc-800 animate-in slide-in-from-left duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-amber-500 to-yellow-300 grid place-items-center text-slate-950 font-black text-sm shadow-xs">
                  G
                </div>
                <div>
                  <span className="font-extrabold text-2xl tracking-tight text-black dark:text-white">G-spirit</span>
                  <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400 -mt-1 tracking-wider uppercase">Luxury Salons</div>
                </div>
              </div>
              <button
                aria-label="Close"
                onClick={() => setOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-full bg-zinc-100 dark:bg-zinc-800 text-black dark:text-white hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Scrollable menu options */}
            <div className="flex-1 overflow-y-auto space-y-1 pr-1">
              <NavLink
                to="/"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-black dark:text-white font-extrabold bg-zinc-100 dark:bg-zinc-800 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <Home className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                <span>Home</span>
              </NavLink>

              <NavLink
                to="/services"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-black dark:text-white font-extrabold bg-zinc-100 dark:bg-zinc-800 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <Scissors className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                <span>Services</span>
              </NavLink>

              <NavLink
                to="/products"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-black dark:text-white font-extrabold bg-zinc-100 dark:bg-zinc-800 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <ShoppingBag className="h-4.5 w-4.5 text-brand shrink-0" />
                <span>Products & Retail</span>
              </NavLink>

              <NavLink
                to="/stores"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-black dark:text-white font-extrabold bg-zinc-100 dark:bg-zinc-800 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <MapPin className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                <span>Salons & Stores</span>
              </NavLink>

              <NavLink
                to="/membership"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-black dark:text-white font-extrabold bg-zinc-100 dark:bg-zinc-800 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <Crown className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                <span>VIP Membership</span>
              </NavLink>

              <NavLink
                to="/styles"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-black dark:text-white font-extrabold bg-zinc-100 dark:bg-zinc-800 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <Sparkles className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                <span>Styles Lookbook</span>
              </NavLink>

              {/* Dedicated Customer Section: My Appointments & My Orders */}
              <div className="pt-3 pb-1 border-t border-zinc-200 dark:border-zinc-800 mt-2">
                <div className="px-4 text-[10px] font-extrabold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
                  Customer Hub
                </div>
              </div>

              <NavLink
                to="/account?tab=appointments"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive && (location.search.includes("appointments") || location.search.includes("bookings"))
                      ? "text-black dark:text-white font-extrabold bg-amber-500/15 border border-amber-500/30 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Calendar className="h-4.5 w-4.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <span>My Appointments</span>
                </div>
                <span className="text-[10px] bg-amber-500/20 text-amber-700 dark:text-amber-300 px-2 py-0.5 rounded-full font-bold">
                  Bookings
                </span>
              </NavLink>

              <NavLink
                to="/account?tab=orders"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive && location.search.includes("orders")
                      ? "text-black dark:text-white font-extrabold bg-amber-500/15 border border-amber-500/30 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <ShoppingBag className="h-4.5 w-4.5 text-brand shrink-0" />
                  <span>My Orders</span>
                </div>
                <span className="text-[10px] bg-brand/15 text-brand px-2 py-0.5 rounded-full font-bold">
                  Orders
                </span>
              </NavLink>

              <NavLink
                to="/account"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive && !location.search.includes("tab=")
                      ? "text-black dark:text-white font-extrabold bg-zinc-100 dark:bg-zinc-800 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <User className="h-4.5 w-4.5 text-slate-700 dark:text-slate-300 shrink-0" />
                <span>My Profile & Wallet</span>
              </NavLink>

              {/* Dedicated Salon Management Section */}
              <div className="pt-3 pb-1 border-t border-zinc-200 dark:border-zinc-800 mt-2">
                <div className="px-4 text-[10px] font-extrabold tracking-wider uppercase text-zinc-500 dark:text-zinc-400">
                  Salon Management
                </div>
              </div>

              <NavLink
                to="/admin"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive
                      ? "text-black dark:text-white font-extrabold bg-amber-500/15 border border-amber-500/30 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <ShieldCheck className="h-4.5 w-4.5 text-amber-500 shrink-0" />
                <span>Admin & Staff Portal</span>
              </NavLink>
            </div>

            {/* Bottom Actions */}
            <div className="mt-auto border-t border-zinc-200 dark:border-zinc-800 pt-3 space-y-2">
              <PwaInstallButton kind="customer" className="w-full justify-center rounded-full text-xs font-bold" />
              <div className="text-center text-[11px] font-bold text-black/70 dark:text-white/70">
                G-Spirit Care · +91 1800 266 5300
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
