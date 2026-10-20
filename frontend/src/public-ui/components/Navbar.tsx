import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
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
  Trash2,
  Clock
} from "lucide-react";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { usePublicNotifications, PublicNotificationItem } from "@/contexts/PublicNotificationsContext";

const links = [
  { to: "/services", label: "Services" },
  { to: "/products", label: "Products" },
  { to: "/stores", label: "Salons" },
  { to: "/membership", label: "Membership" },
] as const;

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<PublicNotificationItem | null>(null);
  const location = useLocation();
  const navigate = useNavigate();

  const {
    publicNotifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    dismissNotificationUser,
    isRead,
  } = usePublicNotifications();

  // Close detail modal on Escape key
  useEffect(() => {
    if (!selectedNotification) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setSelectedNotification(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedNotification]);

  const handleOpenNotificationDetail = (item: PublicNotificationItem) => {
    if (!isRead(item.id)) {
      markAsRead(item.id);
    }
    setSelectedNotification(item);
  };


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
      <Dialog
        open={notificationsOpen}
        onOpenChange={(open) => {
          setNotificationsOpen(open);
          if (!open) setSelectedNotification(null);
        }}
      >
        <DialogContent
          onEscapeKeyDown={(e) => {
            if (selectedNotification) {
              e.preventDefault();
              setSelectedNotification(null);
            }
          }}
          className="max-w-md max-h-[85vh] flex flex-col rounded-2xl bg-card border-border p-4 sm:p-6 overflow-hidden relative"
        >
          <DialogHeader className="pb-3 border-b border-border/50">
            <div className="flex items-center justify-between">
              <DialogTitle className="flex items-center gap-2 text-base font-bold">
                <Bell className="h-4 w-4 text-amber-500" /> Notifications
              </DialogTitle>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={markAllAsRead}
                  className="text-[11px] font-bold text-amber-600 hover:text-amber-500 transition-colors"
                >
                  Mark all read
                </button>
              )}
            </div>
            <DialogDescription className="text-xs text-muted-foreground mt-0.5">
              Latest salon updates and announcements
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2.5 mt-3 overflow-y-auto pr-1 flex-1 max-h-[55vh]">
            {publicNotifications.length === 0 ? (
              <div className="text-center py-10">
                <Bell className="h-9 w-9 text-muted-foreground mx-auto mb-2 opacity-30" />
                <p className="text-xs font-semibold text-foreground">You're all caught up!</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">No notifications right now.</p>
              </div>
            ) : (
              publicNotifications.map((item) => {
                const read = isRead(item.id);
                const formattedDate = new Date(item.createdAt).toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={item.id}
                    onClick={() => handleOpenNotificationDetail(item)}
                    className={`rounded-xl border p-3.5 flex flex-col gap-1.5 transition-all duration-200 cursor-pointer ${
                      read
                        ? 'border-border/50 bg-muted/15 text-muted-foreground hover:bg-muted/30 hover:border-border'
                        : 'border-amber-500/40 bg-card shadow-2xs ring-1 ring-amber-500/20 hover:border-amber-500/70 hover:shadow-xs'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${
                            read ? 'bg-muted text-muted-foreground' : 'bg-amber-500/10 text-amber-500'
                          }`}
                        >
                          <Bell className="h-3.5 w-3.5" />
                        </div>
                        <h4
                          className={`text-xs sm:text-sm font-bold leading-snug truncate ${
                            read ? 'text-foreground/80' : 'text-foreground'
                          }`}
                        >
                          {item.title}
                        </h4>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {!read ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-[#FF3B69] text-white shadow-2xs">
                            <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                            NEW
                          </span>
                        ) : (
                          /* Remove button ONLY on notifications the user has already read */
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              dismissNotificationUser(item.id);
                              if (selectedNotification?.id === item.id) {
                                setSelectedNotification(null);
                              }
                            }}
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-rose-500 hover:text-rose-600 hover:bg-rose-500/10 px-2 py-0.5 rounded-md transition-colors"
                            title="Remove notification"
                            aria-label="Remove notification"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Remove</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {item.message && (
                      <p
                        className={`text-xs leading-relaxed pl-9 line-clamp-2 ${
                          read ? 'text-muted-foreground/80' : 'text-foreground/90'
                        }`}
                      >
                        {item.message}
                      </p>
                    )}

                    <div className="flex items-center justify-between pl-9 pt-1 text-[10px] text-muted-foreground">
                      <span>{formattedDate}</span>
                      <span className="font-medium">
                        {read ? 'Read' : 'Unread'}
                      </span>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-3 border-t border-border/50">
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

          {/* Notification Detail Modal View (Nested inside DialogContent to guarantee pointer events & smooth back navigation) */}
          {selectedNotification && (
            <div
              className="absolute inset-0 z-50 bg-white dark:bg-zinc-900 rounded-2xl p-5 sm:p-6 flex flex-col animate-in fade-in zoom-in-95 duration-150"
              role="dialog"
              aria-modal="true"
              aria-labelledby="notification-detail-title"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Close button in top-right corner */}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedNotification(null);
                }}
                className="absolute top-4 right-4 h-8 w-8 rounded-full bg-stone-100 dark:bg-zinc-800 text-stone-500 hover:text-stone-900 dark:hover:text-stone-100 hover:bg-stone-200 dark:hover:bg-zinc-700 flex items-center justify-center transition-colors shadow-2xs z-20 cursor-pointer"
                aria-label="Close notification details"
                title="Close"
              >
                <X className="h-4 w-4" />
              </button>

              {/* Header: Icon, Announcement Pill, Title, Date & Read status */}
              <div className="pr-8 shrink-0">
                <div className="flex items-center gap-2 mb-2">
                  <div className="h-7 w-7 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center shrink-0">
                    <Bell className="h-3.5 w-3.5" />
                  </div>
                  <span className="text-[10px] font-bold tracking-wider uppercase text-amber-600 dark:text-amber-400">
                    Salon Announcement
                  </span>
                </div>

                <h3
                  id="notification-detail-title"
                  className="text-base sm:text-lg font-bold text-stone-900 dark:text-stone-100 leading-snug break-words"
                >
                  {selectedNotification.title}
                </h3>

                <div className="flex items-center gap-2.5 flex-wrap mt-2 text-[11px] text-stone-500 dark:text-zinc-400">
                  <div className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    <span>
                      {new Date(selectedNotification.createdAt).toLocaleDateString(undefined, {
                        weekday: 'short',
                        month: 'short',
                        day: 'numeric',
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                    <CheckCircle2 className="h-2.5 w-2.5" /> Read
                  </span>
                </div>
              </div>

              <div className="h-px bg-stone-200/80 dark:bg-zinc-800 my-4 shrink-0" />

              {/* Scrollable Message Content */}
              <div className="flex-1 overflow-y-auto pr-1">
                <p className="text-sm text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-wrap break-words">
                  {selectedNotification.message || 'No additional message details provided.'}
                </p>
              </div>

              {/* Footer Action: Back to Notifications */}
              <div className="pt-3 mt-3 border-t border-stone-200/80 dark:border-zinc-800 shrink-0">
                <button
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSelectedNotification(null);
                  }}
                  className="w-full py-2.5 rounded-xl bg-stone-100 dark:bg-zinc-800 hover:bg-stone-200 dark:hover:bg-zinc-700 text-xs font-bold text-stone-800 dark:text-stone-200 transition-colors text-center cursor-pointer active:scale-[0.99]"
                  aria-label="Back to Notifications list"
                >
                  Back to Notifications
                </button>
              </div>
            </div>
          )}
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
