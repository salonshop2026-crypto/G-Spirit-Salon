"use client";

import { useState, useEffect, useRef, type ChangeEvent } from "react";
import { Outlet, NavLink, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Calendar,
  Store,
  LayoutDashboard,
  Users,
  Clock,
  Menu,
  X,
  Receipt,
  LogIn,
  LogOut,
  User as UserIcon,
  UserPlus,
  Bell,
  Search,
  MapPin,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Crown,
  Package,
  ShoppingBag,
  Megaphone,
  BarChart3,
  Settings,
  CreditCard,
  UserCheck,
  Building2,
  Pencil,
  Calculator,
  Palette,
  Coins,
  Image as ImageIcon,
  Scissors,
  CalendarCheck,
  Globe
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./theme-toggle";
import { NotificationPopover } from "./NotificationPopover";
import { useAuth } from "@/contexts/AuthContext-Loginpage";
import { useAdminTheme } from "@/contexts/AdminThemeContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useSalonLogo } from "@/hooks/useSalonLogo";
import { toast } from "sonner";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getActiveShopIdSync, setActiveShopId, subscribeToActiveShop } from '@/services/salonDataService';
import { MobileBottomNav } from "@/components/navigation/MobileBottomNav";

interface NavItemDef {
  name: string;
  href: string;
  managerHref?: string;
  icon: LucideIcon;
  adminOnly?: boolean;
}

