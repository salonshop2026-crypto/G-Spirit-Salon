import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { setTrustedUserShop } from '@/services/salonDataService';
import { shopService, type ShopRecord } from '@/services/shopService';
import type { Employee } from '@/contexts/StaffContext';
import { demoAdminPassword, demoModeEnabled, demoStaffPasswords, demoTokenSignature } from '@/config/runtime';

// Helper to construct mock JWT token if offline
const createMockToken = (role: 'ADMIN' | 'STAFF' | 'MANAGER', userName: string) => {
  const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = btoa(
    JSON.stringify({
      sub: userName,
      role: role,
      exp: Math.floor(Date.now() / 1000) + 7 * 24 * 60 * 60, // 7 days
    })
  );
  if (!demoModeEnabled || !demoTokenSignature) throw new Error('Demo token configuration is missing');
  return `${header}.${payload}.${demoTokenSignature}`;
};

// JWT token utility functions
const isTokenExpired = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.exp * 1000 < Date.now();
  } catch (error) {
    console.error('Error checking token expiry:', error);
    return false;
  }
};

const getTokenExpiration = (token: string): Date | null => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return new Date(payload.exp * 1000);
  } catch (error) {
    console.error('Error getting token expiration:', error);
    return null;
  }
};

const isSupabaseAccessToken = (token: string): boolean => {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.iss === `${import.meta.env.VITE_SUPABASE_URL}/auth/v1` && typeof payload.sub === 'string';
  } catch {
    return false;
  }
};

interface UserState {
  userName: string;
  email?: string;
  role: 'ADMIN' | 'MANAGER' | 'STAFF';
  adminId: number;
  shopId?: number;
  staffId?: string;
  staffName?: string;
  firstLogin: boolean;
  token: string;
}

export type UserStateType = UserState | null;

