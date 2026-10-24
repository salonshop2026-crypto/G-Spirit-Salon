import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { format, isSameDay, isSameMonth, isSameYear, addDays } from "date-fns";
import {
  BarChart,
  Bar,
  Line,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
  LabelList
} from "recharts";
import StatsCard from "@/components/StatsCard";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DownloadDataTab } from '@/components/DownloadDataTab';
import { AnalyticsTab } from '@/components/AnalyticsTab';
import { TransactionsTab } from '@/components/TransactionsTab';
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PaymentMethod } from "@/data/mockData";
import { toast } from "sonner";
import { 
  Award,
  Bell, 
  Calendar, 
  Clock, 
  CreditCard, 
  DollarSign, 
  Mail, 
  Phone, 
  Plus, 
  Scissors,
  Search, 
  Star,
  Store, 
  TrendingDown, 
  TrendingUp, 
  User,
  Users, 
  CalendarDays, 
  CalendarPlus,
  Download,
  BarChart3,
  X,
  Repeat,
  Sun,
  Wallet,
  CheckCircle2,
  Clock3,
  AlertCircle,
  Eye,
  MoreVertical,
  UserCheck,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
  Layers,
  UserPlus
} from "lucide-react";
import { PaymentDialog } from "@/components/PaymentDialog";
import { AppointmentDetailsModal } from "@/components/AppointmentDetailsModal";
import { AddCustomerButton } from "@/components/AddCustomerButton";
import { useAppointments, Appointment, BookingMode, getAppointmentBookingMode } from "@/contexts/AppointmentsContext";
import { useTally } from "@/contexts/TallyContext";
import { useCustomers } from "@/contexts/CustomersContext";
import { useStaff } from "@/contexts/StaffContext";
import { useServices } from '@/contexts/ServicesContext';
import { useAuth } from '@/contexts/AuthContext-Loginpage';
import { isAppointmentNewCustomer } from '@/utils/customerMatching';
import { RegisterCustomerModal } from '@/components/appointments/RegisterCustomerModal';
import { getAppointmentPaymentInfo, isStaffSlotBooked } from '@/utils/staffAvailability';
import { cn } from "@/lib/utils";

// Dashboard Widget Sub-components
import { QuickActions } from "@/components/dashboard/QuickActions";
import { AlertsWidget } from "@/components/dashboard/AlertsWidget";
import { StaffPerformanceWidget } from "@/components/dashboard/StaffPerformanceWidget";
import { CustomerRetentionWidget } from "@/components/dashboard/CustomerRetentionWidget";
import { BusinessSummaryWidget } from "@/components/dashboard/BusinessSummaryWidget";

// Format price with Indian Rupee symbol
const formatPrice = (price: number) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(price);
};

// Image modal component
const ImageModal = ({ src, alt, onClose }: { src: string; alt: string; onClose: () => void }) => {
  const handleBackdropClick = (e: React.MouseEvent | React.TouchEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleKeyDown]);

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 cursor-zoom-out touch-none"
      onClick={handleBackdropClick}
    >
      <div className="relative max-w-4xl w-full max-h-[90vh] flex flex-col">
        <div className="flex justify-end mb-2">
          <button 
            onClick={onClose}
            className="text-white hover:bg-white/20 rounded-full p-2 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        <div className="flex-1 overflow-hidden rounded-lg bg-white">
          <img 
            src={src} 
            alt={alt}
            className="w-full h-full object-contain max-h-[calc(90vh-60px)]"
          />
        </div>
      </div>
    </div>
  );
};

interface ModalErrorBoundaryProps {
  children: React.ReactNode;
  isOpen: boolean;
  onClose: () => void;
}

interface ModalErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ModalErrorBoundary extends React.Component<ModalErrorBoundaryProps, ModalErrorBoundaryState> {
  constructor(props: ModalErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ModalErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('[AppointmentDetailsModal Error caught by boundary]:', error, errorInfo);
  }

  componentDidUpdate(prevProps: ModalErrorBoundaryProps) {
    if (prevProps.isOpen !== this.props.isOpen && this.state.hasError) {
      this.setState({ hasError: false, error: null });
    }
  }

  render() {
    if (this.state.hasError && this.props.isOpen) {
      return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="bg-background border-2 border-rose-300 dark:border-rose-800 rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4">
            <div className="flex items-center gap-2.5 text-rose-600 font-bold text-base">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>Unable to Display Appointment</span>
            </div>
            <p className="text-xs text-muted-foreground">
              An unexpected error occurred while rendering the appointment card. The dashboard remains protected and active.
            </p>
            <div className="p-2.5 bg-rose-50 dark:bg-rose-950/40 rounded-lg text-[11px] font-mono text-rose-700 dark:text-rose-300 overflow-auto max-h-24">
              {this.state.error?.message || 'Unknown render error'}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button
                variant="outline"
                size="sm"
                className="text-xs font-semibold"
                onClick={() => {
                  this.setState({ hasError: false, error: null });
                  this.props.onClose();
                }}
              >
                Dismiss
              </Button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const Dashboard = () => {
  // Real system clock tracker (for automatic midnight rollover)
  const [realCurrentDate, setRealCurrentDate] = useState<Date>(() => new Date());
  // Active selected date on the dashboard
  const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
  // Tracks if the user is in live "Today" mode (so date rolls over automatically at midnight)
  const [isAutoTrackingToday, setIsAutoTrackingToday] = useState<boolean>(true);
  // View mode for upcoming appointments ('tomorrow' | 'week')
  const [upcomingViewMode, setUpcomingViewMode] = useState<'tomorrow' | 'week'>('tomorrow');

  const [showAllStats, setShowAllStats] = useState<boolean>(false);
  const tabsRef = useRef<HTMLDivElement>(null);
  
  const scrollToTabs = useCallback(() => {
    setTimeout(() => {
      if (tabsRef.current) {
        tabsRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 10);
  }, []);
  
  const [transactionSearch, setTransactionSearch] = useState("");
  
  const { appointments, updateAppointment, addAppointment } = useAppointments();
  const { tallyItems, addTallyItem, updatePaymentStatus } = useTally();
  const { customers, addPendingAmount } = useCustomers();
  const { employees } = useStaff();
  const { services } = useServices();
  const { user } = useAuth();
  const isStaff = user?.role === 'STAFF' || (typeof window !== 'undefined' && window.location.pathname.startsWith('/staff'));
  const navigate = useNavigate();
  const [paymentDialogOpen, setPaymentDialogOpen] = useState(false);
  const [zoomedImage, setZoomedImage] = useState<{ src: string; alt: string } | null>(null);
  const [isAddCustomerOpen, setIsAddCustomerOpen] = useState(false);
  const [registeringAppointment, setRegisteringAppointment] = useState<Appointment | null>(null);
  
  const [selectedAppointment, setSelectedAppointment] = useState<{
    id: string;
    customerName: string;
    customerPhone: string;
    amount: number;
  } | null>(null);

  // Filter state for Today's Appointments
  const [todayStaffFilter, setTodayStaffFilter] = useState<string>('all');
  const [todayModeFilter, setTodayModeFilter] = useState<string>('all');

  // Filter state for Upcoming Appointments
  const [upcomingStaffFilter, setUpcomingStaffFilter] = useState<string>('all');
  const [upcomingModeFilter, setUpcomingModeFilter] = useState<string>('all');

  // Appointment Details Modal state
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);
  const [detailsAppointment, setDetailsAppointment] = useState<Appointment | null>(null);

  const handleOpenDetails = (apt: Appointment) => {
    setDetailsAppointment(apt);
    setDetailsModalOpen(true);
  };

  // Automatic midnight and date change listener
  useEffect(() => {
    const checkDateRollover = () => {
      const now = new Date();
      const prevKey = format(realCurrentDate, 'yyyy-MM-dd');
      const nowKey = format(now, 'yyyy-MM-dd');
      if (nowKey !== prevKey) {
        setRealCurrentDate(now);
        if (isAutoTrackingToday) {
          setSelectedDate(now);
          toast.info(`📅 Day updated: It's now ${format(now, 'EEEE, dd MMMM')}. Today's & Upcoming appointments updated.`);
        }
      }
    };

    // 15-second heartbeat
    const intervalId = setInterval(checkDateRollover, 15000);

    // Exact timer for next midnight (00:00:01)
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 1);
    const msToMidnight = Math.max(1000, nextMidnight.getTime() - now.getTime());
    const midnightTimer = setTimeout(() => {
      checkDateRollover();
    }, msToMidnight);

    // Recheck on tab focus or visibility change (e.g. laptop opened next day)
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        checkDateRollover();
      }
    };
    const handleWindowFocus = () => {
      checkDateRollover();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleWindowFocus);

    return () => {
      clearInterval(intervalId);
      clearTimeout(midnightTimer);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleWindowFocus);
    };
  }, [realCurrentDate, isAutoTrackingToday]);

