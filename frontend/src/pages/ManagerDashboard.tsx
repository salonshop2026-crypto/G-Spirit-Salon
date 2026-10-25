import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext-Loginpage";
import Layout from "@/components/Layout";
import Dashboard from "@/pages/Index";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  KeyRound,
  Loader2,
  ShieldCheck,
  Sparkles,
  Eye,
  EyeOff,
  Store,
  Lock,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { PwaInstallButton } from "@/components/PwaInstallButton";
import { shopService, ShopRecord } from "@/services/shopService";

export default function ManagerDashboard() {
  const { user, isAuthenticated, login, isLoading: authLoading } = useAuth();
  const navigate = useNavigate();

  const [userName, setUserName] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [shopsWithManagers, setShopsWithManagers] = useState<ShopRecord[]>([]);

  useEffect(() => {
    void shopService.getShopsList().then((list) => {
      const activeWithManagers = list.filter(s => s.manager && s.manager.userName);
      setShopsWithManagers(activeWithManagers);
    });
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userName.trim() || !password) {
      toast.error("Please enter both manager username and password.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await login(userName.trim(), password);
      if (res.success) {
        toast.success(res.message || `Welcome back, Manager ${userName}!`);
      } else {
        toast.error(res.error || res.message || "Invalid manager credentials");
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : "An unexpected error occurred during login");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFillDemo = async (demoUser: string, demoPass: string, instantLogin: boolean = false) => {
    setUserName(demoUser);
    setPassword(demoPass);
    if (instantLogin) {
      setIsSubmitting(true);
      try {
        const res = await login(demoUser, demoPass);
        if (res.success) {
          toast.success(res.message || `Welcome back, Manager ${demoUser}!`);
        } else {
          toast.error(res.error || res.message || "Invalid manager credentials");
        }
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : "Login failed");
      } finally {
        setIsSubmitting(false);
      }
    } else {
      toast.info("Manager credentials loaded! Click Sign In or use 1-Click Login.");
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0b0f19] text-white">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  // If user is authenticated as Manager or Admin, render the actual Admin Dashboard UI wrapped in Layout
  if (isAuthenticated && user && (user.role === 'MANAGER' || user.role === 'ADMIN')) {
    return (
      <Layout>
        <Dashboard />
      </Layout>
    );
  }

  // Dedicated SALONIQ Manager Login Portal
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-radial from-[#131d33] via-[#0b0f19] to-[#06080e] p-4 text-white">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <div className="inline-flex h-16 w-16 rounded-2xl bg-gradient-to-tr from-amber-600 via-amber-400 to-yellow-200 items-center justify-center shadow-xl shadow-amber-500/20 text-slate-950 font-bold mb-2">
            <Sparkles className="h-9 w-9 fill-current" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-amber-200 via-amber-400 to-yellow-300 bg-clip-text text-transparent">
            SALONIQ
          </h1>
          <p className="text-xs uppercase tracking-widest text-amber-400/80 font-semibold">
            Branch Manager Portal
          </p>
        </div>

        {/* Login Card */}
        <Card className="bg-[#111827]/90 border border-amber-500/20 shadow-2xl backdrop-blur-md text-white">
          <CardHeader className="space-y-1.5 pb-4 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs font-semibold mx-auto">
              <ShieldCheck className="h-3.5 w-3.5 text-amber-400" />
              Branch Level Access
            </div>
            <CardTitle className="text-xl font-bold tracking-tight text-white">
              Manager Sign In
            </CardTitle>
            <CardDescription className="text-gray-400 text-xs">
              Enter credentials set by Admin on the Admin Dashboard to access your assigned branch
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-4">
            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-gray-200">
                  Manager Username / Email
                </Label>
                <Input
                  type="text"
                  placeholder="e.g. rajesh_mgr or amit_mgr"
                  value={userName}
                  onChange={(e) => setUserName(e.target.value)}
                  className="h-10 text-xs bg-gray-900/90 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-amber-500"
                  required
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-semibold text-gray-200">
                    Password
                  </Label>
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer"
                  >
                    {showPassword ? (
                      <>
                        <EyeOff className="h-3 w-3" /> Hide
                      </>
                    ) : (
                      <>
                        <Eye className="h-3 w-3" /> Show
                      </>
                    )}
                  </button>
                </div>
                <div className="relative">
                  <Input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter manager password set by Admin"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="h-10 text-xs bg-gray-900/90 border-gray-700 text-white placeholder:text-gray-500 focus-visible:ring-amber-500 font-mono pr-10"
                    required
                  />
                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-500">
                    <Lock className="h-4 w-4" />
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-10 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold text-xs shadow-lg shadow-amber-500/20 cursor-pointer"
              >
                {isSubmitting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" /> Authenticating...
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5">
                    <KeyRound className="h-4 w-4" /> Open Branch Dashboard
                  </span>
                )}
              </Button>
            </form>

            {/* Quick Testing Credentials helper (Reflecting Admin-set managers) */}
            <div className="pt-3 border-t border-gray-800 space-y-2.5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-400 fill-amber-400" />
                  Quick Demo Credentials:
                </p>
                <span className="text-[10px] bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded-full font-mono border border-indigo-500/30">
                  Branch Level
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <div className="p-2.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/40 space-y-2 transition-all">
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-amber-300">Shop 1 Manager</p>
                      <span className="text-[9px] text-gray-500 font-mono">Glow & Style</span>
                    </div>
                    <p className="text-[11px] text-gray-200 font-mono">manager@saloniq.com</p>
                    <p className="text-[10px] text-gray-400 font-mono">Pass: manager123</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => handleFillDemo("manager@saloniq.com", "manager123", false)}
                      className="h-8 min-h-[36px] text-[11px] border-gray-700 hover:bg-gray-800 text-gray-200 cursor-pointer"
                    >
                      Fill
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => handleFillDemo("manager@saloniq.com", "manager123", true)}
                      className="h-8 min-h-[36px] text-[11px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                    >
                      <Zap className="h-2.5 w-2.5 mr-1 fill-current" />
                      1-Click
                    </Button>
                  </div>
                </div>

                <div className="p-2.5 rounded-xl bg-gray-900 border border-gray-800 hover:border-amber-500/40 space-y-2 transition-all">
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="text-xs font-bold text-amber-300">Shop 2 Manager</p>
                      <span className="text-[9px] text-gray-500 font-mono">Bandra West</span>
                    </div>
                    <p className="text-[11px] text-gray-200 font-mono">amit_mgr</p>
                    <p className="text-[10px] text-gray-400 font-mono">Pass: amit@123</p>
                  </div>
                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => handleFillDemo("amit_mgr", "amit@123", false)}
                      className="h-8 min-h-[36px] text-[11px] border-gray-700 hover:bg-gray-800 text-gray-200 cursor-pointer"
                    >
                      Fill
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      disabled={isSubmitting}
                      onClick={() => handleFillDemo("amit_mgr", "amit@123", true)}
                      className="h-8 min-h-[36px] text-[11px] bg-indigo-600 hover:bg-indigo-700 text-white font-bold cursor-pointer"
                    >
                      <Zap className="h-2.5 w-2.5 mr-1 fill-current" />
                      1-Click
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* PWA Installation Button for Manager App */}
            <div className="pt-2">
              <PwaInstallButton
                kind="manager"
                className="w-full h-10 bg-indigo-600 hover:bg-indigo-500 text-white shadow-md shadow-indigo-600/25"
              />
            </div>

            {/* Links */}
            <div className="pt-2 text-center text-xs text-gray-500 flex items-center justify-between">
              <button
                type="button"
                onClick={() => navigate("/")}
                className="hover:text-amber-400 transition-colors cursor-pointer"
              >
                Public Website
              </button>
              <button
                type="button"
                onClick={() => navigate("/admin")}
                className="hover:text-amber-400 transition-colors cursor-pointer"
              >
                Admin Portal â†’
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