interface AuthContextType {
  user: UserStateType;
  token: string | null;
  tokenExpiry: Date | null;
  checkAndRefreshToken: () => Promise<boolean>;
  login: (userName: string, password: string) => Promise<{
    success: boolean;
    message: string;
    statusCode: number;
    data?: {
      userName: string;
      role: 'ADMIN' | 'MANAGER' | 'STAFF';
      adminId: number;
      firstLogin: boolean;
      token: string;
    };
    timestamp: string;
    error?: string;
  }>;
  changePassword: (data: {
    userId: number;
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => Promise<{
    success: boolean;
    message: string;
    statusCode: number;
    timestamp: string;
    error?: string;
  }>;
  logout: () => void;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [authState, setAuthState] = useState<{
    user: UserStateType;
    token: string | null;
    tokenExpiry: Date | null;
  }>({
    user: null,
    token: null,
    tokenExpiry: null,
  });
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const updateAuthState = useCallback((token: string | null, userData: UserStateType) => {
    if (token && userData) {
      const expiry = getTokenExpiration(token);
      setAuthState({
        user: userData,
        token,
        tokenExpiry: expiry,
      });
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(userData));
      if (expiry) {
        localStorage.setItem('tokenExpiry', expiry.toISOString());
      }
      setTrustedUserShop(userData);
    } else {
      setAuthState({
        user: null,
        token: null,
        tokenExpiry: null,
      });
      localStorage.removeItem('authToken');
      localStorage.removeItem('user');
      localStorage.removeItem('tokenExpiry');
      setTrustedUserShop(null);
    }
  }, []);

  useEffect(() => {
    const checkAuth = () => {
      const storedToken = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          if (!demoModeEnabled && !isSupabaseAccessToken(storedToken)) {
            updateAuthState(null, null);
            setIsLoading(false);
            return;
          }
          const parsedUser = JSON.parse(storedUser) as UserStateType;
          if (isTokenExpired(storedToken)) {
            updateAuthState(null, null);
          } else {
            const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
            const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/admiin' || pathname.startsWith('/admiin/') || pathname === '/index' || pathname.startsWith('/index/') || pathname === '/payments-tally' || pathname.startsWith('/payments-tally');

            // Auto-heal / restore Admin session if on /admin or if user is admin
            const isExplicitAdminUser = Boolean(
              parsedUser.userName && (
                parsedUser.userName.toLowerCase().includes('admin') ||
                parsedUser.userName.toLowerCase().includes('owner') ||
                parsedUser.userName === 'Admin User'
              )
            );

            if (demoModeEnabled && (isExplicitAdminUser || (parsedUser.role as string) === 'ADMIN' || (parsedUser.role as string) === 'SUPER_ADMIN')) {
              parsedUser.role = 'ADMIN';
              delete parsedUser.staffId;
              delete parsedUser.staffName;
              localStorage.setItem('user', JSON.stringify(parsedUser));
            } else if (demoModeEnabled && (parsedUser.role === 'STAFF' || (parsedUser.userName && (
              parsedUser.userName.toLowerCase().includes('priyanka') ||
              parsedUser.userName.toLowerCase().includes('rahul') ||
              parsedUser.userName.toLowerCase().includes('deepak') ||
              parsedUser.userName.toLowerCase().includes('staff') ||
              parsedUser.userName.toLowerCase().includes('stylist')
            )))) {
              if (parsedUser.role !== 'MANAGER') {
                parsedUser.role = 'STAFF';
                if (!parsedUser.staffId) {
                  if (parsedUser.userName?.toLowerCase().includes('deepak')) {
                    parsedUser.staffId = '4';
                    parsedUser.staffName = 'Deepak Verma';
                    parsedUser.shopId = 2;
                  } else if (parsedUser.userName?.toLowerCase().includes('rahul')) {
                    parsedUser.staffId = '2';
                    parsedUser.staffName = 'Rahul Sharma';
                    parsedUser.shopId = 1;
                  } else {
                    parsedUser.staffId = '1';
                    parsedUser.staffName = 'Priyanka Patil';
                    parsedUser.shopId = 1;
                  }
                }
                localStorage.setItem('user', JSON.stringify(parsedUser));
              }
            }

            updateAuthState(storedToken, parsedUser);
          }
        } catch (error) {
          console.error('Error parsing stored auth data:', error);
          updateAuthState(null, null);
        }
      }
      setIsLoading(false);
    };

    checkAuth();
  }, [updateAuthState]);

  useEffect(() => {
    const handleAdminRouteSync = () => {
      if (!demoModeEnabled) return;
      const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
      if (pathname === '/admin' || pathname.startsWith('/admin/') || pathname === '/admiin' || pathname.startsWith('/admiin/') || pathname === '/index') {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
          try {
            const parsed = JSON.parse(storedUser);
            if (parsed.userName === 'Admin User' || parsed.userName?.toLowerCase().includes('admin') || parsed.role === 'ADMIN' || parsed.role === 'SUPER_ADMIN') {
              parsed.role = 'ADMIN';
              delete parsed.staffId;
              delete parsed.staffName;
              updateAuthState(localStorage.getItem('authToken'), parsed);
            }
          } catch {
            // Ignore malformed legacy cache data and keep the resolved auth state.
          }
        }
      }
    };

    handleAdminRouteSync();
    window.addEventListener('popstate', handleAdminRouteSync);
    return () => window.removeEventListener('popstate', handleAdminRouteSync);
  }, [updateAuthState]);

  const login = async (userName: string, password: string) => {
    setIsLoading(true);
    try {
      const cleanUser = userName.trim();
      const isKnownDemoAccount = demoModeEnabled && [
        'admin@gmail.com',
        'admin',
        'superadmin',
        'owner',
        'priyanka_stylist',
        'rahul_stylist',
        'deepak_stylist'
      ].includes(cleanUser.toLowerCase());

      // 1. If Supabase is configured, try Supabase Auth first
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
            email: cleanUser.includes('@') ? cleanUser : `${cleanUser}@salon.com`,
            password,
          });

          if (authError) {
            // If it's a known demo account, allow falling through to dev demo logins
            if (isKnownDemoAccount) {
              console.warn('[SupabaseAuth] Demo account fallback:', authError.message);
            } else {
              // Real user: return the actual Supabase Auth error directly
              return {
                success: false,
                message: authError.message || 'Invalid credentials',
                statusCode: 401,
                timestamp: new Date().toISOString(),
                error: authError.message,
              };
            }
          } else if (authData?.user) {
            // Fetch user profile from public.profiles
            const { data: profile, error: profileError } = await supabase
              .from('profiles')
              .select('*')
              .eq('id', authData.user.id)
              .maybeSingle();

            if (profileError || !profile) {
              return {
                success: false,
                message: 'Profile not found for this authenticated user. Please verify database setup or contact administrator.',
                statusCode: 404,
                timestamp: new Date().toISOString(),
                error: 'Profile Not Found',
              };
            }

            if (profile.is_active === false) {
              return {
                success: false,
                message: 'Your account has been deactivated. Please contact your salon administrator.',
                statusCode: 403,
                timestamp: new Date().toISOString(),
                error: 'Account Inactive',
              };
            }

            // The profile is authoritative. Relationship checks validate its role;
            // they must never promote or override it in the browser.
            const profileRole = String(profile.role || '').toUpperCase();
            const role: 'ADMIN' | 'MANAGER' | 'STAFF' = profileRole === 'SUPER_ADMIN'
              ? 'ADMIN'
              : profileRole as 'ADMIN' | 'MANAGER' | 'STAFF';
            if (!['ADMIN', 'MANAGER', 'STAFF'].includes(role)) {
              await supabase.auth.signOut();
              return {
                success: false,
                message: 'This account role cannot access the CRM.',
                statusCode: 403,
                timestamp: new Date().toISOString(),
                error: 'Unsupported Role',
              };
            }

            let shopId: number | undefined = profile.shop_id ? Number(profile.shop_id) : undefined;
            let staffId: string | undefined = undefined;
            let staffName: string | undefined = undefined;

            if (role !== 'ADMIN' && !shopId) {
              await supabase.auth.signOut();
              return {
                success: false,
                message: 'Your profile is not assigned to a shop.',
                statusCode: 403,
                timestamp: new Date().toISOString(),
                error: 'Shop Assignment Missing',
              };
            }

            if (role === 'MANAGER') {
              const { data: managedShop, error: managerError } = await supabase
                .from('shops')
                .select('id')
                .eq('id', shopId as number)
                .eq('manager_id', authData.user.id)
                .maybeSingle();
              if (managerError || !managedShop) {
                await supabase.auth.signOut();
                return {
                  success: false,
                  message: 'Manager assignment does not match the authoritative profile.',
                  statusCode: 403,
                  timestamp: new Date().toISOString(),
                  error: 'Manager Assignment Invalid',
                };
              }
            }

            if (role === 'STAFF') {
              const { data: staffRecord, error: staffError } = await supabase
                .from('staff_members')
                .select('id, name, shop_id')
                .eq('profile_user_id', authData.user.id)
                .eq('shop_id', shopId as number)
                .maybeSingle();
              if (staffError || !staffRecord) {
                await supabase.auth.signOut();
                return {
                  success: false,
                  message: 'Staff assignment does not match the authoritative profile.',
                  statusCode: 403,
                  timestamp: new Date().toISOString(),
                  error: 'Staff Assignment Invalid',
                };
              }
              staffId = String(staffRecord.id);
              staffName = staffRecord.name;
            }

            const token = authData.session?.access_token;
            if (!token) {
              await supabase.auth.signOut();
              return {
                success: false,
                message: 'Supabase did not issue an authenticated session.',
                statusCode: 401,
                timestamp: new Date().toISOString(),
                error: 'Session Missing',
              };
            }
            const userData: UserState = {
              userName: profile?.user_name || cleanUser,
              role,
              adminId: 1,
              shopId,
              staffId,
              staffName,
              firstLogin: profile?.first_login ?? false,
              token,
            };

            updateAuthState(token, userData);

            return {
              success: true,
              message: 'Login successful via Supabase',
              statusCode: 200,
              data: userData,
              timestamp: new Date().toISOString(),
            };
          }
        } catch (sbErr: unknown) {
          console.warn('[SupabaseAuth] signIn error, falling back to local credentials:', sbErr);
          if (!isKnownDemoAccount) {
            const connectionError = sbErr instanceof Error ? sbErr.message : null;
            return {
              success: false,
              message: connectionError || 'Unable to connect to Supabase Auth. Please check your network and project configuration.',
              statusCode: 500,
              timestamp: new Date().toISOString(),
              error: connectionError || 'Connection Error',
            };
          }
        }
      }

      if (!demoModeEnabled) {
        return {
          success: false,
          message: 'Invalid credentials',
          statusCode: 401,
          timestamp: new Date().toISOString(),
          error: 'Authentication Error',
        };
      }

      // 2. Explicit development-only Admin credentials check.
      const isExplicitAdminLogin =
        cleanUser.toLowerCase() === 'admin@gmail.com' ||
        cleanUser.toLowerCase() === 'admin';

      if (isExplicitAdminLogin) {
        if (!demoAdminPassword || password !== demoAdminPassword) {
          return {
            success: false,
            message: 'Invalid admin credentials. Please verify your password.',
            statusCode: 401,
            timestamp: new Date().toISOString(),
            error: 'Authentication Error',
          };
        }

        const role = 'ADMIN' as const;
        const mockToken = createMockToken(role, 'admin@gmail.com');
        const userData: UserState = {
          userName: 'admin@gmail.com',
          role,
          adminId: 1,
          shopId: 1,
          firstLogin: false,
          token: mockToken,
        };

        updateAuthState(mockToken, userData);

        return {
          success: true,
          message: 'Welcome back, Admin (Demo Mode)!',
          statusCode: 200,
          data: userData,
          timestamp: new Date().toISOString(),
        };
      }

      // 3. SuperAdmin / Owner demo login (Preserved for dev testing, grants normal ADMIN access)
      if (cleanUser.toLowerCase() === 'superadmin' || cleanUser.toLowerCase() === 'owner') {
        if (!demoAdminPassword || password !== demoAdminPassword) {
          return {
            success: false,
            message: 'Invalid credentials. Please verify your password.',
            statusCode: 401,
            timestamp: new Date().toISOString(),
            error: 'Authentication Error',
          };
        }

        const role = 'ADMIN' as const;
        const mockToken = createMockToken(role, cleanUser);
        const userData: UserState = {
          userName: cleanUser,
          role,
          adminId: 1,
          shopId: 1,
          firstLogin: false,
          token: mockToken,
        };

        updateAuthState(mockToken, userData);

        return {
          success: true,
          message: 'Welcome back, Admin (Demo Testing)!',
          statusCode: 200,
          data: userData,
          timestamp: new Date().toISOString(),
        };
      }

      // 4. Branch Manager Login: Check manager assignment in shops records
      try {
        let storedShops = localStorage.getItem('saloniq_shops_records');
        if (!storedShops) {
          const seeded = await shopService.getShopsList();
          storedShops = JSON.stringify(seeded);
        }
        if (storedShops) {
          const shops: ShopRecord[] = JSON.parse(storedShops);
          const matchedShop = shops.find((s) =>
            s.manager && (
              s.manager.userName?.toLowerCase() === cleanUser.toLowerCase() ||
              s.manager.email?.toLowerCase() === cleanUser.toLowerCase()
            )
          );
          if (matchedShop) {
            // Verify real manager password set by Admin
            const expectedPassword = matchedShop.manager.password || `${matchedShop.manager.userName}@123`;
            if (password !== expectedPassword) {
              return {
                success: false,
                message: 'Invalid manager credentials. Please verify your password.',
                statusCode: 401,
                timestamp: new Date().toISOString(),
                error: 'Authentication Error',
              };
            }

            const role = 'MANAGER';
            const userShopId = Number(matchedShop.id);
            const mockToken = createMockToken(role, cleanUser);
            const userData: UserState = {
              userName: matchedShop.manager.userName || cleanUser,
              role,
              adminId: 1,
              shopId: userShopId,
              firstLogin: false,
              token: mockToken,
            };

            updateAuthState(mockToken, userData);

            return {
              success: true,
              message: `Welcome back, Manager ${matchedShop.manager.fullName || cleanUser}! Logging into ${matchedShop.name}`,
              statusCode: 200,
              data: userData,
              timestamp: new Date().toISOString(),
            };
          }
        }
      } catch (e) {
        console.warn('Error verifying manager credentials:', e);
      }

      // 5. Staff Member Login: Check staff member credentials in saloniq_staff
      try {
        const storedStaff = localStorage.getItem('saloniq_staff');
        if (storedStaff) {
          const staffMembers: Employee[] = JSON.parse(storedStaff);
          const matchedStaff = staffMembers.find((s) =>
            (s.userName && s.userName.toLowerCase() === cleanUser.toLowerCase()) ||
            (s.name && s.name.toLowerCase() === cleanUser.toLowerCase()) ||
            (s.name && s.name.toLowerCase().replace(/[^a-z0-9]/g, '_') === cleanUser.toLowerCase()) ||
            (s.email && s.email.toLowerCase() === cleanUser.toLowerCase())
          );
          if (matchedStaff) {
            const expectedPassword = matchedStaff.password || `${matchedStaff.userName}@123`;
            if (password !== expectedPassword) {
              return {
                success: false,
                message: 'Invalid staff credentials. Please verify your password.',
                statusCode: 401,
                timestamp: new Date().toISOString(),
                error: 'Authentication Error',
              };
            }

            const role = 'STAFF';
            const userShopId = Number(matchedStaff.shopId || 1);
            const mockToken = createMockToken(role, cleanUser);
            const userData: UserState = {
              userName: matchedStaff.userName || cleanUser,
              role,
              adminId: Number(matchedStaff.id) || 1,
              shopId: userShopId,
              staffId: String(matchedStaff.id),
              staffName: matchedStaff.name,
              firstLogin: false,
              token: mockToken,
            };

            updateAuthState(mockToken, userData);

            return {
              success: true,
              message: `Welcome back, ${matchedStaff.name || cleanUser}!`,
              statusCode: 200,
              data: userData,
              timestamp: new Date().toISOString(),
            };
          }
        }
      } catch (e) {
        console.warn('Error verifying staff credentials:', e);
      }

      // 6. Hardcoded demo staff shortcuts (priyanka_stylist, rahul_stylist, deepak_stylist)
      if (
        cleanUser.toLowerCase() === 'priyanka_stylist' ||
        cleanUser.toLowerCase() === 'rahul_stylist' ||
        cleanUser.toLowerCase() === 'deepak_stylist'
      ) {
        let expectedPass = '';
        let staffId = '1';
        let staffName = 'Priyanka Patil';
        let shopId = 1;
        if (cleanUser.toLowerCase() === 'deepak_stylist') {
          expectedPass = demoStaffPasswords.deepak;
          staffId = '4';
          staffName = 'Deepak Verma';
          shopId = 2;
        } else if (cleanUser.toLowerCase() === 'rahul_stylist') {
          expectedPass = demoStaffPasswords.rahul;
          staffId = '2';
          staffName = 'Rahul Sharma';
          shopId = 1;
        } else {
          expectedPass = demoStaffPasswords.priyanka;
          staffId = '1';
          staffName = 'Priyanka Patil';
          shopId = 1;
        }

        if (password !== expectedPass) {
          return {
            success: false,
            message: 'Invalid staff credentials. Please verify your password.',
            statusCode: 401,
            timestamp: new Date().toISOString(),
            error: 'Authentication Error',
          };
        }

        const role = 'STAFF';
        const mockToken = createMockToken(role, cleanUser);
        const userData: UserState = {
          userName: cleanUser,
          role,
          adminId: 1,
          shopId,
          staffId,
          staffName,
          firstLogin: false,
          token: mockToken,
        };

        updateAuthState(mockToken, userData);

        return {
          success: true,
          message: `Welcome back, ${staffName}!`,
          statusCode: 200,
          data: userData,
          timestamp: new Date().toISOString(),
        };
      }

      // 7. If none of the above matched: reject credentials cleanly
      return {
        success: false,
        message: 'Invalid credentials. User not found. Please verify your email/username and password.',
        statusCode: 401,
        timestamp: new Date().toISOString(),
        error: 'Authentication Error',
      };
    } catch (error: unknown) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Login failed',
        statusCode: 500,
        timestamp: new Date().toISOString(),
        error: 'Authentication Error',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const changePassword = async (data: {
    userId: number;
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
  }) => {
    try {
      setIsLoading(true);
      if (isSupabaseConfigured) {
        const { error } = await supabase.auth.updateUser({
          password: data.newPassword,
        });
        if (error) throw error;
      }
      return {
        success: true,
        message: 'Password changed successfully',
        statusCode: 200,
        timestamp: new Date().toISOString(),
      };
    } catch (error: unknown) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Failed to update password',
        statusCode: 500,
        timestamp: new Date().toISOString(),
        error: 'Password Change Error',
      };
    } finally {
      setIsLoading(false);
    }
  };

  const checkAndRefreshToken = useCallback(async (): Promise<boolean> => {
    const { token } = authState;
    if (!token || isTokenExpired(token)) {
      updateAuthState(null, null);
      return false;
    }
    return true;
  }, [authState, updateAuthState]);

  const logout = useCallback(() => {
    if (isSupabaseConfigured) {
      supabase.auth.signOut().catch(console.error);
    }
    updateAuthState(null, null);
  }, [updateAuthState]);

  return (
    <AuthContext.Provider
      value={{
        user: authState.user,
        token: authState.token,
        tokenExpiry: authState.tokenExpiry,
        login,
        changePassword,
        logout,
        isAuthenticated: !!authState.token && !isTokenExpired(authState.token),
        isLoading,
        checkAndRefreshToken,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
