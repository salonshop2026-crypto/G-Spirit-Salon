import { useState } from "react";
import { useLocation, useSearchParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Scissors,
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  MapPin,
  Zap,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext-Loginpage";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import Booking from "@/pages/Booking";
import StaffExpenses from "@/components/staff/StaffExpenses";
import StaffAttendance from "@/components/staff/StaffAttendance";
import StaffProfile from "@/components/staff/StaffProfile";
import Inventory from "@/pages/Inventory";
import { PwaInstallButton } from "@/components/PwaInstallButton";

export default function StaffDashboard() {
  const { user, isAuthenticated, login, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isExpensesTab = location.pathname === '/staff/expenses' || searchParams.get('tab') === 'expenses';
  const isAttendanceTab = location.pathname === '/staff/attendance' || searchParams.get('tab') === 'attendance';
  const isProfileTab = location.pathname === '/staff/profile' || searchParams.get('tab') === 'profile';
  const isInventoryTab = location.pathname === '/staff/in-use-products';

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !password) {
      toast({
        title: "Validation Error",
        description: "Please enter your staff username and password.",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(userName.trim(), password);
      if (res.success) {
        toast({
          title: "Staff Login Successful",
          description: `Welcome back, ${userName}!`,
        });
      } else {
        toast({
          title: "Login Failed",
          description: res.error || res.message || "Invalid credentials",
          variant: "destructive",
        });
      }
    } catch (err: unknown) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillStaff = async (u: string, p: string, instantLogin: boolean = false) => {
    setUserName(u);
    setPassword(p);
    if (instantLogin) {
      setIsSubmitting(true);
      try {
        const res = await login(u, p);
        if (res.success) {
          toast({
            title: "Staff Login Successful",
            description: `Welcome back, ${u}!`,
          });
        } else {
          toast({
            title: "Login Failed",
            description: res.error || res.message || "Invalid credentials",
            variant: "destructive",
          });
        }
      } catch (err: unknown) {
        toast({
          title: "Error",
          description: err instanceof Error ? err.message : "An unexpected error occurred",
          variant: "destructive",
        });
      } finally {
        setIsSubmitting(false);
      }
    } else {
      toast({
        title: "Credentials Loaded",
        description: "Staff credentials loaded! Click Sign In or use 1-Click Login.",
      });
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  // If not authenticated as Staff (or Admin testing), show dedicated Staff Portal Login
  const isAuthorized = isAuthenticated && user && (user.role === "STAFF" || user.role === "ADMIN");

  if (!isAuthorized) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 p-4">
        <Card className="w-full max-w-md bg-slate-900 border-2 border-amber-500/30 text-slate-100 shadow-2xl">
          <CardHeader className="space-y-2 text-center pb-4">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-amber-500/20 mb-2">
              <Scissors className="h-7 w-7" />
            </div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400 text-xs font-semibold mx-auto">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              G-Spirit Stylist PWA
            </div>
            <CardTitle className="text-2xl font-bold tracking-tight text-white">
              Stylist & Staff Portal
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Access your assigned client bookings, today's schedule, and services
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-3.5">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-300">
                  Staff Email
                </Label>
                <Input
                  type="email"
                  placeholder="Enter your registered staff email"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="h-10 text-xs bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-amber-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-300">
                  Password
                </Label>
                <Input
                  type="password"
                  placeholder="Enter staff password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-10 text-xs bg-slate-800/80 border-slate-700 text-white placeholder:text-slate-500 font-mono focus-visible:ring-amber-500"
                  required
                />
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold text-xs shadow-md mt-2"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Verifying...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="h-4 w-4" /> Sign In to Staff Workspace
                  </span>
                )}
              </Button>
            </form>



            {/* PWA Installation Button for Stylist & Staff App */}
            <div className="pt-2">
              <PwaInstallButton
                kind="staff"
                className="w-full h-10 bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/25 cursor-pointer"
              />
            </div>

            {/* Links */}
            <div className="pt-2 text-center text-xs text-slate-400 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate("/admin")}
                className="hover:text-amber-400 transition-colors cursor-pointer"
              >
                Admin Portal &rarr;
              </button>
              <button
                type="button"
                onClick={() => navigate("/manager")}
                className="hover:text-amber-400 transition-colors cursor-pointer"
              >
                Manager Portal &rarr;
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Authenticated Staff Workspace: Reuses official G-Spirit layout
  return (
    <Layout>
      {isAttendanceTab ? (
        <StaffAttendance />
      ) : isExpensesTab ? (
        <StaffExpenses />
      ) : isInventoryTab ? (
        <Inventory inUseOnly />
      ) : isProfileTab ? (
        <StaffProfile />
      ) : (
        <Booking />
      )}
    </Layout>
  );
}