  // Date Navigation handlers
  const handleSelectDate = (date: Date | undefined) => {
    if (!date) return;
    setSelectedDate(date);
    setIsAutoTrackingToday(isSameDay(date, realCurrentDate));
  };

  const handlePrevDay = () => {
    const prev = addDays(selectedDate, -1);
    setSelectedDate(prev);
    setIsAutoTrackingToday(isSameDay(prev, realCurrentDate));
  };

  const handleNextDay = () => {
    const next = addDays(selectedDate, 1);
    setSelectedDate(next);
    setIsAutoTrackingToday(isSameDay(next, realCurrentDate));
  };

  const handleResetToToday = () => {
    const now = new Date();
    setRealCurrentDate(now);
    setSelectedDate(now);
    setIsAutoTrackingToday(true);
    toast.success(`Reset schedule to today (${format(now, 'dd MMM yyyy')})`);
  };

  const selectedDateKey = format(selectedDate, "yyyy-MM-dd");
  const isTodaySelected = isSameDay(selectedDate, realCurrentDate);

  // Today's Appointments (Strictly matches selectedDate)
  const allTodaysAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => appointment.date === selectedDateKey)
      .sort((a, b) => {
        if (a.status === 'cancelled' && b.status !== 'cancelled') return 1;
        if (a.status !== 'cancelled' && b.status === 'cancelled') return -1;
        if (a.createdAt && b.createdAt) {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return 0;
      });
  }, [appointments, selectedDateKey]);

  // Today's Appointments with Staff and Booking Mode filters applied
  const todaysAppointments = useMemo(() => {
    return allTodaysAppointments.filter((apt) => {
      // 1. Staff Filter
      if (todayStaffFilter !== 'all') {
        const targetEmployee = employees.find(e => e.id === todayStaffFilter);
        const matchesStaff =
          apt.employeeId === todayStaffFilter ||
          (targetEmployee && apt.employeeId === targetEmployee.name) ||
          (targetEmployee && (apt.employeeId || '').toLowerCase() === targetEmployee.name.toLowerCase());
        if (!matchesStaff) return false;
      }

      // 2. Booking Mode Filter
      if (todayModeFilter !== 'all') {
        const mode = getAppointmentBookingMode(apt);
        if (mode !== todayModeFilter) return false;
      }

      return true;
    });
  }, [allTodaysAppointments, todayStaffFilter, todayModeFilter, employees]);

  const isTodayFiltered = todayStaffFilter !== 'all' || todayModeFilter !== 'all';

  // Upcoming Appointments: Dynamically linked to selectedDate + 1 day
  const tomorrow = addDays(selectedDate, 1);
  const tomorrowDateKey = format(tomorrow, "yyyy-MM-dd");

  const allTomorrowsAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => appointment.date === tomorrowDateKey)
      .sort((a, b) => {
        if (a.status === 'cancelled' && b.status !== 'cancelled') return 1;
        if (a.status !== 'cancelled' && b.status === 'cancelled') return -1;
        if (a.time && b.time) {
          return a.time.localeCompare(b.time);
        }
        return 0;
      });
  }, [appointments, tomorrowDateKey]);

  // Next 7 days appointments (from selectedDate + 1 to selectedDate + 7)
  const sevenDaysEnd = addDays(selectedDate, 7);
  const sevenDaysEndKey = format(sevenDaysEnd, "yyyy-MM-dd");
  const allSevenDaysAppointments = useMemo(() => {
    return appointments
      .filter((appointment) => appointment.date > selectedDateKey && appointment.date <= sevenDaysEndKey)
      .sort((a, b) => {
        if (a.status === 'cancelled' && b.status !== 'cancelled') return 1;
        if (a.status !== 'cancelled' && b.status === 'cancelled') return -1;
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        if (a.time && b.time) return a.time.localeCompare(b.time);
        return 0;
      });
  }, [appointments, selectedDateKey, sevenDaysEndKey]);

  // Upcoming filter helper
  const filterUpcomingAppointments = (list: typeof appointments) => {
    return list.filter((apt) => {
      // 1. Staff Filter
      if (upcomingStaffFilter !== 'all') {
        const targetEmployee = employees.find(e => e.id === upcomingStaffFilter);
        const matchesStaff =
          apt.employeeId === upcomingStaffFilter ||
          (targetEmployee && apt.employeeId === targetEmployee.name) ||
          (targetEmployee && (apt.employeeId || '').toLowerCase() === targetEmployee.name.toLowerCase());
        if (!matchesStaff) return false;
      }

      // 2. Booking Mode Filter
      if (upcomingModeFilter !== 'all') {
        const mode = getAppointmentBookingMode(apt);
        if (mode !== upcomingModeFilter) return false;
      }

      return true;
    });
  };

  const tomorrowsAppointments = useMemo(
    () => filterUpcomingAppointments(allTomorrowsAppointments),
    [allTomorrowsAppointments, upcomingStaffFilter, upcomingModeFilter, employees]
  );

  const sevenDaysAppointments = useMemo(
    () => filterUpcomingAppointments(allSevenDaysAppointments),
    [allSevenDaysAppointments, upcomingStaffFilter, upcomingModeFilter, employees]
  );

  const displayedUpcomingAppointments = upcomingViewMode === 'tomorrow' ? tomorrowsAppointments : sevenDaysAppointments;
  const isUpcomingFiltered = upcomingStaffFilter !== 'all' || upcomingModeFilter !== 'all';

  // Calculate revenue for the selected date (strictly completed payments on that date)
  const todaysRevenue = tallyItems
    .filter(item => item.date === selectedDateKey && item.paymentStatus === 'completed')
    .reduce((sum, item) => sum + item.totalCost, 0);

  const newCustomersToday = customers.filter(customer => 
    customer.createdAt?.startsWith(selectedDateKey) || customer.lastVisit?.startsWith(selectedDateKey)
  ).length;

  const pendingItems = tallyItems.filter(item => item.paymentStatus === 'pending');
  const pendingPayments = pendingItems.reduce((sum, item) => sum + item.totalCost, 0);

  const getPeriodRevenue = (days: number) => {
    const cutoff = new Date(selectedDate);
    cutoff.setDate(cutoff.getDate() - (days - 1));
    cutoff.setHours(0, 0, 0, 0);
    return tallyItems
      .filter(item => item.paymentStatus === 'completed' && new Date(item.date) >= cutoff && new Date(item.date) <= selectedDate)
      .reduce((sum, item) => sum + item.totalCost, 0);
  };

  const monthRevenue = tallyItems
    .filter(item => item.paymentStatus === 'completed' && isSameMonth(new Date(item.date), selectedDate) && isSameYear(new Date(item.date), selectedDate))
    .reduce((sum, item) => sum + item.totalCost, 0);
  const yearRevenue = tallyItems
    .filter(item => item.paymentStatus === 'completed' && isSameYear(new Date(item.date), selectedDate))
    .reduce((sum, item) => sum + item.totalCost, 0);
  const returningCustomers = customers.filter(customer => customer.visitCount > 1).length;
  const retentionRate = customers.length ? Math.round((returningCustomers / customers.length) * 100) : 0;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 border-emerald-200">Completed</Badge>;
      case 'in-progress':
        return <Badge className="bg-sky-100 dark:bg-sky-950/60 text-sky-700 dark:text-sky-300 hover:bg-sky-100 border-sky-200">In Progress</Badge>;
      case 'confirmed':
        return <Badge className="bg-teal-100 dark:bg-teal-950/60 text-teal-700 dark:text-teal-300 hover:bg-teal-100 border-teal-200">Confirmed</Badge>;
      case 'waiting':
        return <Badge className="bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 hover:bg-amber-100 border-amber-200">Waiting</Badge>;
      case 'cancelled':
        return <Badge variant="destructive" className="bg-rose-600 text-white font-bold border-rose-700">Cancelled</Badge>;
      default:
        return <Badge className="bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 hover:bg-purple-100 border-purple-200">Booked</Badge>;
    }
  };

  // 7-day revenue & appointments data ending on selectedDate
  const getWeeklyComboData = () => {
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(selectedDate);
      date.setDate(date.getDate() - (6 - index));
      const dateKey = format(date, 'yyyy-MM-dd');
      return {
        day: format(date, 'dd MMM'),
        revenue: tallyItems
          .filter(item => item.date === dateKey && item.paymentStatus === 'completed')
          .reduce((sum, item) => sum + item.totalCost, 0),
        appointments: appointments.filter(item => item.date === dateKey && item.status !== 'cancelled').length,
      };
    });
  };

  const weeklyComboData = getWeeklyComboData();
  const weeklyRevenue = weeklyComboData.reduce((sum, item) => sum + item.revenue, 0);

  return (
    <div className="space-y-6 pb-12">
      {zoomedImage && (
        <ImageModal 
          src={zoomedImage.src} 
          alt={zoomedImage.alt}
          onClose={() => setZoomedImage(null)}
        />
      )}

      {/* Greeting Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-amber-500/10 via-amber-400/5 to-transparent p-5 rounded-2xl border-2 border-amber-500/40 dark:border-amber-500/30 shadow-md">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold flex items-center gap-2">
            <Sun className="h-6 w-6 text-amber-500 animate-pulse" />
            <span>{isTodaySelected ? "Good morning, Owner" : `Schedule for ${format(selectedDate, "EEE, dd MMM yyyy")}`}</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-1">
            {isTodaySelected 
              ? "Here's what's happening at your salon today." 
              : `Showing revenue, appointments & customer statistics for ${format(selectedDate, "dd MMMM yyyy")}.`}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {!isTodaySelected && (
            <Button 
              variant="outline" 
              size="sm" 
              className="text-xs h-9 border-2 border-amber-500/50 text-amber-600 dark:text-amber-400 hover:bg-amber-500/10 font-bold gap-1"
              onClick={handleResetToToday}
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset to Today
            </Button>
          )}

          {/* Stepper with Previous Day, Date Picker, and Next Day */}
          <div className="flex items-center rounded-lg border-2 border-slate-300 dark:border-slate-700 bg-card overflow-hidden shadow-sm">
            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-2.5 rounded-none border-r border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-muted gap-1"
              onClick={handlePrevDay}
              title="View Previous Day"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Prev</span>
            </Button>
            
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="ghost" size="sm" className="h-9 px-3 rounded-none text-foreground font-bold text-xs gap-1.5 hover:bg-muted">
                  <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
                  <span>{format(selectedDate, "EEE, dd MMM yyyy")}</span>
                  {isTodaySelected && (
                    <span className="text-[10px] bg-amber-500/20 text-amber-600 dark:text-amber-400 font-extrabold px-1.5 py-0.5 rounded ml-1">Today</span>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="end">
                <CalendarComponent
                  mode="single"
                  selected={selectedDate}
                  onSelect={handleSelectDate}
                  initialFocus
                />
              </PopoverContent>
            </Popover>

            <Button
              variant="ghost"
              size="sm"
              className="h-9 px-2.5 rounded-none border-l border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-muted gap-1"
              onClick={handleNextDay}
              title="View Next Day"
            >
              <span className="hidden sm:inline">Next</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </div>

      {/* SALONIQ 4 Hero KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Revenue Card */}
        <Card className="border-2 border-emerald-400 dark:border-emerald-700/80 shadow-md hover:shadow-lg transition-all bg-emerald-50/50 dark:bg-emerald-950/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {isTodaySelected ? "Today's Revenue" : `Revenue (${format(selectedDate, "dd MMM")})`}
                </p>
                <h3 className="text-2xl font-extrabold text-foreground mt-1">
                  ₹{todaysRevenue.toLocaleString('en-IN')}
                </h3>
                <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>{isTodaySelected ? "Completed payments today" : `Payments on ${format(selectedDate, "dd MMM")}`}</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-emerald-100 dark:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-xl shadow-xs">
                ₹
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Appointments Card */}
        <Card className="border-2 border-sky-400 dark:border-sky-700/80 shadow-md hover:shadow-lg transition-all bg-sky-50/50 dark:bg-sky-950/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {isTodaySelected ? "Today's Appointments" : `Appointments (${format(selectedDate, "dd MMM")})`}
                </p>
                <h3 className="text-2xl font-extrabold text-foreground mt-1">
                  {todaysAppointments.length}
                </h3>
                <div className="flex items-center gap-1 text-[11px] font-bold text-sky-600 dark:text-sky-400 mt-1">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>{todaysAppointments.filter(a => a.status === 'completed').length} completed, {todaysAppointments.filter(a => a.status === 'scheduled').length} booked</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-sky-100 dark:bg-sky-900/50 text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-xs">
                <Calendar className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* New Customers Card */}
        <Card className="border-2 border-purple-400 dark:border-purple-700/80 shadow-md hover:shadow-lg transition-all bg-purple-50/50 dark:bg-purple-950/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">
                  {isTodaySelected ? "New Customers Today" : `New Customers (${format(selectedDate, "dd MMM")})`}
                </p>
                <h3 className="text-2xl font-extrabold text-foreground mt-1">{newCustomersToday}</h3>
                <div className="flex items-center gap-1 text-[11px] font-bold text-purple-600 dark:text-purple-400 mt-1">
                  <TrendingUp className="h-3.5 w-3.5" />
                  <span>{isTodaySelected ? "Added today" : `Active on ${format(selectedDate, "dd MMM")}`}</span>
                </div>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-400 flex items-center justify-center shadow-xs">
                <User className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Pending Payments */}
        <Card className="border-2 border-amber-400 dark:border-amber-700/80 shadow-md hover:shadow-lg transition-all bg-amber-50/50 dark:bg-amber-950/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold text-muted-foreground">Pending Payments</p>
                <h3 className="text-2xl font-extrabold text-foreground mt-1">₹{pendingPayments.toLocaleString('en-IN')}</h3>
                <p className="text-[11px] font-semibold text-amber-600 dark:text-amber-400 mt-1">
                  {pendingItems.length} {pendingItems.length === 1 ? 'bill' : 'bills'} pending
                </p>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-100 dark:bg-amber-900/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shadow-xs">
                <Wallet className="h-6 w-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Expandable Extra Stats Cards */}
      <div>
        <div className="flex justify-end mb-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowAllStats(!showAllStats)}
            className="text-xs text-primary font-semibold hover:bg-muted"
          >
            {showAllStats ? 'Hide Extra Stats ▲' : 'View More Stats ▼'}
          </Button>
        </div>

        {showAllStats && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 pt-2 pb-4">
            <StatsCard title="Weekly Appts" value={weeklyComboData.reduce((sum, item) => sum + item.appointments, 0).toString()} description="Last 7 days" icon={<Calendar className="h-3.5 w-3.5" />} compact={true} />
            <StatsCard title="Weekly Rev" value={`₹${getPeriodRevenue(7).toLocaleString('en-IN')}`} description="Last 7 days" icon={<TrendingUp className="h-3.5 w-3.5" />} compact={true} />
            <StatsCard title="Monthly Rev" value={`₹${monthRevenue.toLocaleString('en-IN')}`} description="This month" icon={<TrendingUp className="h-3.5 w-3.5" />} compact={true} />
            <StatsCard title="Yearly Rev" value={`₹${yearRevenue.toLocaleString('en-IN')}`} description="This year" icon={<TrendingUp className="h-3.5 w-3.5" />} compact={true} />
            <StatsCard title="Staff" value={`${employees.filter(e => e.available).length}/${employees.length}`} description="Available/Total" icon={<Users className="h-3.5 w-3.5" />} compact={true} />
            <StatsCard title="Retention" value={`${retentionRate}%`} description={`${returningCustomers} returning`} icon={<Repeat className="h-3.5 w-3.5" />} compact={true} />
          </div>
        )}
      </div>

      {/* Bold Section Separator Divider */}
      <div className="my-6 border-b-2 border-slate-300 dark:border-slate-700" />

      {/* Main 4 Dashboard Tabs */}
      <div ref={tabsRef} id="tabs-section">
        <Tabs defaultValue="schedule" className="space-y-6" onValueChange={scrollToTabs}>
          <TabsList className="flex w-full justify-start border-b-2 border-slate-300 dark:border-slate-700 rounded-none p-0 bg-transparent space-x-4">
            <TabsTrigger 
              value="schedule" 
              className="px-4 py-2.5 text-xs sm:text-sm font-bold text-muted-foreground data-[state=active]:text-amber-500 data-[state=active]:border-b-4 data-[state=active]:border-amber-500 rounded-none bg-transparent"
            >
              <CalendarDays className="h-4 w-4 mr-2" />
              Appointments
            </TabsTrigger>
            <TabsTrigger 
              value="analytics" 
              className="px-4 py-2.5 text-xs sm:text-sm font-bold text-muted-foreground data-[state=active]:text-amber-500 data-[state=active]:border-b-4 data-[state=active]:border-amber-500 rounded-none bg-transparent"
            >
              <BarChart3 className="h-4 w-4 mr-2" />
              Analytics
            </TabsTrigger>
            <TabsTrigger 
              value="transactions" 
              className="px-4 py-2.5 text-xs sm:text-sm font-bold text-muted-foreground data-[state=active]:text-amber-500 data-[state=active]:border-b-4 data-[state=active]:border-amber-500 rounded-none bg-transparent"
            >
              <CreditCard className="h-4 w-4 mr-2" />
              Transactions
            </TabsTrigger>
            <TabsTrigger 
              value="download" 
              className="px-4 py-2.5 text-xs sm:text-sm font-bold text-muted-foreground data-[state=active]:text-amber-500 data-[state=active]:border-b-4 data-[state=active]:border-amber-500 rounded-none bg-transparent"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </TabsTrigger>
          </TabsList>

          {/* Tab 1: Today's Appointments Table & Widgets Grid */}
          <TabsContent value="schedule" className="space-y-6">
            {/* Row 1: Side-by-Side Appointment Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-stretch">
              {/* Left Column: Today's Appointments Card */}
              <Card className="border-2 border-slate-300 dark:border-slate-700 shadow-md flex flex-col h-full bg-card">
                <CardHeader className="p-3.5 sm:p-4 pb-2.5 flex flex-col gap-2.5 border-b border-slate-200 dark:border-slate-800">
                  {/* Top Row: Title, Badge and View All */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <CardTitle className="text-base font-bold text-foreground flex items-center gap-1.5 truncate">
                        <Clock className="h-4 w-4 text-amber-500 shrink-0" />
                        <span className="truncate">
                          {isTodaySelected ? "Today's Appointments" : `Appointments • ${format(selectedDate, "dd MMM")}`}
                        </span>
                      </CardTitle>
                      <Badge variant="outline" className="text-[11px] bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800 font-bold shrink-0">
                        {todaysAppointments.length}
                        {isTodayFiltered && ` of ${allTodaysAppointments.length}`}
                      </Badge>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs text-primary font-bold hover:bg-muted shrink-0 h-8 px-2.5" 
                      onClick={() => navigate('/booking')}
                    >
                      View All →
                    </Button>
                  </div>

                  {/* Filter Controls Row: Staff Filter + Booking Mode Filter + Reset */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                    <div className="flex flex-wrap items-center gap-2">
                      {/* Staff Filter Dropdown */}
                      <Select value={todayStaffFilter} onValueChange={setTodayStaffFilter}>
                        <SelectTrigger 
                          className={cn(
                            "h-8 text-xs font-semibold rounded-lg border-2 border-slate-300 dark:border-slate-700 bg-background hover:bg-muted/60 transition-all w-[135px] sm:w-[150px]",
                            todayStaffFilter !== 'all' && "border-amber-500 text-amber-600 dark:text-amber-400 font-bold bg-amber-500/10"
                          )}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <User className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <SelectValue placeholder="All Staff" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="border-2 border-slate-300 dark:border-slate-700">
                          <SelectItem value="all" className="text-xs font-bold">All Staff</SelectItem>
                          {employees.map((emp) => (
                            <SelectItem key={emp.id} value={emp.id} className="text-xs">
                              {emp.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {/* Booking Mode Filter Dropdown */}
                      <Select value={todayModeFilter} onValueChange={setTodayModeFilter}>
                        <SelectTrigger 
                          className={cn(
                            "h-8 text-xs font-semibold rounded-lg border-2 border-slate-300 dark:border-slate-700 bg-background hover:bg-muted/60 transition-all w-[115px] sm:w-[130px]",
                            todayModeFilter !== 'all' && "border-amber-500 text-amber-600 dark:text-amber-400 font-bold bg-amber-500/10"
                          )}
                        >
                          <div className="flex items-center gap-1.5 truncate">
                            <Layers className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                            <SelectValue placeholder="All Modes" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="border-2 border-slate-300 dark:border-slate-700">
                          <SelectItem value="all" className="text-xs font-bold">All Modes</SelectItem>
                          <SelectItem value="offline" className="text-xs">Offline</SelectItem>
                          <SelectItem value="online" className="text-xs">Online</SelectItem>
                          <SelectItem value="scheduled" className="text-xs">Scheduled</SelectItem>
                        </SelectContent>
                      </Select>

                      {/* Reset Button */}
                      {isTodayFiltered && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setTodayStaffFilter('all');
                            setTodayModeFilter('all');
                          }}
                          className="h-8 px-2 text-[11px] font-bold text-muted-foreground hover:text-amber-600 dark:hover:text-amber-400 flex items-center gap-1 shrink-0"
                          title="Reset Today's Filters"
                        >
                          <RotateCcw className="w-3 h-3 text-amber-500" />
                          <span>Reset</span>
                        </Button>
                      )}
                    </div>

                    <CardDescription className="text-xs text-muted-foreground truncate hidden md:block">
                      {isTodaySelected ? "Today's schedule" : `Schedule for ${format(selectedDate, "dd MMM")}`}
                    </CardDescription>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 pt-1 flex-1 flex flex-col">
                  {todaysAppointments.length > 0 ? (
                    <div className="overflow-x-auto scrollbar-thin flex-1">
                      <table className="w-full text-xs text-left min-w-[460px]">
                        <thead>
                          <tr className="border-b-2 border-slate-300 dark:border-slate-700 text-foreground font-bold">
                            <th className="py-2.5 px-2">Time</th>
                            <th className="py-2.5 px-2">Customer</th>
                            <th className="py-2.5 px-2">Service(s)</th>
                            <th className="py-2.5 px-2">Stylist / Staff</th>
                            <th className="py-2.5 px-2 text-center">Status</th>
                            <th className="py-2.5 px-2 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {todaysAppointments.map((apt) => {
                            const customer = customers.find(c => c.id === apt.customerId);
                            const employee = employees.find(e => e.id === apt.employeeId);
                            const serviceNames = apt.serviceIds
                              .map(id => services.find(s => s.id === id)?.name)
                              .filter(Boolean)
                              .join(', ');

                            const isCancelled = apt.status === 'cancelled';
                            const isNewCustomer = isAppointmentNewCustomer(apt, customers);
                            const customerName = customer?.name || apt.notes?.match(/Public Booking:\s*([^(]+)/)?.[1]?.trim() || 'Customer';
                            const customerPhone = customer?.phone || apt.notes?.match(/\(([^)]+)\)/)?.[1]?.trim() || '';
                            const paymentInfo = getAppointmentPaymentInfo(apt, tallyItems);
                            const aptMode = getAppointmentBookingMode(apt);

                            return (
                              <tr 
                                key={apt.id} 
                                onClick={() => handleOpenDetails(apt)}
                                className={`transition-all border-b cursor-pointer ${
                                  isCancelled 
                                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-l-4 border-l-rose-500 hover:bg-rose-100/70' 
                                    : 'hover:bg-muted/70 hover:shadow-2xs'
                                }`}
                                title="Click to view full appointment details"
                              >
                                <td className={`py-3 px-2 font-bold whitespace-nowrap ${isCancelled ? 'text-rose-700 dark:text-rose-300 line-through' : 'text-foreground'}`}>
                                  {apt.time}
                                </td>
                                <td className={`py-3 px-2 font-medium truncate max-w-[130px] ${isCancelled ? 'text-rose-900 dark:text-rose-200 font-bold' : 'group-hover:text-primary'}`} title={customerName}>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="hover:underline hover:text-primary transition-colors truncate">{customerName}</span>
                                    {isNewCustomer && (
                                      <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-extrabold tracking-wider uppercase bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                                        + NEW CUSTOMER
                                      </span>
                                    )}
                                    <span 
                                      className={cn(
                                        "text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase shrink-0 tracking-wider",
                                        aptMode === 'online' ? "bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300 border border-sky-300 dark:border-sky-800" :
                                        aptMode === 'scheduled' ? "bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800" :
                                        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
                                      )}
                                      title={`Booking Mode: ${aptMode}`}
                                    >
                                      {aptMode}
                                    </span>
                                  </div>
                                </td>
                                <td className={`py-3 px-2 truncate max-w-[110px] ${isCancelled ? 'text-rose-700 dark:text-rose-300 font-medium' : 'text-muted-foreground'}`} title={serviceNames || 'Haircut'}>
                                  {serviceNames || 'Haircut'}
                                </td>
                                <td className={`py-3 px-2 truncate max-w-[95px] ${isCancelled ? 'text-rose-700 dark:text-rose-300' : 'text-muted-foreground'}`} title={employee?.name || 'Stylist'}>
                                  {employee?.name || 'Stylist'}
                                </td>
                                <td className="py-3 px-2 text-center whitespace-nowrap">{getStatusBadge(apt.status)}</td>
                                <td className="py-3 px-2 text-right space-x-1 whitespace-nowrap">
                                  {isNewCustomer && !isStaff && !isCancelled && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 text-[11px] px-2 font-bold whitespace-nowrap shadow-2xs border-amber-400 dark:border-amber-700 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRegisteringAppointment(apt);
                                      }}
                                      title="Register customer in salon database"
                                    >
                                      <UserPlus className="w-3 h-3 mr-1 text-amber-600 dark:text-amber-400" />
                                      Add Customer
                                    </Button>
                                  )}
                                  {!isCancelled ? (
                                    paymentInfo.isPaid ? (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-7 text-[11px] px-2.5 font-bold whitespace-nowrap shadow-2xs border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 bg-emerald-50/50 dark:bg-emerald-950/30 hover:bg-emerald-100 dark:hover:bg-emerald-900/50"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          handleOpenDetails(apt);
                                        }}
                                      >
                                        Manage
                                      </Button>
                                    ) : (
                                      <Button
                                        variant="outline"
                                        size="sm"
                                        className="h-7 text-[11px] px-2 font-bold whitespace-nowrap shadow-2xs border-amber-300 dark:border-amber-700 text-amber-800 dark:text-amber-300 bg-amber-50/60 dark:bg-amber-950/30 hover:bg-amber-100"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          setSelectedAppointment({
                                            id: apt.id,
                                            customerName,
                                            customerPhone,
                                            amount: paymentInfo.pendingAmount
                                          });
                                          setPaymentDialogOpen(true);
                                        }}
                                      >
                                        Pay ₹{paymentInfo.pendingAmount}
                                      </Button>
                                    )
                                  ) : (
                                    <span 
                                      className="text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/40 px-2 py-0.5 rounded cursor-default"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      Cancelled
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-8 text-center space-y-3 flex-1 flex flex-col items-center justify-center my-auto">
                      <Calendar className="h-10 w-10 mx-auto text-muted-foreground/60" />
                      {isTodayFiltered ? (
                        <>
                          <p className="text-xs font-semibold text-foreground">
                            No appointments match the selected filters
                          </p>
                          <p className="text-[11px] text-muted-foreground max-w-xs">
                            Try switching to "All Staff" or "All Modes" to see all scheduled appointments.
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs font-bold border-amber-300 dark:border-amber-700 text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40"
                            onClick={() => {
                              setTodayStaffFilter('all');
                              setTodayModeFilter('all');
                            }}
                          >
                            <RotateCcw className="h-3 w-3 mr-1.5 text-amber-500" />
                            Reset Filters
                          </Button>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-muted-foreground">
                            {isTodaySelected ? "No appointments scheduled for today" : `No appointments scheduled for ${format(selectedDate, "dd MMM yyyy")}`}
                          </p>
                          <Button 
                            size="sm" 
                            className="text-xs bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold" 
                            onClick={() => navigate(`/booking?date=${selectedDateKey}`)}
                          >
                            <Plus className="h-3.5 w-3.5 mr-1" /> Add Appointment
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Right Column: Upcoming Appointments Card */}
              <Card className="border-2 border-slate-300 dark:border-slate-700 shadow-md flex flex-col h-full bg-card">
                <CardHeader className="p-4 pb-2.5 flex flex-col gap-2 border-b border-slate-200 dark:border-slate-800">
                  {/* Top Row: Title, Badge and Book Button */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <CardTitle className="text-base font-bold text-foreground flex items-center gap-1.5 truncate">
                        <CalendarDays className="h-4 w-4 text-indigo-500 shrink-0" />
                        <span className="truncate">Upcoming Appointments</span>
                      </CardTitle>
                      <Badge variant="outline" className="text-[10px] sm:text-[11px] bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300 border-indigo-200 dark:border-indigo-800 font-bold shrink-0">
                        {isTodaySelected ? 'Tomorrow' : 'Next Day'} • {format(tomorrow, "EEE, dd MMM")}
                      </Badge>
                      <Badge variant="secondary" className="text-[10px] sm:text-[11px] font-bold shrink-0">
                        {displayedUpcomingAppointments.length} of {upcomingViewMode === 'tomorrow' ? allTomorrowsAppointments.length : allSevenDaysAppointments.length}
                      </Badge>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-xs text-primary font-bold hover:bg-muted shrink-0 h-8 px-2" 
                      onClick={() => navigate(`/booking?date=${tomorrowDateKey}`)}
                    >
                      Book for {isTodaySelected ? 'Tomorrow' : format(tomorrow, 'dd MMM')} +
                    </Button>
                  </div>

                  {/* Filter and View Toggle Row */}
                  <div className="flex items-center justify-between gap-2 flex-wrap pt-0.5">
                    {/* Filter controls */}
                    <div className="flex items-center gap-2 flex-wrap">
                      {/* Staff Filter */}
                      <Select value={upcomingStaffFilter} onValueChange={setUpcomingStaffFilter}>
                        <SelectTrigger className="h-8 text-xs w-[135px] border-2 border-slate-300 dark:border-slate-700 bg-background font-medium">
                          <div className="flex items-center gap-1.5 truncate">
                            <User className="w-3 h-3 text-indigo-500 shrink-0" />
                            <SelectValue placeholder="All Staff" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="border-2 border-slate-300 dark:border-slate-700">
                          <SelectItem value="all" className="text-xs font-bold">All Staff</SelectItem>
                          {employees.map((emp) => (
                            <SelectItem key={emp.id} value={emp.id} className="text-xs">
                              {emp.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>

                      {/* Booking Mode Filter */}
                      <Select value={upcomingModeFilter} onValueChange={setUpcomingModeFilter}>
                        <SelectTrigger className="h-8 text-xs w-[115px] border-2 border-slate-300 dark:border-slate-700 bg-background font-medium">
                          <div className="flex items-center gap-1.5 truncate">
                            <Layers className="w-3 h-3 text-indigo-500 shrink-0" />
                            <SelectValue placeholder="All Modes" />
                          </div>
                        </SelectTrigger>
                        <SelectContent className="border-2 border-slate-300 dark:border-slate-700">
                          <SelectItem value="all" className="text-xs font-bold">All Modes</SelectItem>
                          <SelectItem value="offline" className="text-xs">Offline</SelectItem>
                          <SelectItem value="online" className="text-xs">Online</SelectItem>
                          <SelectItem value="scheduled" className="text-xs">Scheduled</SelectItem>
                        </SelectContent>
                      </Select>

                      {/* Reset Button */}
                      {isUpcomingFiltered && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setUpcomingStaffFilter('all');
                            setUpcomingModeFilter('all');
                          }}
                          className="h-8 px-2 text-[11px] font-bold text-muted-foreground hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center gap-1 shrink-0"
                          title="Reset Upcoming Filters"
                        >
                          <RotateCcw className="w-3 h-3 text-indigo-500" />
                          <span>Reset</span>
                        </Button>
                      )}
                    </div>

                    {/* Tomorrow / Next 7 Days Toggle */}
                    <div className="flex items-center rounded-lg border border-slate-300 dark:border-slate-700 bg-muted/50 p-0.5 text-xs shrink-0 ml-auto">
                      <button
                        type="button"
                        className={`px-2 py-0.5 rounded-md transition-all text-[11px] font-bold ${
                          upcomingViewMode === 'tomorrow'
                            ? 'bg-background text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                        onClick={() => setUpcomingViewMode('tomorrow')}
                      >
                        Tomorrow ({tomorrowsAppointments.length})
                      </button>
                      <button
                        type="button"
                        className={`px-2 py-0.5 rounded-md transition-all text-[11px] font-bold ${
                          upcomingViewMode === 'week'
                            ? 'bg-background text-foreground shadow-xs'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                        onClick={() => setUpcomingViewMode('week')}
                      >
                        Next 7 Days ({sevenDaysAppointments.length})
                      </button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-3 sm:p-4 pt-1 flex-1 flex flex-col">
                  {displayedUpcomingAppointments.length > 0 ? (
                    <div className="overflow-x-auto scrollbar-thin flex-1">
                      <table className="w-full text-xs text-left min-w-[500px]">
                        <thead>
                          <tr className="border-b-2 border-slate-300 dark:border-slate-700 text-foreground font-bold">
                            {upcomingViewMode === 'week' && <th className="py-2.5 px-2">Date</th>}
                            <th className="py-2.5 px-2">Time</th>
                            <th className="py-2.5 px-2">Customer & Phone</th>
                            <th className="py-2.5 px-2">Service(s)</th>
                            <th className="py-2.5 px-2">Stylist / Staff</th>
                            <th className="py-2.5 px-2 text-center">Status</th>
                            <th className="py-2.5 px-2 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {displayedUpcomingAppointments.map((apt) => {
                            const customer = customers.find(c => c.id === apt.customerId);
                            const employee = employees.find(e => e.id === apt.employeeId);
                            const serviceNames = apt.serviceIds
                              .map(id => services.find(s => s.id === id)?.name)
                              .filter(Boolean)
                              .join(', ');

                            const isCancelled = apt.status === 'cancelled';
                            const isNewCustomer = isAppointmentNewCustomer(apt, customers);
                            const customerName = customer?.name || apt.notes?.match(/Public Booking:\s*([^(]+)/)?.[1]?.trim() || 'Customer';
                            const customerPhone = customer?.phone || apt.notes?.match(/\(([^)]+)\)/)?.[1]?.trim() || '—';
                            const paymentInfo = getAppointmentPaymentInfo(apt, tallyItems);
                            const aptMode = getAppointmentBookingMode(apt);

                            return (
                              <tr 
                                key={apt.id} 
                                onClick={() => handleOpenDetails(apt)}
                                className={`transition-all border-b cursor-pointer ${
                                  isCancelled 
                                    ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-900 dark:text-rose-200 border-l-4 border-l-rose-500 hover:bg-rose-100/70' 
                                    : 'hover:bg-muted/70 hover:shadow-2xs'
                                }`}
                                title="Click to view full appointment details"
                              >
                                {upcomingViewMode === 'week' && (
                                  <td className="py-3 px-2 font-bold text-indigo-600 dark:text-indigo-400 whitespace-nowrap">
                                    {format(new Date(`${apt.date}T00:00:00`), 'EEE, dd MMM')}
                                  </td>
                                )}
                                <td className={`py-3 px-2 font-bold whitespace-nowrap ${isCancelled ? 'text-rose-700 dark:text-rose-300 line-through' : 'text-foreground'}`}>
                                  <div className="flex items-center gap-1.5">
                                    <Clock className="h-3.5 w-3.5 text-indigo-500 shrink-0" />
                                    <span>{apt.time}</span>
                                  </div>
                                </td>
                                <td className={`py-3 px-2 truncate max-w-[130px] ${isCancelled ? 'text-rose-900 dark:text-rose-200' : ''}`}>
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <p className="font-medium text-foreground text-xs truncate hover:underline hover:text-primary transition-colors" title={customerName}>{customerName}</p>
                                    {isNewCustomer && (
                                      <span className="inline-flex items-center px-1.5 py-0.2 rounded text-[9px] font-extrabold tracking-wider uppercase bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 shrink-0">
                                        + NEW CUSTOMER
                                      </span>
                                    )}
                                    <span 
                                      className={cn(
                                        "text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase shrink-0 tracking-wider",
                                        aptMode === 'online' ? "bg-sky-100 text-sky-800 dark:bg-sky-950/80 dark:text-sky-300 border border-sky-300 dark:border-sky-800" :
                                        aptMode === 'scheduled' ? "bg-purple-100 text-purple-800 dark:bg-purple-950/80 dark:text-purple-300 border border-purple-300 dark:border-purple-800" :
                                        "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 border border-slate-300 dark:border-slate-700"
                                      )}
                                      title={`Booking Mode: ${aptMode}`}
                                    >
                                      {aptMode}
                                    </span>
                                  </div>
                                  <p className="text-[10px] text-muted-foreground truncate">{customerPhone}</p>
                                </td>
                                <td className={`py-3 px-2 truncate max-w-[110px] ${isCancelled ? 'text-rose-700 dark:text-rose-300 font-medium' : 'text-muted-foreground'}`} title={serviceNames || 'Salon Service'}>
                                  {serviceNames || 'Salon Service'}
                                </td>
                                <td className={`py-3 px-2 truncate max-w-[95px] ${isCancelled ? 'text-rose-700 dark:text-rose-300' : 'text-muted-foreground'}`} title={employee?.name || 'Stylist'}>
                                  {employee?.name || 'Stylist'}
                                </td>
                                <td className="py-3 px-2 text-center whitespace-nowrap">{getStatusBadge(apt.status)}</td>
                                <td className="py-3 px-2 text-right space-x-1 whitespace-nowrap">
                                  {isNewCustomer && !isStaff && !isCancelled && (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 text-[11px] px-2 font-bold whitespace-nowrap shadow-2xs border-amber-400 dark:border-amber-700 text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/40"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        setRegisteringAppointment(apt);
                                      }}
                                      title="Register customer in salon database"
                                    >
                                      <UserPlus className="w-3 h-3 mr-1 text-amber-600 dark:text-amber-400" />
                                      Add Customer
                                    </Button>
                                  )}
                                  {!isCancelled ? (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      className="h-7 text-[11px] px-2.5 font-bold shadow-2xs border-slate-300 dark:border-slate-700 hover:border-amber-500 hover:text-amber-600 dark:hover:text-amber-400 bg-background"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleOpenDetails(apt);
                                      }}
                                    >
                                      Manage
                                    </Button>
                                  ) : (
                                    <span 
                                      className="text-[11px] font-bold text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-900/40 px-2 py-0.5 rounded cursor-default"
                                      onClick={(e) => e.stopPropagation()}
                                    >
                                      Cancelled
                                    </span>
                                  )}
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-8 text-center space-y-3 flex-1 flex flex-col items-center justify-center my-auto">
                      <CalendarDays className="h-10 w-10 mx-auto text-muted-foreground/60" />
                      {isUpcomingFiltered ? (
                        <>
                          <p className="text-xs font-semibold text-foreground">
                            No upcoming appointments match the selected filters
                          </p>
                          <p className="text-[11px] text-muted-foreground max-w-xs">
                            Try switching to "All Staff" or "All Modes" to view all upcoming bookings.
                          </p>
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs font-bold border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/40"
                            onClick={() => {
                              setUpcomingStaffFilter('all');
                              setUpcomingModeFilter('all');
                            }}
                          >
                            <RotateCcw className="h-3 w-3 mr-1.5 text-indigo-500" />
                            Reset Filters
                          </Button>
                        </>
                      ) : (
                        <>
                          <p className="text-xs text-muted-foreground">
                            {upcomingViewMode === 'tomorrow'
                              ? `No appointments scheduled for ${isTodaySelected ? 'tomorrow' : format(tomorrow, "dd MMM yyyy")}`
                              : `No upcoming appointments scheduled over the next 7 days`}
                          </p>
                          <Button 
                            size="sm" 
                            className="text-xs bg-indigo-600 hover:bg-indigo-700 text-white font-bold" 
                            onClick={() => navigate(`/booking?date=${tomorrowDateKey}`)}
                          >
                            <Plus className="h-3.5 w-3.5 mr-1" /> Schedule for {isTodaySelected ? 'Tomorrow' : format(tomorrow, 'dd MMM')}
                          </Button>
                        </>
                      )}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Row 2: Analytics & Actions Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left Column (2/3 width on desktop): Revenue Overview Chart & Staff Performance */}
              <div className="lg:col-span-2 space-y-6">
                {/* 7-Day Revenue & Appointments Overview Chart */}
                <Card className="border-2 border-slate-300 dark:border-slate-700 shadow-md">
                  <CardHeader className="p-4 pb-2 flex flex-row items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-semibold flex items-center gap-2">
                        <BarChart3 className="h-4 w-4 text-amber-500" />
                        <span>Revenue Overview (Last 7 Days)</span>
                      </CardTitle>
                    </div>
                    <div className="text-right">
                      <span className="text-xs text-muted-foreground">Total Revenue</span>
                      <p className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">₹{weeklyRevenue.toLocaleString('en-IN')}</p>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-2">
                    <div className="h-64 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={weeklyComboData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="3 3" opacity={0.2} />
                          <XAxis dataKey="day" style={{ fontSize: '11px' }} />
                          <YAxis yAxisId="left" style={{ fontSize: '11px' }} />
                          <YAxis yAxisId="right" orientation="right" style={{ fontSize: '11px' }} />
                          <Tooltip />
                          <Legend wrapperStyle={{ fontSize: '11px' }} />
                          <Bar yAxisId="left" dataKey="revenue" name="Revenue (₹)" fill="#10b981" radius={[4, 4, 0, 0]} />
                          <Line yAxisId="right" type="monotone" dataKey="appointments" name="Appointments" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>

                {/* Staff Performance & Commissions */}
                <StaffPerformanceWidget />
              </div>

              {/* Right Column (1/3 width on desktop): Quick Actions, Alerts, Retention & Business Summary */}
              <div className="space-y-6">
                <QuickActions 
                  onNewAppointment={() => navigate('/booking')} 
                />
                <AlertsWidget />
                <CustomerRetentionWidget />
                <BusinessSummaryWidget />
              </div>
            </div>
          </TabsContent>

          {/* Tab 2: Analytics */}
          <TabsContent value="analytics" className="space-y-6">
            <AnalyticsTab />
          </TabsContent>

          {/* Tab 3: Transactions */}
          <TabsContent value="transactions" className="space-y-6">
            <TransactionsTab />
          </TabsContent>

          {/* Tab 4: Download Data */}
          <TabsContent value="download" className="space-y-6">
            <DownloadDataTab />
          </TabsContent>
        </Tabs>
      </div>

      {/* Payment Dialog */}
      {selectedAppointment && (
        <PaymentDialog
          open={paymentDialogOpen}
          onOpenChange={setPaymentDialogOpen}
          amount={selectedAppointment.amount}
          customerPhone={selectedAppointment.customerPhone}
          customerId={appointments.find(a => a.id === selectedAppointment.id)?.customerId}
          customerName={selectedAppointment.customerName}
          currentServiceIds={appointments.find(a => a.id === selectedAppointment.id)?.serviceIds}
          currentEmployeeId={appointments.find(a => a.id === selectedAppointment.id)?.employeeId}
          onBookNextAppointment={async (nextData) => {
            if (isStaffSlotBooked(appointments, nextData.employeeId, nextData.date, nextData.time)) {
              const staffName = employees.find(e => e.id === nextData.employeeId)?.name || 'Selected staff member';
              toast.error(`${staffName} is already booked at ${nextData.time} on ${format(new Date(nextData.date), 'dd MMM yyyy')}. Please select another time slot.`);
              return;
            }

            const newApt = {
              id: `apt-${Date.now()}`,
              customerId: nextData.customerId || appointments.find(a => a.id === selectedAppointment.id)?.customerId || '',
              employeeId: nextData.employeeId,
              serviceIds: nextData.serviceIds,
              date: nextData.date,
              time: nextData.time,
              status: 'scheduled' as const,
              bookingMode: 'scheduled' as const,
              paymentStatus: 'pending' as const,
              paidAmount: 0,
              total: nextData.total,
              notes: nextData.notes || `Next appointment for ${selectedAppointment.customerName}`,
              createdAt: new Date().toISOString()
            };
            addAppointment(newApt);
            toast.success(`Next appointment scheduled for ${selectedAppointment.customerName} on ${format(new Date(nextData.date), 'dd MMM yyyy')}!`);
          }}
          onCancelAppointment={async (): Promise<void> => {
            const appointment = appointments.find(a => a.id === selectedAppointment.id);
            if (!appointment) return;
            
            await updateAppointment(appointment.id, { status: 'cancelled' });
            const customer = customers.find(c => c.id === appointment.customerId);
            const employee = employees.find(e => e.id === appointment.employeeId);
            
            if (customer && employee) {
              addTallyItem({
                date: appointment.date,
                time: appointment.time,
                customerName: customer.name,
                customerPhone: customer.phone,
                staffName: employee.name,
                services: appointment.serviceIds
                  .map(id => ({
                    name: services.find(s => s.id === id)?.name || 'Unknown Service',
                    price: services.find(s => s.id === id)?.price || 0
                  }))
                  .filter(service => service.name !== 'Unknown Service'),
                totalCost: selectedAppointment.amount,
                paymentMethod: 'cash',
                paymentStatus: 'cancelled'
              });
            }
            toast.success('Appointment cancelled successfully');
          }}
          onPaymentComplete={async (method: PaymentMethod | 'pending', upiTransactionId?: string, pendingAmount?: number): Promise<void> => {
            const appointment = appointments.find(a => a.id === selectedAppointment.id);
            if (!appointment) {
              toast.error('Appointment not found');
              return;
            }
            
            const customer = customers.find(c => c.id === appointment.customerId);
            const employee = employees.find(e => e.id === appointment.employeeId);
            
            if (method === 'pending') {
              const pendingAmt = pendingAmount !== undefined ? pendingAmount : selectedAppointment.amount;
              await updateAppointment(appointment.id, { 
                status: 'scheduled',
                paymentStatus: 'pending',
                paidAmount: 0
              });
              
              if (customer) {
                addPendingAmount(customer.id, pendingAmt);
              }

              if (customer && employee) {
                addTallyItem({
                  date: appointment.date,
                  time: appointment.time,
                  customerName: customer.name,
                  customerPhone: customer.phone,
                  staffName: employee.name,
                  services: appointment.serviceIds
                    .map(id => ({
                      name: services.find(s => s.id === id)?.name || 'Unknown Service',
                      price: services.find(s => s.id === id)?.price || 0
                    }))
                    .filter(service => service.name !== 'Unknown Service'),
                  totalCost: pendingAmt,
                  paymentMethod: 'cash',
                  paymentStatus: 'pending'
                });
              }
              toast.success(`Pending payment of ₹${pendingAmt.toLocaleString('en-IN')} added to ${customer?.name || 'customer'}`);
            } else {
              const previousPaid = appointment.paidAmount || 0;
              const newPaidTotal = previousPaid + selectedAppointment.amount;
              const isFullPayment = newPaidTotal >= appointment.total;

              await updateAppointment(appointment.id, { 
                status: 'completed',
                paymentStatus: isFullPayment ? 'completed' : 'partial',
                paidAmount: newPaidTotal,
                paymentMethod: method
              });
              
              if (customer && employee) {
                const newTallyItem = addTallyItem({
                  date: appointment.date,
                  time: appointment.time,
                  customerName: customer.name,
                  customerPhone: customer.phone,
                  staffName: employee.name,
                  services: appointment.serviceIds
                    .map(id => ({
                      name: services.find(s => s.id === id)?.name || 'Unknown Service',
                      price: services.find(s => s.id === id)?.price || 0
                    }))
                    .filter(service => service.name !== 'Unknown Service'),
                  totalCost: selectedAppointment.amount,
                  paymentMethod: method,
                  paymentStatus: 'completed'
                });
                
                if (method === 'upi' && upiTransactionId) {
                  updatePaymentStatus(newTallyItem.id, 'completed', upiTransactionId);
                }
              }
              toast.success(`Payment of ₹${selectedAppointment.amount.toLocaleString('en-IN')} processed successfully!`);
            }
          }}
        />
      )}

      {/* Appointment Details Modal protected by Error Boundary */}
      <ModalErrorBoundary key={detailsAppointment?.id || 'none'} isOpen={detailsModalOpen} onClose={() => setDetailsModalOpen(false)}>
        <AppointmentDetailsModal
          open={detailsModalOpen}
          onOpenChange={setDetailsModalOpen}
          appointment={detailsAppointment}
          onPayClick={(apt) => {
            const customer = customers.find(c => c.id === apt.customerId);
            const customerName = customer?.name || apt.notes?.match(/Public Booking:\s*([^(]+)/)?.[1]?.trim() || 'Customer';
            const customerPhone = customer?.phone || apt.notes?.match(/\(([^)]+)\)/)?.[1]?.trim() || '';
            const paymentInfo = getAppointmentPaymentInfo(apt, tallyItems);
            setSelectedAppointment({
              id: apt.id,
              customerName,
              customerPhone,
              amount: paymentInfo.pendingAmount
            });
            setPaymentDialogOpen(true);
          }}
        />
      </ModalErrorBoundary>

      {/* Register Customer Modal */}
      <RegisterCustomerModal
        appointment={registeringAppointment}
        open={Boolean(registeringAppointment)}
        onOpenChange={(open) => {
          if (!open) setRegisteringAppointment(null);
        }}
      />
    </div>
  );
};

export default Dashboard;
