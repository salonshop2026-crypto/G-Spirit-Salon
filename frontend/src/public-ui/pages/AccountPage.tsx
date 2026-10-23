import { useState, useEffect, useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { 
  Sparkles, 
  CheckCircle2, 
  Wallet, 
  Calendar, 
  Gift, 
  LogOut, 
  ShoppingBag, 
  Clock, 
  MapPin, 
  User, 
  Truck, 
  Package, 
  FileText, 
  RefreshCw, 
  ShieldCheck,
  Percent,
  Scissors,
  Bookmark,
  Trash2,
  ExternalLink,
  Heart
} from "lucide-react";
import { useStyles } from "@/contexts/StylesContext";
import { useStore } from "@/contexts/StoreContext";
import { ProductCard } from "../components/ProductCard";
import { products as staticProducts, productImg } from "../data";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useServices } from "@/contexts/ServicesContext";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

type AccountTab = "appointments" | "orders" | "favorites" | "saved" | "profile";

export function AccountPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const tabParam = searchParams.get("tab");

  const { styles, savedStyleIds, toggleSaveStyle } = useStyles();
  const { products: storeProducts } = useStore();
  const { services, catalogError } = useServices();
  const [bookingName, setBookingName] = useState('');
  const [bookingDate, setBookingDate] = useState('');
  const [bookingTime, setBookingTime] = useState('');
  const [bookingNotes, setBookingNotes] = useState('');
  const [isBooking, setIsBooking] = useState(false);
  const [selectedBookingIds, setSelectedBookingIds] = useState<string[]>(() => {
    try {
      const parsed: unknown = JSON.parse(sessionStorage.getItem('saloniq_public_booking_service_ids') || '[]');
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
    } catch {
      return [];
    }
  });
  const selectedBookingServices = useMemo(
    () => services.filter(service => service.isActive !== false && selectedBookingIds.includes(service.id)),
    [selectedBookingIds, services],
  );

  const submitPublicBooking = async (event: React.FormEvent) => {
    event.preventDefault();
    if (catalogError || selectedBookingServices.length !== selectedBookingIds.length) {
      toast.error('The selected services are no longer valid for this salon.');
      return;
    }
    if (!isSupabaseConfigured || !bookingName.trim() || !bookingDate || !bookingTime) {
      toast.error('Please complete the booking details.');
      return;
    }
    setIsBooking(true);
    try {
      const numericIds = selectedBookingIds.map(Number);
      if (numericIds.some(id => !Number.isInteger(id) || id <= 0)) {
        throw new Error('Selected services have not been published yet.');
      }
      const { error } = await supabase.rpc('create_public_appointment', {
        p_service_ids: numericIds,
        p_customer_name: bookingName.trim(),
        p_customer_phone: customerPhone,
        p_appointment_date: bookingDate,
        p_appointment_time: bookingTime,
        p_notes: bookingNotes.trim() || null,
      });
      if (error) throw error;
      sessionStorage.removeItem('saloniq_public_booking_service_ids');
      setSelectedBookingIds([]);
      toast.success('Appointment requested successfully.');
      setBookingName('');
      setBookingDate('');
      setBookingTime('');
      setBookingNotes('');
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Unable to create the appointment.');
    } finally {
      setIsBooking(false);
    }
  };

  const [likedProductIds, setLikedProductIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("gspirit_liked_products");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const syncLikes = () => {
      try {
        const saved = localStorage.getItem("gspirit_liked_products");
        setLikedProductIds(saved ? JSON.parse(saved) : []);
      } catch {
        setLikedProductIds([]);
      }
    };

    window.addEventListener("gspirit_liked_updated", syncLikes);
    return () => window.removeEventListener("gspirit_liked_updated", syncLikes);
  }, []);

  const favoriteProducts = useMemo(() => {
    const all = [
      ...storeProducts.filter((p) => p.status !== "draft"),
      ...staticProducts.map((sp) => ({
        id: sp.id,
        name: sp.name,
        brand: sp.brand,
        category: sp.category,
        price: sp.price,
        stock: 12,
        image: productImg(sp.id),
        description: "",
        status: "active" as const,
        createdDate: "",
        cashback: sp.cashback,
      })),
    ];

    const uniqueMap = new Map();
    all.forEach((item) => {
      if (!uniqueMap.has(item.id)) uniqueMap.set(item.id, item);
    });

    return likedProductIds
      .map((id) => uniqueMap.get(id))
      .filter(Boolean);
  }, [likedProductIds, storeProducts]);

  const [activeTab, setActiveTab] = useState<AccountTab>(() => {
    if (tabParam === "orders") return "orders";
    if (tabParam === "favorites" || tabParam === "wishlist") return "favorites";
    if (tabParam === "saved") return "saved";
    if (tabParam === "profile") return "profile";
    return "appointments";
  });

  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [authStep, setAuthStep] = useState<"phone" | "otp">("phone");
  const [resendTimer, setResendTimer] = useState(0);
  const [isVerifying, setIsVerifying] = useState(false);

  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return !!localStorage.getItem("enrich_customer_phone");
  });
  const [customerPhone, setCustomerPhone] = useState(() => {
    return localStorage.getItem("enrich_customer_phone") || "";
  });

  // Countdown timer for OTP resend
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [resendTimer]);

  // Sync with searchParams
  useEffect(() => {
    if (tabParam === "orders") {
      setActiveTab("orders");
    } else if (tabParam === "favorites" || tabParam === "wishlist") {
      setActiveTab("favorites");
    } else if (tabParam === "saved" || tabParam === "bookmarks") {
      setActiveTab("saved");
    } else if (tabParam === "appointments" || tabParam === "bookings") {
      setActiveTab("appointments");
    } else if (tabParam === "profile") {
      setActiveTab("profile");
    }
  }, [tabParam]);

  const handleTabChange = (tab: AccountTab) => {
    setActiveTab(tab);
    setSearchParams({ tab });
  };

  // Step 1: Send OTP
  const handleSendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = phone.replace(/\D/g, "");
    if (clean.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }

    setAuthStep("otp");
    setResendTimer(30);
    toast.success(`Verification OTP sent to +91 ${clean}`, {
      description: "For demo verification: Your OTP is 123456",
      duration: 6000
    });
  };

  const handleResendOtp = () => {
    if (resendTimer > 0) return;
    const clean = phone.replace(/\D/g, "");
    setResendTimer(30);
    toast.success(`New OTP sent to +91 ${clean}`, {
      description: "Your OTP is 123456"
    });
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length < 6) {
      toast.error("Please enter the complete 6-digit OTP");
      return;
    }

    setIsVerifying(true);
    setTimeout(() => {
      if (otp === "123456") {
        const clean = phone.replace(/\D/g, "");
        localStorage.setItem("enrich_customer_phone", clean);
        window.dispatchEvent(new CustomEvent("saloniq_customer_auth", { detail: { phone: clean } }));
        setCustomerPhone(clean);
        setIsLoggedIn(true);
        toast.success(`Welcome back, +91 ${clean}!`, {
          description: "Signed in to your G-Spirit Customer Portal."
        });
      } else {
        toast.error("Invalid OTP. Please enter 123456.");
      }
      setIsVerifying(false);
    }, 400);
  };

  const handleSignOut = () => {
    localStorage.removeItem("enrich_customer_phone");
    window.dispatchEvent(new CustomEvent("saloniq_customer_auth", { detail: { phone: "" } }));
    setIsLoggedIn(false);
    setPhone("");
    setOtp("");
    setAuthStep("phone");
    toast.info("Signed out of your account.");
  };

  const handleRemoveSavedPost = async (styleId: string, styleTitle: string) => {
    await toggleSaveStyle(styleId, customerPhone);
    toast.info(`Removed "${styleTitle}" from saved posts`);
  };

  const savedPosts = styles.filter((s) => savedStyleIds.includes(s.id));

  if (isLoggedIn) {
    return (
      <main className="container-x max-w-2xl py-6 sm:py-10">
        {/* Customer Header Banner */}
        <div className="rounded-3xl border border-border bg-card p-5 sm:p-7 shadow-xs">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3.5">
              <div className="h-12 w-12 sm:h-14 sm:w-14 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 p-0.5 shadow-md flex items-center justify-center font-black text-slate-950 text-lg sm:text-xl">
                G
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    VIP Gold Client
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-bold px-2 py-0.5 rounded-full border border-emerald-500/20">
                    <ShieldCheck className="h-3 w-3" /> Verified
                  </span>
                </div>
                <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground mt-0.5">
                  +91 {customerPhone}
                </h1>
                <p className="text-[11px] sm:text-xs text-muted-foreground">
                  Valid across all 7 Flagship Salons · Expiry Oct 2027
                </p>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-muted/80 hover:bg-muted text-muted-foreground hover:text-foreground text-xs font-bold transition-all active:scale-95 border border-border/50"
              title="Sign Out"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Sign Out</span>
            </button>
          </div>

          {/* Navigation Tab Pills (5 Tabs) */}
          <div className="mt-6 grid grid-cols-2 sm:grid-cols-5 gap-1.5 sm:gap-2 p-1 rounded-2xl bg-muted/70 border border-border/60">
            <button
              onClick={() => handleTabChange("appointments")}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "appointments"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Calendar className="h-4 w-4 text-amber-500" />
              <span>Appointments</span>
              <span className="hidden sm:inline-block text-[10px] bg-amber-500/15 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded-full font-bold">
                1
              </span>
            </button>

            <button
              onClick={() => handleTabChange("orders")}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "orders"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ShoppingBag className="h-4 w-4 text-brand" />
              <span>Orders</span>
              <span className="hidden sm:inline-block text-[10px] bg-brand/15 text-brand px-1.5 py-0.5 rounded-full font-bold">
                2
              </span>
            </button>

            <button
              onClick={() => handleTabChange("favorites")}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "favorites"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Heart className="h-4 w-4 text-rose-500 fill-rose-500/20" />
              <span>Favorites</span>
              {favoriteProducts.length > 0 && (
                <span className="text-[10px] bg-rose-500/20 text-rose-700 dark:text-rose-300 px-1.5 py-0.5 rounded-full font-bold">
                  {favoriteProducts.length}
                </span>
              )}
            </button>

            <button
              onClick={() => handleTabChange("saved")}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "saved"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Bookmark className="h-4 w-4 text-amber-500" />
              <span>Saved Posts</span>
              {savedStyleIds.length > 0 && (
                <span className="text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-400 px-1.5 py-0.5 rounded-full font-bold">
                  {savedStyleIds.length}
                </span>
              )}
            </button>

            <button
              onClick={() => handleTabChange("profile")}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                activeTab === "profile"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Wallet className="h-4 w-4 text-emerald-500" />
              <span>Wallet</span>
            </button>
          </div>
        </div>

        {/* ============================================================== */}
        {/* TAB 1: MY APPOINTMENTS                                         */}
        {/* ============================================================== */}
        {activeTab === "appointments" && (
          <div className="mt-6 space-y-5 animate-in fade-in duration-200">
            {selectedBookingIds.length > 0 && (
              <form onSubmit={submitPublicBooking} className="rounded-2xl border border-amber-300 bg-amber-50/60 p-4 space-y-3">
                <div>
                  <h2 className="font-black text-foreground">Complete your appointment request</h2>
                  <p className="text-xs text-muted-foreground">
                    {selectedBookingServices.map(service => service.name).join(', ') || 'Validating selected services…'}
                  </p>
                </div>
                {catalogError && <p role="alert" className="text-xs font-semibold text-red-700">{catalogError}</p>}
                <div className="grid gap-2 sm:grid-cols-3">
                  <input required value={bookingName} onChange={e => setBookingName(e.target.value)} placeholder="Customer name" className="rounded-lg border bg-background px-3 py-2 text-sm" />
                  <input required type="date" min={new Date().toISOString().split('T')[0]} value={bookingDate} onChange={e => setBookingDate(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm" />
                  <input required type="time" value={bookingTime} onChange={e => setBookingTime(e.target.value)} className="rounded-lg border bg-background px-3 py-2 text-sm" />
                </div>
                <input value={bookingNotes} onChange={e => setBookingNotes(e.target.value)} placeholder="Optional notes" className="w-full rounded-lg border bg-background px-3 py-2 text-sm" />
                <button type="submit" disabled={isBooking || !!catalogError} className="rounded-full bg-amber-500 px-4 py-2 text-xs font-black text-slate-950 disabled:opacity-50">
                  {isBooking ? 'Requesting…' : 'Confirm Appointment'}
                </button>
              </form>
            )}
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-foreground">
                  My Salon Appointments
                </h2>
                <p className="text-xs text-muted-foreground">
                  View and manage your upcoming treatments and visit history
                </p>
              </div>
              <Link
                to="/services"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-maroon text-maroon-foreground text-xs font-bold hover:bg-maroon/90 transition-colors shadow-xs"
              >
                <Scissors className="h-3.5 w-3.5" /> Book Service
              </Link>
            </div>

            {/* Upcoming Appointment Card */}
            <div className="rounded-2xl border-2 border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-5 shadow-xs">
              <div className="flex items-center justify-between mb-3 pb-3 border-b border-amber-500/20">
                <div className="flex items-center gap-2">
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                  </span>
                  <span className="text-xs font-extrabold text-foreground tracking-wide uppercase">
                    Upcoming Appointment
                  </span>
                </div>
                <span className="text-xs font-bold text-amber-700 dark:text-amber-400">
                  #GS-APT-8421
                </span>
              </div>

              <div className="space-y-2">
                <div className="text-base sm:text-lg font-black text-foreground">
                  Master Haircut & Kérastase Fusio-Dose Ritual
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-muted-foreground">
                  <div className="flex items-center gap-2 font-medium">
                    <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                    <span className="text-foreground font-semibold">Tomorrow, 20 Oct · 11:30 AM (45m)</span>
                  </div>
                  <div className="flex items-center gap-2 font-medium">
                    <User className="h-4 w-4 text-amber-500 shrink-0" />
                    <span>Stylist: <strong className="text-foreground">Tejas K. (Master Stylist)</strong></span>
                  </div>
                  <div className="flex items-center gap-2 font-medium sm:col-span-2">
                    <MapPin className="h-4 w-4 text-amber-500 shrink-0" />
                    <span>G-Spirit Flagship Salon, Bandra West, Mumbai</span>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-amber-500/20 flex flex-wrap items-center justify-between gap-3">
                  <div className="text-xs">
                    <span className="text-muted-foreground">Total Payable:</span>{" "}
                    <span className="text-base font-black text-foreground">₹2,467</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() =>
                        toast.success("Reschedule request initiated", {
                          description: "Our salon concierge will contact you to select a new time slot."
                        })
                      }
                      className="px-3 py-1.5 rounded-full bg-background hover:bg-muted text-foreground text-xs font-bold border border-border shadow-xs transition-colors"
                    >
                      Reschedule
                    </button>
                    <Link
                      to="/stores"
                      className="px-3 py-1.5 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black shadow-xs transition-colors"
                    >
                      Get Directions
                    </Link>
                  </div>
                </div>
              </div>
            </div>

            {/* Past Appointments Section */}
            <div className="pt-2">
              <h3 className="text-sm font-bold text-foreground mb-3">Past Appointments</h3>
              <div className="space-y-3">
                <div className="rounded-2xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground font-semibold">12 Oct 2026</span>
                      <span className="inline-block h-1 w-1 rounded-full bg-muted-foreground/60" />
                      <span className="font-bold text-success flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Completed
                      </span>
                    </div>
                    <div className="font-bold text-foreground text-sm mt-1">
                      Global Colour & Balayage Glow
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Vikhroli Branch · Stylist: Rahul S. · ₹3,780
                    </div>
                  </div>

                  <Link
                    to="/services"
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-colors"
                  >
                    <RefreshCw className="h-3 w-3 text-amber-500" /> Re-book Service
                  </Link>
                </div>

                <div className="rounded-2xl border border-border bg-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
                  <div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-muted-foreground font-semibold">28 Sep 2026</span>
                      <span className="inline-block h-1 w-1 rounded-full bg-muted-foreground/60" />
                      <span className="font-bold text-success flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" /> Completed
                      </span>
                    </div>
                    <div className="font-bold text-foreground text-sm mt-1">
                      Hydrating Facial & Scalp Therapy
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      Powai Salon · Stylist: Priya M. · ₹1,850
                    </div>
                  </div>

                  <Link
                    to="/services"
                    className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-colors"
                  >
                    <RefreshCw className="h-3 w-3 text-amber-500" /> Re-book Service
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 2: MY ORDERS                                               */}
        {/* ============================================================== */}
        {activeTab === "orders" && (
          <div className="mt-6 space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-foreground">
                  My Retail Orders
                </h2>
                <p className="text-xs text-muted-foreground">
                  Track deliveries and view invoices for haircare & skincare products
                </p>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-maroon text-maroon-foreground text-xs font-bold hover:bg-maroon/90 transition-colors shadow-xs"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Visit Store
              </Link>
            </div>

            {/* Active Order in Transit */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div>
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">
                    Order #GS-ORD-9104
                  </span>
                  <div className="text-[11px] text-muted-foreground">Placed on 18 Oct 2026</div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/30 text-xs font-bold">
                  <Truck className="h-3.5 w-3.5" /> Out for Delivery
                </span>
              </div>

              {/* Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-xl bg-muted grid place-items-center shrink-0">
                      <Package className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-bold text-foreground">Kérastase Chroma Absolu Bain Respect (250 ml)</div>
                      <div className="text-[11px] text-muted-foreground">Qty: 1 · Brand: Kérastase</div>
                    </div>
                  </div>
                  <span className="font-bold text-foreground">₹3,400</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2.5">
                    <div className="h-10 w-10 rounded-xl bg-muted grid place-items-center shrink-0">
                      <Package className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <div>
                      <div className="font-bold text-foreground">Redken Acidic Bonding Concentrate Conditioner</div>
                      <div className="text-[11px] text-muted-foreground">Qty: 1 · Brand: Redken</div>
                    </div>
                  </div>
                  <span className="font-bold text-foreground">₹2,500</span>
                </div>
              </div>

              {/* Promo Cashback alert */}
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-500/20 p-2.5 flex items-center gap-2 text-xs text-emerald-700 dark:text-emerald-300 font-medium">
                <Percent className="h-4 w-4 shrink-0 text-emerald-500" />
                <span>100% Product Cashback applied: ₹5,000 salon service voucher active in your wallet!</span>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-border">
                <div className="text-xs">
                  <span className="text-muted-foreground">Total Paid:</span>{" "}
                  <span className="text-base font-black text-foreground">₹5,900</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      toast.info("Shipment Tracking", {
                        description: "Package dispatched from Mumbai Central Hub. Delivery expected today by 6:00 PM."
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-foreground text-background text-xs font-bold shadow-xs hover:bg-foreground/90 transition-colors"
                  >
                    Track Delivery
                  </button>
                  <button
                    onClick={() =>
                      toast.success("Invoice Ready", {
                        description: "Invoice #GS-ORD-9104 sent to your registered WhatsApp & Email."
                      })
                    }
                    className="px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-foreground text-xs font-bold border border-border transition-colors flex items-center gap-1"
                  >
                    <FileText className="h-3.5 w-3.5" /> Invoice
                  </button>
                </div>
              </div>
            </div>

            {/* Past Delivered Order */}
            <div className="rounded-2xl border border-border bg-card p-5 shadow-xs space-y-3">
              <div className="flex items-center justify-between pb-3 border-b border-border">
                <div>
                  <span className="text-xs font-bold text-foreground">Order #GS-ORD-8422</span>
                  <div className="text-[11px] text-muted-foreground">Delivered on 04 Oct 2026</div>
                </div>
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 text-xs font-bold">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Delivered
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2.5">
                  <div className="h-10 w-10 rounded-xl bg-muted grid place-items-center shrink-0">
                    <Package className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="font-bold text-foreground">Moroccanoil Treatment Original (100 ml)</div>
                    <div className="text-[11px] text-muted-foreground">Qty: 1 · Brand: Moroccanoil</div>
                  </div>
                </div>
                <span className="font-bold text-foreground">₹3,990</span>
              </div>

              <div className="pt-2 flex items-center justify-end">
                <Link
                  to="/products"
                  className="px-3 py-1.5 rounded-full bg-muted hover:bg-muted/80 text-foreground text-xs font-bold transition-colors"
                >
                  Buy Again
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB: FAVORITES (LIKED MATERIALS & PRODUCTS)                    */}
        {/* ============================================================== */}
        {activeTab === "favorites" && (
          <div className="mt-6 space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-foreground flex items-center gap-2">
                  <span>My Favorite Materials & Products</span>
                  {favoriteProducts.length > 0 && (
                    <span className="text-xs bg-rose-500/15 text-rose-700 dark:text-rose-300 px-2.5 py-0.5 rounded-full font-bold">
                      {favoriteProducts.length} {favoriteProducts.length === 1 ? 'item' : 'items'}
                    </span>
                  )}
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Your saved salon haircare, skincare, and beauty materials
                </p>
              </div>
              <Link
                to="/products"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-[#F0C968] via-[#E2B755] to-[#D4A33B] text-stone-950 text-xs font-bold shadow-xs hover:brightness-105 transition-all"
              >
                <ShoppingBag className="h-3.5 w-3.5" /> Explore Store
              </Link>
            </div>

            {favoriteProducts.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 items-stretch">
                {favoriteProducts.map((p) => (
                  <ProductCard key={p.id} p={p} variant="store" />
                ))}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center space-y-3">
                <div className="h-14 w-14 rounded-2xl bg-rose-500/10 text-rose-600 grid place-items-center mx-auto">
                  <Heart className="h-7 w-7 text-rose-500" />
                </div>
                <h3 className="font-bold text-base text-foreground">
                  No Liked Materials Yet
                </h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto">
                  Browse our professional salon products and tap the heart icon on any product to save it here for quick access.
                </p>
                <div className="pt-2">
                  <Link
                    to="/products"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-stone-900 text-white dark:bg-white dark:text-stone-950 font-bold text-xs shadow-sm hover:opacity-90 active:scale-95 transition-all"
                  >
                    <span>Browse Salon Store</span>
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 3: SAVED POSTS (STYLES SHOWCASE BOOKMARKS)                */}
        {/* ============================================================== */}
        {activeTab === "saved" && (
          <div className="mt-6 space-y-5 animate-in fade-in duration-200">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-lg sm:text-xl font-black text-foreground">
                  Saved Styles & Looks
                </h2>
                <p className="text-xs text-muted-foreground">
                  Hairstyle and grooming inspiration saved to show your stylist
                </p>
              </div>
              <Link
                to="/styles"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-maroon text-maroon-foreground text-xs font-bold hover:bg-maroon/90 transition-colors shadow-xs"
              >
                <Sparkles className="h-3.5 w-3.5" /> Explore Showcase
              </Link>
            </div>

            {savedPosts.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {savedPosts.map((post) => {
                  const isSingle = post.imageMode === "single" || !post.beforeImage;
                  const displayImg = post.afterImage || post.beforeImage;

                  return (
                    <div 
                      key={post.id} 
                      className="group rounded-3xl border border-border bg-card overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      {/* Image Thumbnail */}
                      <div className="relative aspect-[16/10] overflow-hidden bg-black/5">
                        <img 
                          src={displayImg} 
                          alt={post.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        <div className="absolute top-2.5 left-2.5">
                          <span className="px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white text-[10px] font-bold tracking-wide">
                            {post.category}
                          </span>
                        </div>
                        {!isSingle && (
                          <div className="absolute top-2.5 right-2.5">
                            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[10px] font-black uppercase shadow-xs">
                              Before & After
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Content */}
                      <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <h3 className="font-black text-base text-foreground leading-snug line-clamp-1">
                              {post.title}
                            </h3>
                            <span className="text-xs font-black text-primary shrink-0">
                              ₹{post.price}
                            </span>
                          </div>
                          {post.description && (
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
                              {post.description}
                            </p>
                          )}
                        </div>

                        {/* Actions */}
                        <div className="pt-3 border-t border-border flex items-center justify-between gap-2 mt-auto">
                          <Link
                            to={`/styles?styleId=${post.id}`}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-primary/10 hover:bg-primary/20 text-primary text-xs font-bold transition-colors"
                          >
                            <ExternalLink className="h-3.5 w-3.5" />
                            <span>View in Showcase</span>
                          </Link>

                          <button
                            type="button"
                            onClick={() => handleRemoveSavedPost(post.id, post.title)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-semibold text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                            title="Remove from saved"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="rounded-3xl border border-dashed border-border bg-card/50 p-8 sm:p-10 text-center space-y-3">
                <div className="h-12 w-12 rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto">
                  <Bookmark className="h-6 w-6" />
                </div>
                <h3 className="text-base font-bold text-foreground">No saved styles yet</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto leading-relaxed">
                  Browse our transformation showcase and bookmark looks you love to show your stylist during your visit.
                </p>
                <div className="pt-2">
                  <Link
                    to="/styles"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary text-primary-foreground text-xs font-bold shadow-xs hover:opacity-95"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Browse Styles Showcase
                  </Link>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================== */}
        {/* TAB 4: WALLET & PERKS                                          */}
        {/* ============================================================== */}
        {activeTab === "profile" && (
          <div className="mt-6 space-y-5 animate-in fade-in duration-200">
            <div>
              <h2 className="text-lg sm:text-xl font-black text-foreground">
                Wallet Balance & VIP Benefits
              </h2>
              <p className="text-xs text-muted-foreground">
                Your available balance, reward points and member discounts
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-border bg-card p-4 text-center shadow-xs">
                <Wallet className="h-5 w-5 mx-auto text-brand mb-1.5" />
                <div className="text-xl font-black text-foreground">₹1,500</div>
                <div className="text-[11px] text-muted-foreground font-medium">Wallet Cash</div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 text-center shadow-xs">
                <Gift className="h-5 w-5 mx-auto text-amber-500 mb-1.5" />
                <div className="text-xl font-black text-foreground">450</div>
                <div className="text-[11px] text-muted-foreground font-medium">Enrich Points</div>
              </div>
              <div className="rounded-2xl border border-border bg-card p-4 text-center shadow-xs">
                <Percent className="h-5 w-5 mx-auto text-emerald-500 mb-1.5" />
                <div className="text-xl font-black text-foreground">₹5,000</div>
                <div className="text-[11px] text-muted-foreground font-medium">Promo Credit</div>
              </div>
            </div>

            {/* VIP Membership Banner */}
            <div className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/10 via-amber-500/5 to-transparent p-5 shadow-xs">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-600 dark:text-amber-400">
                    Active Privilege Tier
                  </span>
                  <h3 className="text-base sm:text-lg font-black text-foreground mt-0.5">
                    G-Spirit VIP Gold Membership
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1 max-w-sm">
                    Enjoy flat 15% off on all hair & skin rituals, priority appointment booking, and complimentary blowdries.
                  </p>
                </div>
                <Link
                  to="/membership"
                  className="shrink-0 px-3.5 py-2 rounded-full bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-black transition-all shadow-xs"
                >
                  Upgrade
                </Link>
              </div>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              <Link
                to="/services"
                className="w-full text-center py-2.5 rounded-full bg-maroon text-maroon-foreground text-sm font-bold hover:bg-maroon/90 transition-colors shadow-xs"
              >
                Book Another Service
              </Link>
              <Link
                to="/products"
                className="w-full text-center py-2.5 rounded-full border border-border text-sm font-bold hover:bg-muted transition-colors"
              >
                Browse Retail Products
              </Link>
            </div>
          </div>
        )}
      </main>
    );
  }

  // Not Logged In View - Enforce OTP Verification Flow
  return (
    <main className="container-x max-w-md py-12">
      <div className="rounded-3xl border border-border bg-card p-6 sm:p-8 shadow-xs">
        <div className="text-center sm:text-left">
          <div className="h-12 w-12 rounded-2xl bg-gradient-to-tr from-amber-500 via-amber-400 to-yellow-300 p-0.5 shadow-md flex items-center justify-center font-black text-slate-950 text-xl mx-auto sm:mx-0 mb-3">
            G
          </div>
          <h1 className="text-2xl font-black tracking-tight text-foreground">
            {authStep === "phone"
              ? tabParam === "orders" 
                ? "Track Your Orders" 
                : tabParam === "saved"
                ? "View Saved Looks"
                : tabParam === "appointments" || tabParam === "bookings"
                ? "Salon Appointments"
                : "Sign in to G-Spirit"
              : "Verify OTP"}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
            {authStep === "phone"
              ? "Enter your 10-digit mobile number. We'll send an OTP to verify your account securely."
              : `Enter the 6-digit verification code sent to +91 ${phone.replace(/\D/g, "")}.`}
          </p>
        </div>

        {authStep === "phone" ? (
          <form onSubmit={handleSendOtp} className="mt-6 space-y-4">
            <label className="flex h-12 items-center gap-2 rounded-2xl bg-muted px-4 border border-border/50 focus-within:border-brand transition-colors">
              <span className="text-sm font-bold text-muted-foreground">+91</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="98765 43210"
                maxLength={10}
                required
                className="w-full bg-transparent outline-none text-sm font-medium tracking-wide placeholder:text-muted-foreground/60 text-foreground"
              />
            </label>

            <div className="flex items-center gap-2 text-[11px] text-muted-foreground bg-primary/5 p-2.5 rounded-xl border border-primary/10">
              <ShieldCheck className="h-4 w-4 text-primary shrink-0" />
              <span>Mobile verification is required for data privacy and saved look access.</span>
            </div>

            <button
              type="submit"
              className="h-12 w-full rounded-2xl bg-maroon text-sm font-bold text-maroon-foreground hover:bg-maroon/90 transition-colors shadow-xs active:scale-95"
            >
              Get Verification Code
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOtp} className="mt-6 space-y-5">
            <div className="flex flex-col items-center justify-center space-y-3">
              <InputOTP
                maxLength={6}
                value={otp}
                onChange={(val) => setOtp(val)}
                autoFocus
              >
                <InputOTPGroup className="gap-2">
                  <InputOTPSlot index={0} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={1} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={2} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={3} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={4} className="rounded-xl border h-11 w-11 text-base font-bold" />
                  <InputOTPSlot index={5} className="rounded-xl border h-11 w-11 text-base font-bold" />
                </InputOTPGroup>
              </InputOTP>

              <div className="text-center text-xs">
                {resendTimer > 0 ? (
                  <span className="text-muted-foreground">
                    Resend code in <strong className="text-foreground">{resendTimer}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    className="text-primary hover:underline font-bold inline-flex items-center gap-1"
                  >
                    <RefreshCw className="h-3 w-3" /> Resend OTP
                  </button>
                )}
              </div>
            </div>

            <div className="flex items-center justify-between text-xs pt-1">
              <button
                type="button"
                onClick={() => {
                  setAuthStep("phone");
                  setOtp("");
                }}
                className="text-muted-foreground hover:text-foreground font-medium underline"
              >
                Change mobile number
              </button>
              <span className="text-[11px] text-muted-foreground bg-muted px-2 py-0.5 rounded-md font-mono">
                OTP: 123456
              </span>
            </div>

            <button
              type="submit"
              disabled={otp.length < 6 || isVerifying}
              className="h-12 w-full rounded-2xl bg-maroon text-sm font-bold text-maroon-foreground hover:bg-maroon/90 transition-colors shadow-xs active:scale-95 disabled:opacity-50"
            >
              {isVerifying ? "Verifying..." : "Verify & Continue"}
            </button>
          </form>
        )}

        <div className="mt-6 border-t border-border pt-4 text-center">
          <Link to="/membership" className="text-xs font-bold text-brand hover:underline inline-flex items-center gap-1">
            <Sparkles className="h-3.5 w-3.5" /> Explore VIP membership tiers
          </Link>
        </div>
      </div>
    </main>
  );
}

export default AccountPage;
