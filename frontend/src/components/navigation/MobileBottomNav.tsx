import { NavLink, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Receipt,
  Package,
  CalendarCheck,
  Users,
  Sparkles,
  ShoppingBag,
  Calendar,
  User as UserIcon
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext-Loginpage";

interface BottomTabItem {
  name: string;
  href: string;
  icon: LucideIcon;
  isActive: (pathname: string, search: string) => boolean;
}

export function MobileBottomNav() {
  const location = useLocation();
  const { user, isAuthenticated } = useAuth();
  const pathname = location.pathname;
  const search = location.search;

  if (!isAuthenticated && !user) {
    return null;
  }

  const isStaff = user?.role === "STAFF" || pathname.startsWith("/staff");
  const isManager = !isStaff && (user?.role === "MANAGER" || pathname.startsWith("/manager"));

  // Task 1: Admin Tabs (5 options in exact order)
  const adminTabs: BottomTabItem[] = [
    {
      name: "Dashboard",
      href: "/admin",
      icon: LayoutDashboard,
      isActive: (p) => p === "/admin" || p === "/index"
    },
    {
      name: "Tally",
      href: "/tally",
      icon: Receipt,
      isActive: (p) => p === "/tally" || p.startsWith("/tally/")
    },
    {
      name: "Inventory",
      href: "/inventory",
      icon: Package,
      isActive: (p) => p === "/inventory" || p.startsWith("/inventory/")
    },
    {
      name: "Attendance",
      href: "/admin/attendance",
      icon: CalendarCheck,
      isActive: (p) => p === "/admin/attendance" || p === "/attendance"
    },
    {
      name: "Customers",
      href: "/customers",
      icon: Users,
      isActive: (p) => p === "/customers" || p.startsWith("/customers/")
    }
  ];

  // Task 2: Manager Tabs (5 options in exact order)
  const managerTabs: BottomTabItem[] = [
    {
      name: "Dashboard",
      href: "/manager",
      icon: LayoutDashboard,
      isActive: (p) => p === "/manager"
    },
    {
      name: "Tally",
      href: "/manager/tally",
      icon: Receipt,
      isActive: (p) => p === "/manager/tally" || p === "/tally"
    },
    {
      name: "Styles",
      href: "/manager/styles",
      icon: Sparkles,
      isActive: (p) => p === "/manager/styles" || p === "/admin/styles"
    },
    {
      name: "Attendance",
      href: "/manager/attendance",
      icon: CalendarCheck,
      isActive: (p) => p === "/manager/attendance" || p === "/attendance"
    },
    {
      name: "Purchase",
      href: "/manager/purchases",
      icon: ShoppingBag,
      isActive: (p) => p === "/manager/purchases" || p === "/purchases"
    }
  ];

  // Task 3: Staff Tabs (4 options in exact order)
  const staffTabs: BottomTabItem[] = [
    {
      name: "Appointments",
      href: "/staff",
      icon: Calendar,
      isActive: (p, s) =>
        (p === "/staff" && !s.includes("tab=expenses") && !s.includes("tab=attendance")) ||
        p === "/staff/booking" ||
        p === "/booking"
    },
    {
      name: "Expenses",
      href: "/staff/expenses",
      icon: Receipt,
      isActive: (p, s) => p === "/staff/expenses" || (p === "/staff" && s.includes("tab=expenses"))
    },
    {
      name: "Attendance",
      href: "/staff/attendance",
      icon: CalendarCheck,
      isActive: (p, s) => p === "/staff/attendance" || (p === "/staff" && s.includes("tab=attendance"))
    },
    {
      name: "Profile",
      href: "/profile",
      icon: UserIcon,
      isActive: (p) => p === "/profile"
    }
  ];

  const currentTabs = isStaff ? staffTabs : isManager ? managerTabs : adminTabs;
  const colClass = isStaff ? "grid-cols-4" : "grid-cols-5";

  return (
    <nav
      data-testid="mobile-bottom-navbar"
      role="navigation"
      aria-label="Mobile Bottom Navigation"
      className={cn(
        "fixed inset-x-0 bottom-0 z-40 md:hidden",
        "bg-background/95 dark:bg-[#111827]/95 backdrop-blur-md",
        "border-t border-border/80 dark:border-gray-800/80",
        "shadow-[0_-4px_20px_rgba(0,0,0,0.08)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.4)]",
        "pb-[env(safe-area-inset-bottom,0px)]"
      )}
    >
      <div className={cn("grid w-full h-14 items-center px-1", colClass)}>
        {currentTabs.map((tab) => {
          const active = tab.isActive(pathname, search);
          const Icon = tab.icon;

          return (
            <NavLink
              key={tab.name}
              to={tab.href}
              title={tab.name}
              aria-label={tab.name}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex flex-col items-center justify-center py-1 px-0.5 min-h-[48px] rounded-lg transition-all duration-150 select-none",
                active
                  ? "text-amber-600 dark:text-amber-400 font-bold"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/30"
              )}
            >
              <div
                className={cn(
                  "p-1 rounded-md transition-all duration-150 flex items-center justify-center",
                  active
                    ? "bg-amber-500/15 dark:bg-amber-500/20 text-amber-600 dark:text-amber-400 scale-105"
                    : "text-muted-foreground"
                )}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={cn(
                  "text-[10px] leading-tight tracking-tight truncate max-w-full mt-0.5",
                  active ? "font-bold text-amber-600 dark:text-amber-400" : "font-medium text-muted-foreground"
                )}
              >
                {tab.name}
              </span>
            </NavLink>
          );
        })}
      </div>
    </nav>
  );
}

export default MobileBottomNav;
