import { useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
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
  MapPin
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext-Loginpage";
import { useToast } from "@/hooks/use-toast";
import Layout from "@/components/Layout";
import Booking from "@/pages/Booking";
import StaffExpenses from "@/components/staff/StaffExpenses";
import StaffAttendance from "@/components/staff/StaffAttendance";
import { PwaInstallButton } from "@/components/PwaInstallButton";

export default function StaffDashboard() {
  const { user, isAuthenticated, login, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const location = useLocation();
  const [searchParams] = useSearchParams();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isExpensesTab = location.pathname === '/staff/expenses' || searchParams.get('tab') === 'expenses';
  const isAttendanceTab = location.pathname === '/staff/attendance' || searchParams.get('tab') === 'attendance';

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

  const handleFillStaff = (u: string, p: string) => {
    setUserName(u);
    setPassword(p);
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
              SALONIQ Stylist PWA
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
                  Staff Username / Email
                </Label>
                <Input
                  type="text"
                  placeholder="e.g. priyanka_stylist"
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

            {/* Quick Demo Helper for Verified Staff */}
            <div className="pt-3 border-t border-slate-800 text-center space-y-2">
              <p className="text-[11px] text-slate-400">Quick Test Credentials (Shop Isolated):</p>
              <div className="grid grid-cols-1 gap-1.5 text-left">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleFillStaff("priyanka_stylist", "priyanka@123")}
                  className="justify-between h-8 text-[11px] border-slate-700 hover:border-amber-500/50 hover:bg-amber-950/20 text-slate-300"
                >
                  <span className="font-semibold text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Priyanka Patil
                  </span>
                  <span className="text-[10px] text-muted-foreground">Shop 1 (Glow & Style)</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleFillStaff("rahul_stylist", "rahul@123")}
                  className="justify-between h-8 text-[11px] border-slate-700 hover:border-amber-500/50 hover:bg-amber-950/20 text-slate-300"
                >
                  <span className="font-semibold text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Rahul Sharma
                  </span>
                  <span className="text-[10px] text-muted-foreground">Shop 1 (Glow & Style)</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleFillStaff("deepak_stylist", "deepak@123")}
                  className="justify-between h-8 text-[11px] border-slate-700 hover:border-amber-500/50 hover:bg-amber-950/20 text-slate-300"
                >
                  <span className="font-semibold text-amber-400 flex items-center gap-1">
                    <Sparkles className="w-3 h-3" /> Deepak Verma
                  </span>
                  <span className="text-[10px] text-muted-foreground">Shop 2 (Bandra West)</span>
                </Button>
              </div>
            </div>

            {/* PWA Installation Button for Stylist & Staff App */}
            <div className="pt-2">
              <PwaInstallButton
                kind="staff"
                className="w-full h-10 bg-emerald-600 hover:bg-emerald-500 text-white shadow-md shadow-emerald-600/25"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Authenticated Staff Workspace: Reuses official SALONIQ CRM Layout
  return (
    <Layout>
      {isAttendanceTab ? (
        <StaffAttendance />
      ) : isExpensesTab ? (
        <StaffExpenses />
      ) : (
        <Booking />
      )}
    </Layout>
  );
}