const allNavigation: NavItemDef[] = [
  {
    name: "Dashboard",
    href: "/admin",
    managerHref: "/manager",
    icon: LayoutDashboard,
  },
  {
    name: "Appointments",
    href: "/booking",
    managerHref: "/manager/booking",
    icon: Calendar,
  },
  {
    name: "Services",
    href: "/admin/services",
    managerHref: "/manager/services",
    icon: Scissors,
  },
  {
    name: "Add Expenses",
    href: "/staff/expenses",
    icon: Receipt,
  },
  {
    name: "Customers",
    href: "/customers",
    managerHref: "/manager/customers",
    icon: Users,
  },
  {
    name: "Shops",
    href: "/shops",
    icon: Building2,
    adminOnly: true,
  },
  {
    name: "Billing & POS",
    href: "/tally",
    managerHref: "/manager/tally",
    icon: Receipt,
  },
  {
    name: "Payments Tally",
    href: "/payments-tally",
    managerHref: "/manager/payments-tally",
    icon: Coins,
  },
  {
    name: "Inventory",
    href: "/inventory",
    managerHref: "/manager/inventory",
    icon: Package,
  },
  {
    name: "Purchase",
    href: "/purchases",
    icon: ShoppingBag,
    adminOnly: true,
  },
  {
    name: "Reports",
    href: "/reports",
    managerHref: "/manager/reports",
    icon: BarChart3,
  },
  {
    name: "Expenses",
    href: "/expenses",
    managerHref: "/manager/expenses",
    icon: Calculator,
  },
  {
    name: "Staff",
    href: "/schedule",
    managerHref: "/manager/schedule",
    icon: UserCheck,
  },
  {
    name: "Attendance",
    href: "/admin/attendance",
    managerHref: "/manager/attendance",
    icon: CalendarCheck,
  },
  {
    name: "Store",
    href: "/store",
    icon: Store,
    adminOnly: true,
  },
  {
    name: "Styles Showcase",
    href: "/admin/styles",
    icon: Sparkles,
    adminOnly: true,
  },
  {
    name: "Homepage Content",
    href: "/admin/homepage-content",
    icon: Globe,
    adminOnly: true,
  },
  {
    name: "Push Notifications",
    href: "/admin/notifications",
    icon: Bell,
    adminOnly: true,
  },
  {
    name: "Settings",
    href: "/settings",
    icon: Settings,
    adminOnly: true,
  },
];

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('saloniq_sidebar_collapsed') === 'true';
    }
    return false;
  });

  const toggleCollapse = () => {
    setIsCollapsed(prev => {
      const next = !prev;
      localStorage.setItem('saloniq_sidebar_collapsed', String(next));
      return next;
    });
  };

  const [branches, setBranches] = useState<Array<{ id: number; name: string }>>([]);
  const [selectedBranch, setSelectedBranch] = useState('Your Salon');
  const location = useLocation();
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();
  const isStaff = user?.role === 'STAFF' || location.pathname.startsWith('/staff');
  const isManager = !isStaff && (user?.role === 'MANAGER' || location.pathname.startsWith('/manager'));
  const { adminTheme, toggleAdminTheme } = useAdminTheme();
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [globalSearchQuery, setGlobalSearchQuery] = useState("");
  const logoInputRef = useRef<HTMLInputElement>(null);
  const { logo, saveLogo } = useSalonLogo();

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!globalSearchQuery.trim()) return;
    const targetRoute = isManager 
      ? `/manager/customers?search=${encodeURIComponent(globalSearchQuery.trim())}` 
      : `/customers?search=${encodeURIComponent(globalSearchQuery.trim())}`;
    navigate(targetRoute);
    setMobileSearchOpen(false);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (mobileSearchOpen) setMobileSearchOpen(false);
        if (sidebarOpen) setSidebarOpen(false);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileSearchOpen, sidebarOpen]);

  useEffect(() => {
    setMounted(true);
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const fallbackBranches = [
      { id: 1, name: 'Glow & Style Salon' },
      { id: 2, name: 'Bandra West Branch' },
      { id: 3, name: 'Andheri East Branch' }
    ];

    if (isSupabaseConfigured && supabase) {
      void (async () => {
        try {
          const { data, error } = await supabase.from('shops').select('id, shop_name').eq('is_available', true).order('id');
          let availableBranches = (data || []).map((shop: { id: string | number; shop_name: string }) => ({ id: Number(shop.id), name: shop.shop_name }));
          if (availableBranches.length === 0) {
            availableBranches = fallbackBranches;
          }
          setBranches(availableBranches);
          const activeId = getActiveShopIdSync();
          const current = availableBranches.find(b => b.id === activeId);
          if (current) setSelectedBranch(current.name);
          else if (availableBranches[0]) setSelectedBranch(availableBranches[0].name);
        } catch (err) {
          console.warn('Failed to load branches from Supabase, using defaults:', err);
          setBranches(fallbackBranches);
          const activeId = getActiveShopIdSync();
          const current = fallbackBranches.find(b => b.id === activeId);
          if (current) setSelectedBranch(current.name);
          else if (fallbackBranches[0]) setSelectedBranch(fallbackBranches[0].name);
        }
      })();
    } else {
      setBranches(fallbackBranches);
      const activeId = getActiveShopIdSync();
      const current = fallbackBranches.find(b => b.id === activeId);
      if (current) setSelectedBranch(current.name);
      else if (fallbackBranches[0]) setSelectedBranch(fallbackBranches[0].name);
    }
  }, []);

  useEffect(() => {
    return subscribeToActiveShop((newShopId) => {
      const match = branches.find(b => b.id === newShopId);
      if (match) setSelectedBranch(match.name);
    });
  }, [branches]);

  const handleLogout = async () => {
    try {
      await logout();
      if (isStaff) {
        navigate('/staff');
      } else if (isManager) {
        navigate('/manager');
      } else {
        navigate('/admin');
      }
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const handleLogoChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';

    if (!file) return;

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      toast.error('Please choose a PNG, JPG, or WebP logo.');
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Logo must be smaller than 2 MB.');
      return;
    }

    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result !== 'string' || !(await saveLogo(reader.result))) {
        toast.error('Logo could not be saved. Try a smaller image.');
        return;
      }
      toast.success('Logo updated on admin and public pages.');
    };
    reader.onerror = () => toast.error('Logo could not be read. Please try another image.');
    reader.readAsDataURL(file);
  };

  return (
    <div className={cn("min-h-screen bg-background text-foreground flex flex-col lg:flex-row", adminTheme === 'hr-management' && "admin-theme-hr")}>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          className={cn(
            "fixed inset-0 z-50 bg-black/80 backdrop-blur-sm lg:hidden transition-opacity",
            isStaff && "hidden md:block"
          )}
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar - Dark & Gold SALONIQ Theme */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 bg-[#111827] text-white border-r border-gray-800 shadow-2xl transition-all duration-300 ease-in-out flex flex-col w-[82vw] max-w-[280px] sm:w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          isCollapsed ? "lg:w-20" : "lg:w-64",
          isStaff && "hidden md:flex"
        )}
        role="dialog"
        aria-modal={sidebarOpen}
        aria-label="Navigation sidebar"
      >
        <div className="flex h-full flex-col justify-between">
          <div>
            {/* SALONIQ Brand Header */}
            <div className={cn("p-4 border-b border-gray-800/80 flex items-center justify-between", isCollapsed && "lg:p-3 lg:justify-center")}>
              <div className="flex items-center space-x-3 min-w-0">
                <button
                  type="button"
                  className="group relative w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 flex items-center justify-center overflow-hidden shadow-lg shadow-amber-500/20 text-slate-950 font-bold shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 focus-visible:ring-offset-2 focus-visible:ring-offset-[#111827]"
                  onClick={() => logoInputRef.current?.click()}
                  aria-label={logo ? 'Change salon logo' : 'Upload salon logo'}
                  title={logo ? 'Change salon logo' : 'Upload salon logo'}
                >
                  {logo ? (
                    <img src={logo} alt="Salon logo" className="h-full w-full object-contain bg-white" />
                  ) : (
                    <Sparkles className="h-5 w-5 fill-current text-slate-950" />
                  )}
                  <span className="absolute inset-0 grid place-items-center bg-slate-950/70 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                    <Pencil className="h-3.5 w-3.5" />
                  </span>
                </button>
                <input
                  ref={logoInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="sr-only"
                  onChange={handleLogoChange}
                  tabIndex={-1}
                  aria-hidden="true"
                />
                <div className={cn("min-w-0 cursor-pointer", isCollapsed && "lg:hidden")} onClick={() => navigate(isStaff ? '/staff' : isManager ? '/manager' : '/admin')}>
                  <h2 className="text-base font-extrabold tracking-wider bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-300 bg-clip-text text-transparent">
                    SALONIQ
                  </h2>
                  <p className="text-[9px] uppercase tracking-widest text-amber-400/70 font-semibold">
                    {isStaff ? 'Stylist & Staff Workspace' : isManager ? 'Branch Management' : 'Manage • Grow • Succeed'}
                  </p>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden text-gray-400 hover:text-white hover:bg-gray-800 h-9 w-9 p-0"
                onClick={() => setSidebarOpen(false)}
                aria-label="Close navigation drawer"
              >
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Navigation Links */}
            <nav className="p-3 space-y-1 overflow-y-auto max-h-[calc(100dvh-175px)] sm:max-h-[calc(100vh-180px)] pb-6 scrollbar-thin scrollbar-thumb-gray-800">
              {(isStaff
                ? allNavigation.filter(item => item.name === 'Appointments' || item.name === 'Add Expenses' || item.name === 'Attendance')
                : isManager
                  ? allNavigation.filter(item => !item.adminOnly && item.name !== 'Add Expenses')
                  : allNavigation.filter(item => item.name !== 'Add Expenses')
              ).map((item) => {
                const itemHref = isStaff && item.name === 'Appointments'
                  ? '/staff'
                  : isStaff && item.name === 'Add Expenses'
                    ? '/staff/expenses'
                    : isStaff && item.name === 'Attendance'
                      ? '/staff/attendance'
                      : isManager && item.managerHref
                        ? item.managerHref
                        : item.href;
                const isActive = location.pathname === itemHref ||
                  (itemHref !== '/admin' && itemHref !== '/manager' && itemHref !== '/staff' && location.pathname.startsWith(itemHref + '/')) ||
                  (itemHref === '/admin' && (location.pathname === '/admin' || location.pathname === '/index')) ||
                  (itemHref === '/manager' && location.pathname === '/manager') ||
                  (isStaff && (
                    (item.name === 'Appointments' && (
                      (location.pathname === '/staff' && !location.search.includes('tab=expenses') && !location.search.includes('tab=attendance')) ||
                      (location.pathname.startsWith('/staff/') && location.pathname !== '/staff/expenses' && location.pathname !== '/staff/attendance') ||
                      location.pathname === '/booking'
                    )) ||
                    (item.name === 'Add Expenses' && (
                      location.pathname === '/staff/expenses' ||
                      (location.pathname === '/staff' && location.search.includes('tab=expenses'))
                    )) ||
                    (item.name === 'Attendance' && (
                      location.pathname === '/staff/attendance' ||
                      (location.pathname === '/staff' && location.search.includes('tab=attendance'))
                    ))
                  )) ||
                  (isManager && (
                    (item.name === 'Appointments' && (location.pathname === '/manager/booking' || location.pathname === '/booking')) ||
                    (item.name === 'Customers' && (location.pathname === '/manager/customers' || location.pathname === '/customers')) ||
                    (item.name === 'Billing & POS' && (location.pathname === '/manager/tally' || location.pathname === '/tally')) ||
                    (item.name === 'Payments Tally' && (location.pathname === '/manager/payments-tally' || location.pathname === '/payments-tally')) ||
                    (item.name === 'Inventory' && (location.pathname === '/manager/inventory' || location.pathname === '/inventory')) ||
                    (item.name === 'Reports' && (location.pathname === '/manager/reports' || location.pathname === '/reports')) ||
                    (item.name === 'Expenses' && (location.pathname === '/manager/expenses' || location.pathname === '/expenses')) ||
                    (item.name === 'Staff' && (location.pathname === '/manager/schedule' || location.pathname === '/schedule')) ||
                    (item.name === 'Attendance' && (location.pathname === '/manager/attendance' || location.pathname === '/attendance'))
                  ));
                const shouldHideOnMobileDrawer =
                  (!isStaff && !isManager && ['Dashboard', 'Billing & POS', 'Inventory', 'Attendance', 'Customers'].includes(item.name)) ||
                  (isManager && ['Dashboard', 'Billing & POS', 'Attendance'].includes(item.name));
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.name}
                    to={itemHref}
                    end={itemHref === '/admin' || itemHref === '/manager' || itemHref === '/staff'}
                    title={item.name}
                    className={cn(
                      "items-center space-x-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200 group cursor-pointer",
                      shouldHideOnMobileDrawer ? "hidden md:flex" : "flex",
                      isActive
                        ? "bg-gradient-to-r from-amber-500 to-amber-600 text-slate-950 font-bold shadow-md shadow-amber-500/20"
                        : "text-gray-300 hover:text-white hover:bg-gray-800/60",
                      isCollapsed && "lg:justify-center lg:px-2 lg:space-x-0"
                    )}
                    onClick={() => setSidebarOpen(false)}
                  >
                    <Icon className={cn(
                      "h-4 w-4 shrink-0 transition-transform duration-200 group-hover:scale-110",
                      isActive ? "text-slate-950" : "text-amber-400/80 group-hover:text-amber-300"
                    )} />
                    <span className={cn("truncate", isCollapsed && "lg:hidden")}>{item.name}</span>
                  </NavLink>
                );
              })}

              {/* Collapse Sidebar Button below Settings tab */}
              <button
                type="button"
                onClick={toggleCollapse}
                className={cn(
                  "w-full flex items-center space-x-3 px-3.5 py-2.5 mt-1 rounded-xl text-xs font-semibold text-gray-400 hover:text-amber-300 hover:bg-gray-800/60 transition-all duration-200 group cursor-pointer",
                  isCollapsed && "lg:justify-center lg:px-2 lg:space-x-0"
                )}
                title={isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
              >
                {isCollapsed ? (
                  <ChevronRight className="h-4 w-4 shrink-0 text-amber-400 transition-transform duration-200 group-hover:scale-110" />
                ) : (
                  <ChevronLeft className="h-4 w-4 shrink-0 text-amber-400 transition-transform duration-200 group-hover:scale-110" />
                )}
                <span className={cn("truncate", isCollapsed && "lg:hidden")}>
                  {isCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
                </span>
              </button>
            </nav>
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-gray-800/80 bg-gray-950/60">
            <PwaInstallButton kind={isStaff ? 'staff' : isManager ? 'manager' : 'admin'} compact className={cn("mb-2.5", isCollapsed && "lg:hidden")} />
            <div className={cn("text-center text-[10px] text-gray-500 font-medium py-1", isCollapsed && "lg:hidden")}>
              SALONIQ CRM â€¢ Central
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className={cn(
        "flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out",
        isCollapsed ? "lg:pl-20" : "lg:pl-64"
      )}>
        {/* Top Header Bar */}
        <header className="bg-background/95 backdrop-blur-md border-b border-border/60 px-4 py-2.5 sticky top-0 z-40 shadow-xs">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center space-x-3 flex-1 min-w-0">
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "shrink-0 h-9 w-9 text-foreground hover:bg-muted cursor-pointer",
                  isStaff ? "hidden md:flex lg:hidden" : "lg:hidden"
                )}
                onClick={() => setSidebarOpen(!sidebarOpen)}
                aria-label="Toggle navigation menu"
                aria-expanded={sidebarOpen}
              >
                <Menu className="h-5 w-5" />
              </Button>

              {/* Outlet Dropdown or Manager/Staff Assigned Shop Badge */}
              {isStaff ? (
                <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] sm:text-xs font-semibold h-8 sm:h-9 shrink-0">
                  <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-500 shrink-0" />
                  <span className="truncate max-w-[90px] xs:max-w-[120px] sm:max-w-[170px]">
                    {branches.find(b => String(b.id) === String(user?.shopId))?.name || (String(user?.shopId) === '2' ? 'Bandra West Branch' : selectedBranch)}
                  </span>
                  <span className="hidden sm:inline text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 ml-1">Assigned</span>
                </div>
              ) : isManager ? (
                <div className="flex items-center gap-1 sm:gap-1.5 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg bg-amber-500/10 border border-amber-500/30 text-amber-400 text-[11px] sm:text-xs font-semibold h-8 sm:h-9 shrink-0">
                  <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-500 shrink-0" />
                  <span className="truncate max-w-[90px] xs:max-w-[120px] sm:max-w-[170px]">
                    {branches.find(b => String(b.id) === String(user?.shopId))?.name || (String(user?.shopId) === '2' ? 'Bandra West Branch' : selectedBranch)}
                  </span>
                  <span className="hidden sm:inline text-[10px] uppercase tracking-wider font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 ml-1">Branch</span>
                </div>
              ) : (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="sm" className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-semibold h-8 sm:h-9 px-2 sm:px-3 shrink-0">
                      <MapPin className="h-3 w-3 sm:h-3.5 sm:w-3.5 text-amber-500 shrink-0" />
                      <span className="truncate max-w-[90px] xs:max-w-[120px] sm:max-w-[140px]">{selectedBranch}</span>
                      <ChevronDown className="h-3 w-3 text-muted-foreground shrink-0" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="start" className="w-56">
                    <DropdownMenuLabel className="text-xs">Select Salon Branch</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {branches.map(branch => (
                      <DropdownMenuItem
                        key={branch.id}
                        onClick={() => {
                          setSelectedBranch(branch.name);
                          setActiveShopId(branch.id);
                        }}
                        className="text-xs cursor-pointer"
                      >
                        {branch.name}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}

              {/* Global Search Bar (Desktop) */}
              <form onSubmit={handleGlobalSearch} className="relative flex-1 max-w-md hidden md:block">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  value={globalSearchQuery}
                  onChange={(e) => setGlobalSearchQuery(e.target.value)}
                  placeholder="Search customers, appointments, services..."
                  className="pl-9 text-xs h-9 bg-muted/40 border-border/60 focus-visible:ring-amber-500"
                />
              </form>
            </div>

            {/* Header Right Controls */}
            <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-3 shrink-0">
              {/* Mobile Search Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
                className="h-8 w-8 sm:h-9 sm:w-9 md:hidden text-muted-foreground hover:text-foreground cursor-pointer"
                title="Search"
                aria-label="Toggle mobile search"
              >
                <Search className="h-4 w-4" />
              </Button>

              {/* Notifications */}
              <NotificationPopover />

              {/* Real-time Clock */}
              <div className="hidden xl:flex items-center text-xs text-muted-foreground bg-muted/30 px-3 py-1.5 rounded-lg border border-border/40">
                <Clock className="h-3.5 w-3.5 mr-1.5 text-amber-500" />
                <span>{currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true })}</span>
              </div>

              {/* Theme Switcher Palette Icon (Classic Gold vs HR Modern) */}
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleAdminTheme}
                className={cn(
                  "h-8 w-8 sm:h-9 sm:w-9 rounded-full transition-colors cursor-pointer",
                  adminTheme === 'classic-gold'
                    ? "text-amber-500 hover:text-amber-400 hover:bg-amber-500/10"
                    : "text-indigo-500 hover:text-indigo-400 hover:bg-indigo-500/10"
                )}
                title={adminTheme === 'classic-gold' ? "Switch to HR Modern Theme" : "Switch to Classic Gold Theme"}
              >
                <Palette className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              </Button>

              {/* Theme Toggle */}
              <ThemeToggle className="h-8 w-8 sm:h-9 sm:w-9" />

              {/* Profile Menu */}
              {isAuthenticated && user && mounted ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="relative h-8 sm:h-9 flex items-center gap-1.5 sm:gap-2 px-1.5 sm:px-2 rounded-full hover:bg-muted">
                      <Avatar className="h-6 w-6 sm:h-7 sm:w-7 bg-amber-500 text-slate-950 font-bold">
                        <AvatarFallback className="bg-amber-500 text-slate-950 font-bold text-xs">
                          {(user.staffName || user.userName || (isStaff ? 'S' : isManager ? 'M' : 'A')).charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="hidden sm:flex flex-col text-left">
                        <span className="text-xs font-bold leading-none">{user.staffName || user.userName || (isStaff ? 'Salon Stylist' : isManager ? 'Branch Manager' : 'Salon Owner')}</span>
                        <span className="text-[10px] text-muted-foreground">{isStaff ? 'Salon Stylist' : isManager ? 'Branch Manager' : 'Owner'}</span>
                      </div>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-56">
                    <DropdownMenuLabel className="font-normal">
                      <div className="flex flex-col space-y-1">
                        <p className="text-xs font-bold">{user.staffName || user.userName}</p>
                        <p className="text-[10px] text-muted-foreground">{isStaff ? 'Salon Stylist' : isManager ? 'Branch Manager' : 'Salon Owner'}</p>
                      </div>
                    </DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => navigate('/profile')} className="text-xs cursor-pointer">
                      <UserIcon className="mr-2 h-3.5 w-3.5" /> Profile Settings
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={handleLogout} className="text-xs text-red-600 cursor-pointer">
                      <LogOut className="mr-2 h-3.5 w-3.5" /> Logout
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <div className="flex items-center space-x-1.5">
                  <Button variant="outline" size="sm" className="h-8 text-xs" onClick={() => navigate('/login')}>
                    <LogIn className="h-3.5 w-3.5 mr-1" /> Login
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Mobile Collapsible Search Row */}
          {mobileSearchOpen && (
            <div className="md:hidden pt-2.5 pb-1 border-t border-border/40 mt-2">
              <form onSubmit={handleGlobalSearch} className="relative w-full">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
                <Input
                  autoFocus
                  value={globalSearchQuery}
                  onChange={(e) => setGlobalSearchQuery(e.target.value)}
                  placeholder="Search customers, appointments, services..."
                  className="pl-9 pr-8 text-xs h-9 bg-muted/40 border-border/60 focus-visible:ring-amber-500 w-full"
                />
                <button
                  type="button"
                  onClick={() => setMobileSearchOpen(false)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground p-1 cursor-pointer"
                  title="Close Search"
                  aria-label="Close search"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </form>
            </div>
          )}
        </header>

        {/* Page View Body */}
        <main className="p-3 sm:p-5 md:p-6 pb-20 md:pb-6 flex-1 overflow-x-hidden min-w-0">
          {children || <Outlet />}
        </main>

        {/* Mobile Bottom Navigation Bar (md:hidden) */}
        <MobileBottomNav />
      </div>
    </div>
  );
}
