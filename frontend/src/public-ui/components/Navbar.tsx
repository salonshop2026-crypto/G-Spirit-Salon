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
  Trash2,
  Clock,
  ArrowLeft,
  Heart
} from "lucide-react";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { usePublicNotifications, PublicNotificationItem } from "@/contexts/PublicNotificationsContext";
import { useCart } from "@/contexts/CartContext";
import { CartDrawer } from "./CartDrawer";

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

  const { totalItemsCount, isCartOpen, setIsCartOpen } = useCart();

  const [likedCount, setLikedCount] = useState<number>(() => {
    try {
      const saved = localStorage.getItem("gspirit_liked_products");
      if (saved) {
        const list = JSON.parse(saved);
        return Array.isArray(list) ? list.length : 0;
      }
    } catch {
      return 0;
    }
    return 0;
  });

  useEffect(() => {
    const syncLikes = () => {
      try {
        const saved = localStorage.getItem("gspirit_liked_products");
        if (saved) {
          const list = JSON.parse(saved);
          setLikedCount(Array.isArray(list) ? list.length : 0);
          return;
        }
      } catch {
        // fallback
      }
      setLikedCount(0);
    };

    window.addEventListener("gspirit_liked_updated", syncLikes);
    return () => window.removeEventListener("gspirit_liked_updated", syncLikes);
  }, []);

  const {
    publicNotifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    dismissNotificationUser,
    isRead,
  } = usePublicNotifications();

  // Prevent background scrolling while notification drawer, cart drawer or left sidebar is open
  useEffect(() => {
    if (notificationsOpen || open || isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [notificationsOpen, open, isCartOpen]);

  // Handle Escape key navigation
  useEffect(() => {
    if (!notificationsOpen && !open && !isCartOpen) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (selectedNotification) {
          // If viewing details, back to list
          setSelectedNotification(null);
        } else if (notificationsOpen) {
          // If viewing notification list, close drawer
          setNotificationsOpen(false);
        } else if (isCartOpen) {
          // If shopping bag is open, close bag
          setIsCartOpen(false);
        } else if (open) {
          // If left sidebar open, close it
          setOpen(false);
        }
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [selectedNotification, notificationsOpen, open, isCartOpen, setIsCartOpen]);

  const handleOpenNotificationDetail = (item: PublicNotificationItem) => {
    if (!isRead(item.id)) {
      markAsRead(item.id);
    }
    setSelectedNotification(item);
  };


  return (
    <>
      <header className="sticky top-0 z-40 border-b border-[#EAE4D9] bg-[#FAF8F5]/95 backdrop-blur-md">
        <div className="container-x flex h-[68px] sm:h-[74px] items-center justify-between gap-3 px-2 sm:px-4">
          {/* Top Left: Squircle Sidebar Menu Button + Desktop Branding */}
          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <button
              aria-label="Toggle Sidebar Menu"
              onClick={() => {
                setOpen(true);
                setNotificationsOpen(false);
                setSelectedNotification(null);
              }}
              className="grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-2xl bg-white border border-[#EAE4D9] text-stone-900 shadow-2xs hover:bg-[#F4EFE6] transition-all active:scale-95 cursor-pointer"
            >
              <Menu className="h-5 w-5 text-stone-900" />
            </button>

            {/* Desktop Brand Logo & Typography (md+) */}
            <Link to="/" className="hidden md:inline-flex items-center gap-2.5 group">
              <div className="relative h-10 w-10 sm:h-11 sm:w-11 rounded-full bg-gradient-to-tr from-[#C9982E] via-[#F5D580] to-[#E5B558] p-[1.5px] shadow-xs shrink-0 flex items-center justify-center">
                <div className="h-full w-full rounded-full bg-gradient-to-b from-[#FAF5EB] via-[#F4E3BD] to-[#E9CA7C] flex items-center justify-center relative overflow-hidden">
                  <span className="font-serif font-black text-stone-950 text-xl sm:text-2xl tracking-tighter leading-none -mt-0.5">
                    G
                  </span>
                  <Crown className="h-2.5 w-2.5 text-stone-900 absolute top-1 right-2 fill-stone-900" />
                </div>
              </div>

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

          {/* Center: Mobile Branding (< md) OR Desktop Navigation Links (md+) */}
          <div className="flex-1 min-w-0 px-2 flex justify-center">
            {/* Mobile Branding (< md) */}
            <Link to="/" className="inline-flex md:hidden items-center justify-center gap-2.5 group">
              <div className="relative h-10 w-10 rounded-full bg-gradient-to-tr from-[#C9982E] via-[#F5D580] to-[#E5B558] p-[1.5px] shadow-xs shrink-0 flex items-center justify-center">
                <div className="h-full w-full rounded-full bg-gradient-to-b from-[#FAF5EB] via-[#F4E3BD] to-[#E9CA7C] flex items-center justify-center relative overflow-hidden">
                  <span className="font-serif font-black text-stone-950 text-xl tracking-tighter leading-none -mt-0.5">
                    G
                  </span>
                  <Crown className="h-2.5 w-2.5 text-stone-900 absolute top-1 right-2 fill-stone-900" />
                </div>
              </div>

              <div className="flex flex-col text-left">
                <span className="font-cinzel text-lg font-bold tracking-widest text-stone-900 leading-none">
                  G-SPIRIT
                </span>
                <span className="text-[9px] tracking-[0.38em] font-medium text-stone-500 uppercase leading-tight mt-0.5">
                  SALON
                </span>
              </div>
            </Link>

            {/* Desktop Navigation Menu (md+) */}
            <nav className="hidden md:flex items-center gap-6 lg:gap-8">
              <NavLink
                to="/services"
                className={({ isActive }) =>
                  `text-xs lg:text-sm font-semibold tracking-wide transition-colors py-1 relative ${
                    isActive
                      ? "text-[#A8792F] font-bold"
                      : "text-stone-700 hover:text-stone-950"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Services</span>
                    {isActive && (
                      <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-[#C9982E] rounded-full" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink
                to="/products"
                className={({ isActive }) =>
                  `text-xs lg:text-sm font-semibold tracking-wide transition-colors py-1 relative ${
                    isActive
                      ? "text-[#A8792F] font-bold"
                      : "text-stone-700 hover:text-stone-950"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Store</span>
                    {isActive && (
                      <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-[#C9982E] rounded-full" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink
                to="/styles"
                className={({ isActive }) =>
                  `text-xs lg:text-sm font-semibold tracking-wide transition-colors py-1 relative ${
                    isActive
                      ? "text-[#A8792F] font-bold"
                      : "text-stone-700 hover:text-stone-950"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Styles</span>
                    {isActive && (
                      <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-[#C9982E] rounded-full" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink
                to="/stores"
                className={({ isActive }) =>
                  `text-xs lg:text-sm font-semibold tracking-wide transition-colors py-1 relative ${
                    isActive
                      ? "text-[#A8792F] font-bold"
                      : "text-stone-700 hover:text-stone-950"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Salons</span>
                    {isActive && (
                      <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-[#C9982E] rounded-full" />
                    )}
                  </>
                )}
              </NavLink>

              <NavLink
                to="/membership"
                className={({ isActive }) =>
                  `text-xs lg:text-sm font-semibold tracking-wide transition-colors py-1 relative ${
                    isActive
                      ? "text-[#A8792F] font-bold"
                      : "text-stone-700 hover:text-stone-950"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>Membership</span>
                    {isActive && (
                      <span className="absolute -bottom-1 inset-x-0 h-0.5 bg-[#C9982E] rounded-full" />
                    )}
                  </>
                )}
              </NavLink>
            </nav>
          </div>

          {/* Top Right: Book Appointment CTA + Cart / Bag Icon & Notification Bell */}
          <div className="flex items-center justify-end gap-2 sm:gap-3 shrink-0">
            {/* Book Appointment CTA on Desktop */}
            <Link
              to="/services"
              className="hidden lg:inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#C9982E] via-[#DDB04E] to-[#B38328] hover:from-[#B88722] hover:to-[#9F721E] text-stone-950 font-serif font-bold text-xs tracking-wider shadow-2xs hover:shadow-md transition-all active:scale-95"
            >
              <Calendar className="h-3.5 w-3.5 text-stone-950" />
              <span>Book Appointment</span>
            </Link>

            {/* Cart / Bag Icon */}
            <button
              onClick={() => {
                setIsCartOpen(true);
                setNotificationsOpen(false);
                setOpen(false);
              }}
              className="relative grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-2xl bg-white border border-[#EAE4D9] text-stone-900 shadow-2xs hover:bg-[#F4EFE6] transition-all active:scale-95 cursor-pointer"
              title="Shopping Bag"
              aria-label="Shopping Bag"
            >
              <ShoppingBag className="h-5 w-5 text-stone-900" />
              {totalItemsCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C9982E] text-stone-950 text-[10px] font-black flex items-center justify-center ring-2 ring-white shadow-xs">
                  {totalItemsCount > 99 ? '99+' : totalItemsCount}
                </span>
              )}
            </button>

            {/* Notification Bell */}
            <button
              onClick={() => {
                setNotificationsOpen(true);
                setOpen(false);
                setIsCartOpen(false);
              }}
              className="relative grid h-10 w-10 sm:h-11 sm:w-11 place-items-center rounded-2xl bg-white border border-[#EAE4D9] text-stone-900 shadow-2xs hover:bg-[#F4EFE6] transition-all active:scale-95 cursor-pointer"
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

      {/* Notification Slide-over Drawer - Opens from RIGHT */}
      {notificationsOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => {
            setNotificationsOpen(false);
            setSelectedNotification(null);
          }}
          role="dialog"
          aria-modal="true"
          aria-label="Salon Notifications"
        >
          <aside
            className="ml-auto flex h-full w-full sm:w-[420px] max-w-[100vw] sm:max-w-[420px] flex-col bg-white dark:bg-zinc-900 shadow-2xl border-l border-stone-200 dark:border-zinc-800 animate-in slide-in-from-right duration-200 relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Notification Drawer Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-2xl bg-[#F5B800] grid place-items-center text-stone-950 shrink-0 shadow-xs">
                  <Bell className="h-5 w-5 fill-stone-950 text-stone-950" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="font-bold text-xl tracking-tight text-stone-900 dark:text-stone-100 leading-none">
                      Notifications
                    </h2>
                    {unreadCount > 0 && (
                      <span className="px-1.5 py-0.5 rounded-full bg-[#FF3B69] text-white text-[10px] font-black">
                        {unreadCount}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-stone-500 dark:text-zinc-400 mt-1">
                    Updates, exclusive offers & announcements
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1">
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllAsRead}
                    className="text-[11px] font-bold text-amber-600 dark:text-amber-400 hover:text-amber-500 px-2 py-1 rounded-md hover:bg-amber-500/10 transition-colors mr-1"
                  >
                    Mark all read
                  </button>
                )}
                <button
                  type="button"
                  aria-label="Close notifications"
                  onClick={() => {
                    setNotificationsOpen(false);
                    setSelectedNotification(null);
                  }}
                  className="p-1 rounded-full text-stone-900 dark:text-stone-100 hover:bg-stone-100 dark:hover:bg-zinc-800 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            {/* Scrollable Notification List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {publicNotifications.length === 0 ? (
                <div className="text-center py-16 px-4 flex flex-col items-center justify-center">
                  <div className="h-14 w-14 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-3">
                    <Bell className="h-7 w-7 opacity-70" />
                  </div>
                  <p className="text-sm font-bold text-foreground">You're all caught up!</p>
                  <p className="text-xs text-muted-foreground mt-1 max-w-[220px]">
                    No notifications or updates right now. Check back soon for exclusive salon offers.
                  </p>
                </div>
              ) : (
                publicNotifications.map((item) => {
                  const read = isRead(item.id);
                  const formattedDate = new Date(item.createdAt).toLocaleString(undefined, {
                    month: 'short',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  });

                  return (
                    <div
                      key={item.id}
                      onClick={() => handleOpenNotificationDetail(item)}
                      className={`rounded-2xl border p-4 flex flex-col transition-all duration-150 cursor-pointer active:scale-[0.99] select-none ${
                        read
                          ? 'border-stone-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-stone-800 hover:bg-stone-50/70 dark:hover:bg-zinc-800/60 shadow-2xs'
                          : 'border-amber-400/80 bg-gradient-to-br from-amber-50/70 to-white dark:from-amber-950/20 dark:to-zinc-900 shadow-2xs ring-1 ring-amber-400/40 hover:shadow-xs'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5 min-w-0">
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 ${
                              read
                                ? 'bg-stone-100 dark:bg-zinc-800 text-stone-400 dark:text-zinc-400'
                                : 'bg-[#FEF3C7] text-[#D97706]'
                            }`}
                          >
                            <Bell className="h-4 w-4" />
                          </div>
                          <h4
                            className={`text-sm font-bold leading-snug truncate ${
                              read ? 'text-stone-800 dark:text-stone-200' : 'text-stone-900 dark:text-white'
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
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                dismissNotificationUser(item.id);
                                if (selectedNotification?.id === item.id) {
                                  setSelectedNotification(null);
                                }
                              }}
                              className="inline-flex items-center gap-1 text-xs font-normal text-[#FF4D6D] hover:text-[#E63956] transition-colors"
                              title="Remove notification"
                              aria-label="Remove notification"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                              <span>Remove</span>
                            </button>
                          )}
                        </div>
                      </div>

                      {item.message && (
                        <p
                          className={`text-xs leading-relaxed pl-10 mt-1 line-clamp-2 ${
                            read ? 'text-stone-600 dark:text-zinc-400' : 'text-stone-700 dark:text-zinc-300'
                          }`}
                        >
                          {item.message}
                        </p>
                      )}

                      <div className="flex items-center justify-between pl-10 mt-2 text-[11px]">
                        <span className="text-stone-400 dark:text-zinc-500">{formattedDate}</span>
                        <span
                          className={`font-medium ${
                            read ? 'text-stone-600 dark:text-zinc-400' : 'text-amber-600 dark:text-amber-400 font-bold'
                          }`}
                        >
                          {read ? 'Read' : 'Unread'}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Notification Drawer Bottom Footer */}
            <div className="p-4 border-t border-stone-200 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => {
                  setNotificationsOpen(false);
                  navigate("/services");
                }}
                className="w-full py-3.5 rounded-2xl bg-[#1C1B1F] hover:bg-black text-white text-xs font-bold transition-all shadow-xs active:scale-[0.99] flex items-center justify-center gap-2"
              >
                <Scissors className="h-4 w-4" />
                <span>Explore Salon Services</span>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Centered Notification Detail Modal Popup (Overlays drawer, keeps drawer open behind it) */}
      {selectedNotification && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center p-3 sm:p-4 bg-black/50 backdrop-blur-xs animate-in fade-in duration-150"
          onClick={() => setSelectedNotification(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="notification-detail-title"
        >
          <div
            className="relative w-full max-w-sm sm:max-w-md max-h-[88vh] bg-white dark:bg-zinc-900 rounded-3xl shadow-2xl border border-stone-200/90 dark:border-zinc-800 flex flex-col overflow-hidden animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between px-4 sm:px-5 py-3.5 border-b border-stone-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900">
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-xs font-semibold text-stone-800 dark:text-stone-200 shadow-2xs hover:bg-stone-50 dark:hover:bg-zinc-700 active:scale-95 transition-all"
                aria-label="Back to notifications"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>Back</span>
              </button>

              <span className="text-[11px] font-bold tracking-wider uppercase text-stone-500 dark:text-zinc-400">
                NOTIFICATION DETAILS
              </span>

              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="grid h-8 w-8 place-items-center rounded-full border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-stone-600 dark:text-stone-300 hover:bg-stone-100 dark:hover:bg-zinc-700 transition-colors shadow-2xs"
                aria-label="Close notification details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-3.5">
              {/* Category Announcement Badge */}
              <div className="flex items-center gap-2">
                <div className="h-7 w-7 rounded-full bg-[#FEF3C7] dark:bg-amber-950/40 text-[#D97706] dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Bell className="h-3.5 w-3.5" />
                </div>
                <span className="text-[11px] font-bold tracking-wider uppercase text-[#D97706] dark:text-amber-400">
                  SALON ANNOUNCEMENT
                </span>
              </div>

              {/* Title */}
              <h3
                id="notification-detail-title"
                className="text-lg sm:text-xl font-bold text-stone-900 dark:text-stone-100 leading-snug break-words"
              >
                {selectedNotification.title}
              </h3>

              {/* Timestamp & Read Badge */}
              <div className="flex items-center gap-2.5 flex-wrap text-xs text-stone-500 dark:text-zinc-400">
                <div className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-stone-400" />
                  <span>
                    {new Date(selectedNotification.createdAt).toLocaleString(undefined, {
                      weekday: 'short',
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-medium text-[#059669] dark:text-emerald-400 bg-[#ECFDF5] dark:bg-emerald-950/40 border border-[#A7F3D0] dark:border-emerald-800 px-2.5 py-0.5 rounded-full">
                  <CheckCircle2 className="h-3 w-3" /> Read
                </span>
              </div>

              <div className="h-px bg-stone-200/80 dark:bg-zinc-800 my-3" />

              {/* Message Box */}
              <div className="rounded-2xl border border-stone-200/90 dark:border-zinc-800 bg-[#FAFAFA] dark:bg-zinc-800/40 p-4 sm:p-5">
                <p className="text-xs sm:text-sm text-stone-700 dark:text-stone-300 leading-relaxed whitespace-pre-wrap break-words">
                  {selectedNotification.message || 'No additional message details provided.'}
                </p>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="p-4 sm:p-5 border-t border-stone-200/80 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedNotification(null)}
                className="w-full py-3 rounded-2xl border border-stone-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 hover:bg-stone-50 dark:hover:bg-zinc-700 text-xs font-bold text-stone-900 dark:text-stone-100 transition-colors shadow-2xs text-center"
              >
                Back to Notifications
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedNotification(null);
                  setNotificationsOpen(false);
                  navigate("/services");
                }}
                className="w-full py-3 rounded-2xl bg-[#1C1B1F] dark:bg-amber-500 hover:bg-black dark:hover:bg-amber-400 text-white dark:text-stone-950 text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-2 active:scale-[0.99]"
              >
                <Scissors className="h-3.5 w-3.5" />
                <span>Explore Salon Services</span>
              </button>
            </div>
          </div>
        </div>
      )}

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
                <span>Store</span>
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

              {/* Favorites / Liked Materials Option */}
              <NavLink
                to="/account?tab=favorites"
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-bold transition-colors ${
                    isActive && location.search.includes("favorites")
                      ? "text-black dark:text-white font-extrabold bg-rose-500/15 border border-rose-500/30 shadow-xs"
                      : "text-black dark:text-white hover:bg-zinc-100/80 dark:hover:bg-zinc-800/80"
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Heart className="h-4.5 w-4.5 text-rose-500 shrink-0 fill-rose-500/20" />
                  <span>Favorites</span>
                </div>
                {likedCount > 0 ? (
                  <span className="text-[10px] bg-rose-500/20 text-rose-700 dark:text-rose-300 px-2 py-0.5 rounded-full font-bold">
                    {likedCount} {likedCount === 1 ? 'item' : 'items'}
                  </span>
                ) : (
                  <span className="text-[10px] bg-zinc-100 dark:bg-zinc-800 text-zinc-500 px-2 py-0.5 rounded-full font-bold">
                    Wishlist
                  </span>
                )}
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
      {/* Shopping Bag Slide-Over Drawer */}
      <CartDrawer />
    </>
  );
}
