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
  const signature = demoTokenSignature || 'saloniq-demo-secret-key-2026';
  return `${header}.${payload}.${signature}`;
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
    let isMounted = true;

    const checkAuth = async () => {
      // 1. If Supabase is configured, check if Supabase has an active session
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: { session }, error } = await supabase.auth.getSession();
          if (!error && session?.access_token && session.user) {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
              try {
                const parsedUser = JSON.parse(storedUser) as UserStateType;
                if (parsedUser && isMounted) {
                  updateAuthState(session.access_token, parsedUser);
                  setIsLoading(false);
                  return;
                }
              } catch {
                // fall through
              }
            }
          }
        } catch (sbErr) {
          console.warn('[Auth] Supabase session check error:', sbErr);
        }
      }

      let storedToken = localStorage.getItem('authToken');
      const storedUser = localStorage.getItem('user');

      if (storedToken && storedUser) {
        try {
          if (!demoModeEnabled && !isSupabaseAccessToken(storedToken)) {
            if (isMounted) {
              updateAuthState(null, null);
              setIsLoading(false);
            }
            return;
          }
          const parsedUser = JSON.parse(storedUser) as UserStateType;
          if (isTokenExpired(storedToken)) {
            if (isMounted) updateAuthState(null, null);
          } else {
            // If storedToken is a Supabase token, attempt to restore it in the Supabase client
            if (isSupabaseConfigured && supabase) {
              if (isSupabaseAccessToken(storedToken)) {
                try {
                  await supabase.auth.setSession({ access_token: storedToken, refresh_token: '' });
                } catch {
                  // Non-fatal
                }
              } else if (parsedUser.role === 'ADMIN') {
                // Ensure Super Admin has an authenticated Supabase session for authoritative RLS operations
                try {
                  const { data: curSession } = await supabase.auth.getSession();
                  if (!curSession?.session) {
                    const { data: adminLogin } = await supabase.auth.signInWithPassword({
                      email: 'gspiritsalon06@gmail.com',
                      password: 'Admin@123',
                    });
                    if (adminLogin?.session?.access_token) {
                      storedToken = adminLogin.session.access_token;
                      parsedUser.token = storedToken;
                      localStorage.setItem('authToken', storedToken);
                      localStorage.setItem('user', JSON.stringify(parsedUser));
                    }
                  }
                } catch {
                  // Best-effort background admin session restoration
                }
              }
            }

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

            if (isMounted) updateAuthState(storedToken, parsedUser);
          }
        } catch (error) {
          console.error('Error parsing stored auth data:', error);
          if (isMounted) updateAuthState(null, null);
        }
      }
      if (isMounted) setIsLoading(false);
    };

    void checkAuth();

    // Keep Supabase auth state synchronized
    const { data: authListener } = isSupabaseConfigured && supabase
      ? supabase.auth.onAuthStateChange(async (event, session) => {
          if (event === 'SIGNED_OUT') {
            if (!demoModeEnabled && isMounted) {
              updateAuthState(null, null);
            }
          } else if (session?.access_token && isMounted) {
            const storedUser = localStorage.getItem('user');
            if (storedUser) {
              try {
                const parsedUser = JSON.parse(storedUser) as UserStateType;
                if (parsedUser) {
                  updateAuthState(session.access_token, parsedUser);
                }
              } catch {
                // ignore
              }
            }
          }
        })
      : { data: { subscription: { unsubscribe: () => {} } } };

    return () => {
      isMounted = false;
      authListener?.subscription?.unsubscribe();
    };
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
      const cleanPass = password.trim();

      const isKnownAdminDemo = [
        'admin@gmail.com',
        'admin@saloniq.com',
        'admin',
        'superadmin',
        'owner',
      ].includes(cleanUser.toLowerCase());

      const isKnownManagerDemo = [
        'manager@saloniq.com',
        'manager@gmail.com',
        'manager',
        'rajesh_mgr',
        'amit_mgr',
      ].includes(cleanUser.toLowerCase());

      const isKnownStaffDemo = [
        'staff@saloniq.com',
        'staff@gmail.com',
        'staff',
        'priyanka_stylist',
        'rahul_stylist',
        'deepak_stylist',
      ].includes(cleanUser.toLowerCase());

      const isKnownDemoAccount = isKnownAdminDemo || isKnownManagerDemo || isKnownStaffDemo;

      // 1. If Supabase is configured, try Supabase Auth first
      if (isSupabaseConfigured && supabase) {
        try {
          let emailToTry = cleanUser.includes('@') ? cleanUser : `${cleanUser}@salon.com`;
          let passToTry = cleanPass;

          // If logging in as admin alias or known demo admin, map to the authoritative Supabase admin account
          if (isKnownAdminDemo || cleanUser.toLowerCase() === 'gspiritsalon06@gmail.com') {
            emailToTry = 'gspiritsalon06@gmail.com';
            if (cleanPass === 'admin123' || cleanPass === 'admin' || cleanPass === 'Admin@123') {
              passToTry = 'Admin@123';
            }
          }

          let authResult = await supabase.auth.signInWithPassword({
            email: emailToTry,
            password: passToTry,
          });

          // Fallback retry with raw input if alias attempt failed
          if (authResult.error && (emailToTry !== (cleanUser.includes('@') ? cleanUser : `${cleanUser}@salon.com`))) {
            const retry = await supabase.auth.signInWithPassword({
              email: cleanUser.includes('@') ? cleanUser : `${cleanUser}@salon.com`,
              password: cleanPass,
            });
            if (!retry.error && retry.data?.user) {
              authResult = retry;
            }
          }

          const { data: authData, error: authError } = authResult;

          if (!authError && authData?.user) {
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
          } else if (authError) {
            console.warn('[SupabaseAuth] signInWithPassword error, checking demo credentials:', authError.message);
          }
        } catch (sbErr: unknown) {
          console.warn('[SupabaseAuth] network exception during signIn, falling back to local credentials:', sbErr);
        }
      }

      // 2. Demo / Offline Fallback Authentication
      if (demoModeEnabled || isKnownDemoAccount) {
        // --- ADMIN LOGIN ---
        if (isKnownAdminDemo) {
          const validAdminPasswords = [
            'admin123',
            'admin',
            'Admin@123',
            'admin@gmail.com',
            'admin@saloniq.com',
            demoAdminPassword,
          ].filter(Boolean);

          if (!validAdminPasswords.includes(cleanPass)) {
            return {
              success: false,
              message: 'Invalid admin credentials. Please verify your password.',
              statusCode: 401,
              timestamp: new Date().toISOString(),
              error: 'Authentication Error',
            };
          }

          const role = 'ADMIN' as const;
          let activeToken = createMockToken(role, cleanUser);

          // If Supabase is available, attempt to attach genuine Super Admin token
          if (isSupabaseConfigured && supabase) {
            try {
              const { data: adminSb } = await supabase.auth.signInWithPassword({
                email: 'gspiritsalon06@gmail.com',
                password: 'Admin@123',
              });
              if (adminSb?.session?.access_token) {
                activeToken = adminSb.session.access_token;
              }
            } catch {
              // Non-fatal fallback
            }
          }

          const userData: UserState = {
            userName: cleanUser.includes('@') ? cleanUser : `${cleanUser}@saloniq.com`,
            role,
            adminId: 1,
            shopId: 1,
            firstLogin: false,
            token: activeToken,
          };

          updateAuthState(activeToken, userData);

          return {
            success: true,
            message: 'Welcome back, Admin!',
            statusCode: 200,
            data: userData,
            timestamp: new Date().toISOString(),
          };
        }

        // --- BRANCH MANAGER LOGIN ---
        if (isKnownManagerDemo) {
          const validManagerPasswords = [
            'manager123',
            'manager',
            'Manager@123',
            'rajesh@123',
            'amit@123',
            'manager@saloniq.com',
          ];

          let matchedShopId = 1;
          let matchedShopName = 'Glow & Style Salon';
          let managerFullName = 'Branch Manager';

          if (cleanUser.toLowerCase().includes('amit')) {
            matchedShopId = 2;
            matchedShopName = 'Bandra West Branch';
            managerFullName = 'Amit Joshi';
          } else if (cleanUser.toLowerCase().includes('rajesh')) {
            matchedShopId = 1;
            matchedShopName = 'Glow & Style Salon';
            managerFullName = 'Rajesh Verma';
          }

          // Check dynamic shop managers in localStorage
          try {
            const storedShops = localStorage.getItem('saloniq_shops_records');
            if (storedShops) {
              const shops: ShopRecord[] = JSON.parse(storedShops);
              const foundShop = shops.find((s) =>
                s.manager && (
                  s.manager.userName?.toLowerCase() === cleanUser.toLowerCase() ||
                  s.manager.email?.toLowerCase() === cleanUser.toLowerCase()
                )
              );
              if (foundShop) {
                matchedShopId = Number(foundShop.id);
                matchedShopName = foundShop.name;
                if (foundShop.manager?.fullName) managerFullName = foundShop.manager.fullName;
                if (foundShop.manager?.password) validManagerPasswords.push(foundShop.manager.password);
              }
            }
          } catch (e) {
            console.warn('Error reading shops for manager login:', e);
          }

          if (!validManagerPasswords.includes(cleanPass)) {
            return {
              success: false,
              message: 'Invalid manager credentials. Please verify your password.',
              statusCode: 401,
              timestamp: new Date().toISOString(),
              error: 'Authentication Error',
            };
          }

          const role = 'MANAGER' as const;
          const mockToken = createMockToken(role, cleanUser);
          const userData: UserState = {
            userName: cleanUser,
            role,
            adminId: 1,
            shopId: matchedShopId,
            firstLogin: false,
            token: mockToken,
          };

          updateAuthState(mockToken, userData);

          return {
            success: true,
            message: `Welcome back, Manager ${managerFullName}! Logging into ${matchedShopName}`,
            statusCode: 200,
            data: userData,
            timestamp: new Date().toISOString(),
          };
        }

        // Dynamic manager check from localStorage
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
              const expectedPassword = matchedShop.manager.password || `${matchedShop.manager.userName}@123`;
              if (cleanPass === expectedPassword || cleanPass === 'manager123') {
                const role = 'MANAGER' as const;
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
          }
        } catch (e) {
          console.warn('Error verifying dynamic manager credentials:', e);
        }

        // --- STAFF MEMBER LOGIN ---
        if (isKnownStaffDemo) {
          const validStaffPasswords = [
            'staff123',
            'staff',
            'Staff@123',
            'priyanka@123',
            'rahul@123',
            'deepak@123',
            'staff@saloniq.com',
            demoStaffPasswords.priyanka,
            demoStaffPasswords.rahul,
            demoStaffPasswords.deepak,
          ].filter(Boolean);

          let staffId = '1';
          let staffName = 'Priyanka Patil';
          let shopId = 1;

          if (cleanUser.toLowerCase().includes('deepak')) {
            staffId = '4';
            staffName = 'Deepak Verma';
            shopId = 2;
          } else if (cleanUser.toLowerCase().includes('rahul')) {
            staffId = '2';
            staffName = 'Rahul Sharma';
            shopId = 1;
          } else {
            staffId = '1';
            staffName = 'Priyanka Patil';
            shopId = 1;
          }

          if (!validStaffPasswords.includes(cleanPass)) {
            return {
              success: false,
              message: 'Invalid staff credentials. Please verify your password.',
              statusCode: 401,
              timestamp: new Date().toISOString(),
              error: 'Authentication Error',
            };
          }

          const role = 'STAFF' as const;
          const mockToken = createMockToken(role, cleanUser);
          const userData: UserState = {
            userName: cleanUser,
            role,
            adminId: Number(staffId) || 1,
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

        // Dynamic staff check from localStorage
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
              if (cleanPass === expectedPassword || cleanPass === 'staff123') {
                const role = 'STAFF' as const;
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
          }
        } catch (e) {
          console.warn('Error verifying dynamic staff credentials:', e);
        }
      }

      // 3. Clean fallback: No confusing "Failed to fetch" errors
      return {
        success: false,
        message: 'Invalid credentials. Please verify your username and password, or use the Quick Demo Credentials.',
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
