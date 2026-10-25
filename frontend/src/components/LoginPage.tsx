
import { useState } from 'react';
import { useNavigate, NavLink } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useForm } from "react-hook-form";
import { FormProvider as RHFProvider } from "react-hook-form";
import { useAuth } from '@/contexts/AuthContext-Loginpage';
import { useToast } from "@/hooks/use-toast";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { Label } from "@/components/ui/label";
import { Loader2, User, Zap, Store, Scissors, ShieldCheck } from "lucide-react";

interface LoginFormData {
  userName: string;
  password: string;
}

const LoginPage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const form = useForm<LoginFormData>({
    defaultValues: {
      userName: '',
      password: '',
    },
  });

  const handleQuickDemo = (role: 'ADMIN' | 'MANAGER' | 'STAFF', instantLogin = false) => {
    let u = 'admin@gmail.com';
    let p = 'admin123';
    if (role === 'MANAGER') {
      u = 'manager@saloniq.com';
      p = 'manager123';
    } else if (role === 'STAFF') {
      u = 'staff@saloniq.com';
      p = 'staff123';
    }
    form.setValue('userName', u);
    form.setValue('password', p);
    if (instantLogin) {
      void onSubmit({ userName: u, password: p });
    } else {
      toast({
        title: "Demo Credentials Loaded",
        description: `Loaded ${role} credentials (${u}). Click Login to proceed.`,
      });
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      const response = await login(data.userName, data.password);

      if (response && response.success && response.data) {
        // Show success toast
        toast({
          title: "Login Successful",
          description: response.message,
        });

        // Redirect based on role and firstLogin flag
        if (response.data.firstLogin) {
          toast({
            title: "Welcome!",
            description: "Please update your password to continue.",
            variant: "default",
          });
          navigate('/change-password');
        } else {
          // Route based on user role
          if (response.data.role === 'ADMIN' || (response.data.role as string) === 'SUPER_ADMIN') {
            navigate('/admin');
          } else if (response.data.role === 'MANAGER') {
            navigate('/manager');
          } else if (response.data.role === 'STAFF') {
            navigate('/staff');
          } else {
            // Fallback for any other roles
            navigate('/admin');
          }
        }
      } else {
        // Show error toast with backend error message
        toast({
          title: response?.message || "Login Failed",
          description: response?.error || "Something went wrong. Please try again.",
          variant: "destructive",
        });
      }
    } catch (error) {
      // Show error toast for unexpected errors
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <CardTitle className="text-2xl font-bold text-center">
            Salon Management
          </CardTitle>
          <CardDescription className="text-center">
            Enter your credentials to access your dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <RHFProvider {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <FormField
                control={form.control}
                name="userName"
                rules={{
                  required: "Username is required",
                  minLength: {
                    value: 3,
                    message: "Username must be at least 3 characters"
                  }
                }}
                render={({ field }) => (
                  <FormItem>
                    <Label>Username</Label>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="text"
                          placeholder="Enter your username"
                          {...field}
                          disabled={isLoading}
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                          {isLoading && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                rules={{
                  required: "Password is required",
                  minLength: {
                    value: 6,
                    message: "Password must be at least 6 characters"
                  }
                }}
                render={({ field }) => (
                  <FormItem>
                    <Label>Password</Label>
                    <FormControl>
                      <div className="relative">
                        <Input
                          type="password"
                          placeholder="Enter your password"
                          {...field}
                          disabled={isLoading}
                        />
                        <div className="absolute inset-y-0 right-0 flex items-center pr-3">
                          {isLoading && (
                            <Loader2 className="h-4 w-4 animate-spin" />
                          )}
                        </div>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button
                type="submit"
                className="w-full"
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Logging in...
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    Login
                  </div>
                )}
              </Button>
            </form>

            {/* Quick Demo Credentials for Fast Testing */}
            <div className="pt-4 mt-2 border-t space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-muted-foreground flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5 text-amber-500 fill-amber-500" />
                  Quick Demo Credentials:
                </span>
                <span className="text-[10px] text-muted-foreground font-mono bg-muted px-2 py-0.5 rounded">
                  1-Click Test
                </span>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLoading}
                  onClick={() => handleQuickDemo('ADMIN', true)}
                  className="flex flex-col items-center justify-center h-14 p-1 text-xs hover:border-amber-500/50 hover:bg-amber-500/10 cursor-pointer"
                >
                  <ShieldCheck className="h-4 w-4 text-amber-500 mb-0.5" />
                  <span className="font-bold text-[11px]">Admin</span>
                  <span className="text-[9px] text-muted-foreground">Master</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLoading}
                  onClick={() => handleQuickDemo('MANAGER', true)}
                  className="flex flex-col items-center justify-center h-14 p-1 text-xs hover:border-indigo-500/50 hover:bg-indigo-500/10 cursor-pointer"
                >
                  <Store className="h-4 w-4 text-indigo-500 mb-0.5" />
                  <span className="font-bold text-[11px]">Manager</span>
                  <span className="text-[9px] text-muted-foreground">Branch</span>
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={isLoading}
                  onClick={() => handleQuickDemo('STAFF', true)}
                  className="flex flex-col items-center justify-center h-14 p-1 text-xs hover:border-emerald-500/50 hover:bg-emerald-500/10 cursor-pointer"
                >
                  <Scissors className="h-4 w-4 text-emerald-500 mb-0.5" />
                  <span className="font-bold text-[11px]">Staff</span>
                  <span className="text-[9px] text-muted-foreground">Stylist</span>
                </Button>
              </div>
            </div>

            <div className="mt-4 text-center">
              <NavLink to="/forgot-password" className={({ isActive }) =>
                `text-sm text-muted-foreground hover:text-primary ${isActive ? 'text-primary' : ''}`
              }>
                Forgot Password?
              </NavLink>
            </div>
          </RHFProvider>
        </CardContent>
      </Card>
    </div>
  );
};

export default LoginPage;
