import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { getPasswordResetRedirectUrl } from '@/config/passwordRecovery';

export interface Shop {
  [key: string]: string; // Map of shopId to shopName
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  statusCode: number;
  data: T | null;
  timestamp: string;
  error: string | null;
}

export interface DocumentMetadata {
  name: string;
  url?: string;
  fileSize?: number;
  fileType?: string;
  uploadedAt: string;
  maskedNumber?: string;
  verified?: boolean;
  isPrivate: boolean;
}

export interface ShopManager {
  id: string;
  fullName: string;
  phone: string;
  email: string;
  userName: string;
  password?: string;
  role: 'MANAGER' | 'ADMIN';
  photoUrl?: string;
  aadhaarDoc?: DocumentMetadata;
  panDoc?: DocumentMetadata;
  status: 'active' | 'inactive';
  assignedShopId: string;
  assignedAt: string;
}

export interface ManagerHistoryItem {
  id: string;
  managerId: string;
  fullName: string;
  role: string;
  startedAt: string;
  endedAt: string;
  replacedBy?: string;
}

export interface ShopStaff {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  userName: string;
  password?: string;
  photo?: string;
  available: boolean;
  specialties: string[];
  rating: number;
  joiningDate?: string;
  workingHours?: {
    start: string;
    end: string;
  };
  aadhaarDoc?: DocumentMetadata;
  panDoc?: DocumentMetadata;
  shopId: string;
  status: 'active' | 'inactive';
}

export interface ShopRecord {
  id: string;
  name: string;
  address: string;
  phone: string;
  email: string;
  ownerName: string;
  openingHours: string;
  status: 'active' | 'inactive';
  isAvailable: boolean;
  managerId?: string;
  manager?: ShopManager;
  managerHistory?: ManagerHistoryItem[];
  staffCount: number;
  createdAt: string;
  updatedAt: string;
}

interface ShopStatusResponse {
  isAvailable: boolean;
  shopId: number;
}

export interface RegisterShopRequest {
  shopName?: string;
  address?: string;
  phoneNumber?: string;
  email?: string;
  ownerName?: string;
}

export function generateSecureTemporaryPassword(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%^&*';
  const array = new Uint32Array(12);
  crypto.getRandomValues(array);
  return Array.from(array).map(n => chars[n % chars.length]).join('');
}

export function maskAadhaar(aadhaar?: string): string {
  if (!aadhaar) return '';
  const digits = aadhaar.replace(/\D/g, '');
  if (digits.length <= 4) return digits;
  return `XXXX-XXXX-${digits.slice(-4)}`;
}

export function maskPan(pan?: string): string {
  if (!pan) return '';
  const clean = pan.trim().toUpperCase();
  if (clean.length <= 4) return clean;
  return `${clean.slice(0, 2)}XXX${clean.slice(-2)}`;
}

const PREDEFINED_7_SHOPS: Omit<ShopRecord, 'manager' | 'staffCount'>[] = [
  {
    id: '1',
    name: 'Shop 1 - Glow & Style Salon',
    address: 'Koregaon Park, Pune, Maharashtra 411001',
    phone: '+91 98765 43210',
    email: 'shop1@saloniq.demo',
    ownerName: 'Saloniq Owner',
    openingHours: '09:00 AM - 09:00 PM',
    status: 'active',
    isAvailable: true,
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '2',
    name: 'Shop 2 - Bandra West',
    address: 'Linking Road, Bandra West, Mumbai 400050',
    phone: '+91 98765 43211',
    email: 'shop2@saloniq.demo',
    ownerName: 'Saloniq Owner',
    openingHours: '09:00 AM - 09:00 PM',
    status: 'active',
    isAvailable: true,
    createdAt: '2026-01-02T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '3',
    name: 'Shop 3 - Indiranagar',
    address: '100ft Road, Indiranagar, Bengaluru 560038',
    phone: '+91 98765 43212',
    email: 'shop3@saloniq.demo',
    ownerName: 'Saloniq Owner',
    openingHours: '09:00 AM - 09:00 PM',
    status: 'active',
    isAvailable: true,
    createdAt: '2026-01-03T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '4',
    name: 'Shop 4 - Jubilee Hills',
    address: 'Road No. 36, Jubilee Hills, Hyderabad 500033',
    phone: '+91 98765 43213',
    email: 'shop4@saloniq.demo',
    ownerName: 'Saloniq Owner',
    openingHours: '09:00 AM - 09:00 PM',
    status: 'active',
    isAvailable: true,
    createdAt: '2026-01-04T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '5',
    name: 'Shop 5 - Connaught Place',
    address: 'Inner Circle, Connaught Place, New Delhi 110001',
    phone: '+91 98765 43214',
    email: 'shop5@saloniq.demo',
    ownerName: 'Saloniq Owner',
    openingHours: '09:00 AM - 09:00 PM',
    status: 'active',
    isAvailable: true,
    createdAt: '2026-01-05T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '6',
    name: 'Shop 6 - Salt Lake',
    address: 'Sector 1, Salt Lake, Kolkata 700064',
    phone: '+91 98765 43215',
    email: 'shop6@saloniq.demo',
    ownerName: 'Saloniq Owner',
    openingHours: '09:00 AM - 09:00 PM',
    status: 'active',
    isAvailable: true,
    createdAt: '2026-01-06T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
  {
    id: '7',
    name: 'Shop 7 - Anna Nagar',
    address: '2nd Avenue, Anna Nagar, Chennai 600040',
    phone: '+91 98765 43216',
    email: 'shop7@saloniq.demo',
    ownerName: 'Saloniq Owner',
    openingHours: '09:00 AM - 09:00 PM',
    status: 'active',
    isAvailable: true,
    createdAt: '2026-01-07T00:00:00.000Z',
    updatedAt: new Date().toISOString(),
  },
];

const LOCAL_STORAGE_KEY = 'saloniq_shops_records';
const LOCAL_STAFF_KEY = 'saloniq_staff';

type LocalStaffRecord = ShopStaff & {
  staffType?: string;
  profileUserId?: string;
};

function getLocalStaff(): LocalStaffRecord[] {
  try {
    const raw = localStorage.getItem(LOCAL_STAFF_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export const shopService = {
  /**
   * Idempotently seeds exactly 7 predefined shops into storage and Supabase.
   * Preserves existing custom changes and never duplicates on subsequent runs.
   */
  seedPredefinedShops: async (): Promise<ShopRecord[]> => {
    try {
      let currentRecords: ShopRecord[] = [];
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        try {
          currentRecords = JSON.parse(stored);
        } catch (e) {
          currentRecords = [];
        }
      }

      // Check if we need to sync with Supabase
      if (isSupabaseConfigured && supabase) {
        try {
          const { data: dbShops, error } = await supabase.from('shops').select('*').order('id');
          if (!error && dbShops && dbShops.length > 0) {
            // Build map of existing db shops
            const dbMap = new Map<string, { id: string | number }>(
              dbShops.map((s: { id: string | number }) => [String(s.id), s]),
            );

            // If fewer than 7 shops exist in DB, insert the missing predefined shops
            for (const predefined of PREDEFINED_7_SHOPS) {
              if (!dbMap.has(predefined.id)) {
                await supabase.from('shops').insert({
                  id: Number(predefined.id),
                  shop_name: predefined.name,
                  address: predefined.address,
                  phone_number: predefined.phone,
                  email: predefined.email,
                  owner_name: predefined.ownerName,
                  is_available: predefined.isAvailable,
                });
              }
            }
          }
        } catch (dbErr) {
          console.warn('Supabase shop sync fallback:', dbErr);
        }
      }

      // Ensure all 7 shops exist in local storage records
      const existingIdMap = new Map<string, ShopRecord>();
      currentRecords.forEach(s => existingIdMap.set(String(s.id), s));

      const staffList = getLocalStaff();

      const mergedShops: ShopRecord[] = PREDEFINED_7_SHOPS.map(predefined => {
        const existing = existingIdMap.get(predefined.id);
        const assignedStaffCount = staffList.filter(st => String(st.shopId || '1') === predefined.id).length;

        if (existing) {
          return {
            ...predefined,
            ...existing,
            staffCount: assignedStaffCount || existing.staffCount || 0,
            status: existing.status || (existing.isAvailable ? 'active' : 'inactive'),
            isAvailable: existing.status === 'active' || existing.isAvailable !== false,
          };
        }

        let managerForShop: ShopManager | undefined = undefined;
        let managerIdForShop: string | undefined = undefined;

        if (predefined.id === '1') {
          managerForShop = {
            id: 'mgr-1',
            fullName: 'Rajesh Khanna',
            phone: '+91 98765 00001',
            email: 'rajesh.manager@saloniq.com',
            userName: 'rajesh_mgr',
            password: 'rajesh@123',
            role: 'MANAGER',
            status: 'active',
            assignedShopId: '1',
            assignedAt: '2026-01-10T09:00:00.000Z',
          };
          managerIdForShop = 'mgr-1';
        } else if (predefined.id === '2') {
          managerForShop = {
            id: 'mgr-2',
            fullName: 'Amit Patel',
            phone: '+91 98765 00002',
            email: 'amit.manager@saloniq.com',
            userName: 'amit_mgr',
            password: 'amit@123',
            role: 'MANAGER',
            status: 'active',
            assignedShopId: '2',
            assignedAt: '2026-01-15T09:00:00.000Z',
          };
          managerIdForShop = 'mgr-2';
        }

        return {
          ...predefined,
          staffCount: assignedStaffCount || (predefined.id === '1' ? 3 : predefined.id === '2' ? 2 : 0),
          manager: managerForShop,
          managerId: managerIdForShop,
          status: 'active',
          isAvailable: true,
        };
      });

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(mergedShops));
      return mergedShops;
    } catch (error) {
      console.error('Error seeding predefined shops:', error);
      return PREDEFINED_7_SHOPS.map(p => ({
        ...p,
        staffCount: p.id === '1' ? 3 : 0,
        status: 'active',
        isAvailable: true,
      }));
    }
  },

  /**
   * Returns list of all 7 predefined shops with live manager and staff count.
   */
  getShopsList: async (): Promise<ShopRecord[]> => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!stored) {
        return await shopService.seedPredefinedShops();
      }

      const shops: ShopRecord[] = JSON.parse(stored);
      if (!Array.isArray(shops) || shops.length < 7) {
        return await shopService.seedPredefinedShops();
      }

      // Update staff counts dynamically
      const staffList = getLocalStaff();
      return shops.map(shop => {
        const count = staffList.filter(s => String(s.shopId || '1') === String(shop.id)).length;
        const managerWithPassword = shop.manager
          ? {
              ...shop.manager,
              password: shop.manager.password || `${shop.manager.userName || 'manager'}@123`,
            }
          : undefined;

        return {
          ...shop,
          manager: managerWithPassword,
          staffCount: count,
        };
      });
    } catch (error) {
      console.error('Error getting shops list:', error);
      return await shopService.seedPredefinedShops();
    }
  },

  /**
   * Retrieves single shop by ID.
   */
  getShopById: async (shopId: string): Promise<ShopRecord | null> => {
    const list = await shopService.getShopsList();
    return list.find(s => String(s.id) === String(shopId)) || null;
  },

  /**
   * Updates shop details (name, address, phone, email, opening hours, status).
   */
  updateShop: async (shopId: string, updates: Partial<ShopRecord>): Promise<ShopRecord> => {
    const list = await shopService.getShopsList();
    const index = list.findIndex(s => String(s.id) === String(shopId));
    if (index === -1) {
      throw new Error(`Shop with ID ${shopId} not found`);
    }

    const updatedShop: ShopRecord = {
      ...list[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    if (updates.status !== undefined) {
      updatedShop.isAvailable = updates.status === 'active';
    } else if (updates.isAvailable !== undefined) {
      updatedShop.status = updates.isAvailable ? 'active' : 'inactive';
    }

    list[index] = updatedShop;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('shops')
          .update({
            shop_name: updatedShop.name,
            address: updatedShop.address,
            phone_number: updatedShop.phone,
            email: updatedShop.email,
            is_available: updatedShop.isAvailable,
            updated_at: updatedShop.updatedAt,
          })
          .eq('id', Number(shopId));
      } catch (err) {
        console.warn('Supabase shop update sync error:', err);
      }
    }

    return updatedShop;
  },

  /**
   * Assigns or replaces the manager of a shop.
   * Strictly enforces ONE ACTIVE MANAGER per shop, and prevents cross-shop manager conflicts.
   * Preserves historical attribution without affecting any appointment records.
   */
  assignShopManager: async (
    shopId: string,
    managerData: {
      fullName: string;
      phone: string;
      email: string;
      userName: string;
      photoUrl?: string;
      aadhaarDoc?: DocumentMetadata;
      panDoc?: DocumentMetadata;
      password?: string;
    }
  ): Promise<{ success: boolean; message: string; manager: ShopManager; temporaryPassword?: string }> => {
    const list = await shopService.getShopsList();
    const targetShop = list.find(s => String(s.id) === String(shopId));
    if (!targetShop) {
      throw new Error(`Shop with ID ${shopId} not found`);
    }

    // Check if user is already an active manager of another shop
    const conflictShop = list.find(
      s => String(s.id) !== String(shopId) &&
           s.manager &&
           s.manager.status === 'active' &&
           (s.manager.userName.toLowerCase() === managerData.userName.toLowerCase() ||
            s.manager.email.toLowerCase() === managerData.email.toLowerCase())
    );

    if (conflictShop) {
      throw new Error(`User "${managerData.fullName}" is already the active manager of ${conflictShop.name}. A manager can only manage one shop at a time.`);
    }

    // Preserve previous manager in history if exists
    if (targetShop.manager) {
      targetShop.managerHistory = targetShop.managerHistory || [];
      targetShop.managerHistory.push({
        id: targetShop.manager.id,
        managerId: targetShop.manager.id,
        fullName: targetShop.manager.fullName,
        role: 'Shop Manager',
        startedAt: targetShop.manager.assignedAt,
        endedAt: new Date().toISOString(),
        replacedBy: managerData.fullName,
      });
    }

    const tempPassword = managerData.password || generateSecureTemporaryPassword();
    const managerId = `mgr-${Date.now()}`;

    const newManager: ShopManager = {
      id: managerId,
      fullName: managerData.fullName,
      phone: managerData.phone,
      email: managerData.email,
      userName: managerData.userName,
      password: tempPassword,
      role: 'MANAGER',
      photoUrl: managerData.photoUrl,
      aadhaarDoc: managerData.aadhaarDoc,
      panDoc: managerData.panDoc,
      status: 'active',
      assignedShopId: shopId,
      assignedAt: new Date().toISOString(),
    };

    targetShop.managerId = managerId;
    targetShop.manager = newManager;
    targetShop.updatedAt = new Date().toISOString();

    const shopIndex = list.findIndex(s => String(s.id) === String(shopId));
    list[shopIndex] = targetShop;
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));

    // Register user in Supabase Auth if configured (using server-side secure auth flow)
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: authData, error: authErr } = await supabase.auth.signUp({
          email: managerData.email,
          password: tempPassword,
        });

        if (!authErr && authData.user) {
          await supabase.from('profiles').upsert({
            id: authData.user.id,
            user_name: managerData.userName,
            full_name: managerData.fullName,
            email: managerData.email,
            phone_number: managerData.phone,
            role: 'ADMIN',
            shop_id: Number(shopId),
            photo_url: managerData.photoUrl || null,
            aadhaar_doc_url: managerData.aadhaarDoc?.url || null,
            aadhaar_number: managerData.aadhaarDoc?.maskedNumber || null,
            pan_doc_url: managerData.panDoc?.url || null,
            pan_number: managerData.panDoc?.maskedNumber || null,
            is_active: true,
          });

          await supabase.from('shops').update({
            manager_id: authData.user.id,
            manager_name: managerData.fullName,
            manager_phone: managerData.phone,
            manager_email: managerData.email,
          }).eq('id', Number(shopId));
        }
      } catch (authErr) {
        console.warn('Supabase manager account sync warning:', authErr);
      }
    }

    return {
      success: true,
      message: `Manager ${newManager.fullName} successfully assigned to ${targetShop.name}`,
      manager: newManager,
      temporaryPassword: tempPassword,
    };
  },

  /**
   * Replaces manager of a shop, safely archiving previous manager.
   */
  replaceShopManager: async (
    shopId: string,
    managerData: {
      fullName: string;
      phone: string;
      email: string;
      userName: string;
      photoUrl?: string;
      aadhaarDoc?: DocumentMetadata;
      panDoc?: DocumentMetadata;
      password?: string;
    }
  ) => {
    return await shopService.assignShopManager(shopId, managerData);
  },

  /**
   * Resets manager credentials securely and returns a temporary password.
   */
  resetManagerCredentials: async (
    shopId: string,
    managerId: string,
    newPassword?: string
  ): Promise<{ success: boolean; message: string; temporaryPassword: string }> => {
    const list = await shopService.getShopsList();
    const shop = list.find(s => String(s.id) === String(shopId));
    if (!shop || !shop.manager || shop.manager.id !== managerId) {
      throw new Error('Manager not found for this shop');
    }

    const tempPassword = newPassword || generateSecureTemporaryPassword();

    // Persist new password to local manager record
    if (shop.manager) {
      shop.manager.password = tempPassword;
      const shopIndex = list.findIndex(s => String(s.id) === String(shopId));
      if (shopIndex !== -1) {
        list[shopIndex] = shop;
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));
      }
    }

    // If Supabase is configured, trigger secure password update
    if (isSupabaseConfigured && supabase) {
      try {
        await supabase.auth.resetPasswordForEmail(shop.manager.email, {
          redirectTo: getPasswordResetRedirectUrl(),
        });
      } catch (e) {
        console.warn('Supabase password reset warning:', e);
      }
    }

    return {
      success: true,
      message: `Credentials for manager ${shop.manager.fullName} have been reset successfully`,
      temporaryPassword: tempPassword,
    };
  },

  /**
   * Activates or deactivates a shop manager account.
   */
  toggleManagerStatus: async (
    shopId: string,
    managerId: string,
    active: boolean
  ): Promise<ShopManager> => {
    const list = await shopService.getShopsList();
    const shopIndex = list.findIndex(s => String(s.id) === String(shopId));
    if (shopIndex === -1 || !list[shopIndex].manager) {
      throw new Error('Manager not found for this shop');
    }

    list[shopIndex].manager!.status = active ? 'active' : 'inactive';
    list[shopIndex].updatedAt = new Date().toISOString();
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(list));

    if (isSupabaseConfigured && supabase && list[shopIndex].managerId) {
      try {
        await supabase
          .from('profiles')
          .update({ is_active: active })
          .eq('shop_id', Number(shopId))
          .eq('role', 'ADMIN');
      } catch (e) {
        console.warn('Supabase manager status toggle sync warning:', e);
      }
    }

    return list[shopIndex].manager!;
  },

  /**
   * Gets all staff members assigned to a specific shop.
   */
  getShopStaff: async (shopId: string): Promise<ShopStaff[]> => {
    const staffList = getLocalStaff();
    return staffList
      .filter(s => String(s.shopId || '1') === String(shopId))
      .map(s => ({
        id: s.id,
        name: s.name,
        role: s.role || 'Stylist',
        phone: s.phone || '+91 98765 00000',
        email: s.email || `${s.name.toLowerCase().replace(/\s+/g, '.')}@saloniq.com`,
        userName: s.userName || s.name.toLowerCase().replace(/\s+/g, '_'),
        password: s.password || `${(s.userName || s.name.toLowerCase().replace(/\s+/g, '_'))}@123`,
        photo: s.photo,
        available: s.available !== false,
        specialties: s.specialties || ['Styling'],
        rating: s.rating || 4.8,
        joiningDate: s.joiningDate || '2026-01-15',
        workingHours: s.workingHours || { start: '09:00', end: '18:00' },
        aadhaarDoc: s.aadhaarDoc,
        panDoc: s.panDoc,
        shopId: String(s.shopId || shopId),
        status: s.status || (s.available !== false ? 'active' : 'inactive'),
      }));
  },

  /**
   * Adds a staff member to a shop and generates credentials.
   */
  addShopStaff: async (
    shopId: string,
    staffData: {
      name: string;
      role: string;
      phone: string;
      email: string;
      userName: string;
      photo?: string;
      specialties?: string[];
      workingHours?: { start: string; end: string };
      aadhaarDoc?: DocumentMetadata;
      panDoc?: DocumentMetadata;
      password?: string;
    }
  ): Promise<{ success: boolean; staff: ShopStaff; temporaryPassword?: string }> => {
    const tempPassword = staffData.password || generateSecureTemporaryPassword();
    const staffId = `staff-${Date.now()}`;

    const newStaff: ShopStaff = {
      id: staffId,
      name: staffData.name,
      role: staffData.role,
      phone: staffData.phone,
      email: staffData.email,
      userName: staffData.userName,
      password: tempPassword,
      photo: staffData.photo,
      available: true,
      specialties: staffData.specialties || ['Styling'],
      rating: 4.8,
      joiningDate: new Date().toISOString().split('T')[0],
      workingHours: staffData.workingHours || { start: '09:00', end: '18:00' },
      aadhaarDoc: staffData.aadhaarDoc,
      panDoc: staffData.panDoc,
      shopId: String(shopId),
      status: 'active',
    };

    // Update local staff list
    const currentStaff = getLocalStaff();
    currentStaff.push(newStaff);
    localStorage.setItem(LOCAL_STAFF_KEY, JSON.stringify(currentStaff));

    // Update shop staff count in shops records
    await shopService.syncShopStaffCounts();

    // Supabase insert if configured
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: authUser } = await supabase.auth.signUp({
          email: staffData.email,
          password: tempPassword,
        });

        const profileId = authUser?.user?.id;

        await supabase.from('staff_members').insert({
          shop_id: Number(shopId),
          name: staffData.name,
          role: staffData.role,
          photo: staffData.photo || null,
          available: true,
          specialties: staffData.specialties || [],
          rating: 4.8,
          working_start: staffData.workingHours?.start || '09:00',
          working_end: staffData.workingHours?.end || '18:00',
          email: staffData.email,
          phone_number: staffData.phone,
          user_name: staffData.userName,
          aadhaar_doc_url: staffData.aadhaarDoc?.url || null,
          aadhaar_number: staffData.aadhaarDoc?.maskedNumber || null,
          pan_doc_url: staffData.panDoc?.url || null,
          pan_number: staffData.panDoc?.maskedNumber || null,
          profile_user_id: profileId || null,
        });
      } catch (err) {
        console.warn('Supabase staff insert warning:', err);
      }
    }

    return {
      success: true,
      staff: newStaff,
      temporaryPassword: tempPassword,
    };
  },

  /**
   * Updates staff details.
   */
  updateShopStaff: async (
    shopId: string,
    staffId: string,
    updates: Partial<ShopStaff>
  ): Promise<ShopStaff> => {
    const currentStaff = getLocalStaff();
    const index = currentStaff.findIndex(s => s.id === staffId);
    if (index === -1) {
      throw new Error(`Staff member with ID ${staffId} not found`);
    }

    const updated = {
      ...currentStaff[index],
      ...updates,
      shopId: updates.shopId || currentStaff[index].shopId || shopId,
    };

    if (updates.password) {
      updated.password = updates.password;
    }
    if (updates.userName) {
      updated.userName = updates.userName;
    }

    currentStaff[index] = updated;
    localStorage.setItem(LOCAL_STAFF_KEY, JSON.stringify(currentStaff));
    await shopService.syncShopStaffCounts();

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('staff_members')
          .update({
            name: updated.name,
            role: updated.role,
            user_name: updated.userName,
            photo: updated.photo || null,
            available: updated.available !== false,
            specialties: updated.specialties || [],
            working_start: updated.workingHours?.start || '09:00',
            working_end: updated.workingHours?.end || '18:00',
            email: updated.email,
            phone_number: updated.phone,
          })
          .eq('id', staffId);
      } catch (err) {
        console.warn('Supabase staff update warning:', err);
      }
    }

    return updated;
  },

  /**
   * Reassigns a staff member to another shop.
   * Crucial rule: Preserves historical appointment and payment records!
   */
  reassignStaffShop: async (
    staffId: string,
    fromShopId: string,
    toShopId: string
  ): Promise<ShopStaff> => {
    if (fromShopId === toShopId) {
      throw new Error('Target shop must be different from the current shop');
    }

    const targetShop = await shopService.getShopById(toShopId);
    if (!targetShop) {
      throw new Error(`Target shop ${toShopId} does not exist`);
    }

    const updated = await shopService.updateShopStaff(fromShopId, staffId, {
      shopId: toShopId,
    });

    if (isSupabaseConfigured && supabase) {
      try {
        await supabase
          .from('staff_members')
          .update({ shop_id: Number(toShopId) })
          .eq('id', staffId);
      } catch (err) {
        console.warn('Supabase staff reassign sync warning:', err);
      }
    }

    await shopService.syncShopStaffCounts();
    return updated;
  },

  /**
   * Resets staff credentials securely and returns temporary password.
   */
  resetStaffCredentials: async (
    staffId: string,
    newPassword?: string
  ): Promise<{ success: boolean; message: string; temporaryPassword: string }> => {
    const currentStaff = getLocalStaff();
    const staff = currentStaff.find(s => s.id === staffId);
    if (!staff) {
      throw new Error('Staff member not found');
    }

    const tempPassword = newPassword || generateSecureTemporaryPassword();
    staff.password = tempPassword;
    localStorage.setItem(LOCAL_STAFF_KEY, JSON.stringify(currentStaff));

    if (isSupabaseConfigured && supabase && staff.email) {
      try {
        await supabase.auth.resetPasswordForEmail(staff.email, {
          redirectTo: getPasswordResetRedirectUrl(),
        });
      } catch (e) {
        console.warn('Supabase staff password reset warning:', e);
      }
    }

    return {
      success: true,
      message: `Credentials for ${staff.name} have been reset successfully`,
      temporaryPassword: tempPassword,
    };
  },

  /**
   * Toggles staff member active status.
   */
  toggleStaffStatus: async (
    shopId: string,
    staffId: string,
    active: boolean
  ): Promise<ShopStaff> => {
    return await shopService.updateShopStaff(shopId, staffId, {
      available: active,
      status: active ? 'active' : 'inactive',
    });
  },

  /**
   * Syncs staff counts across all 7 shop records in storage.
   */
  syncShopStaffCounts: async () => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (!stored) return;
      const shops: ShopRecord[] = JSON.parse(stored);
      const staffList = getLocalStaff();

      const synced = shops.map(shop => ({
        ...shop,
        staffCount: staffList.filter(s => String(s.shopId || '1') === String(shop.id)).length,
      }));

      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(synced));
    } catch (e) {
      console.warn('Sync staff counts error:', e);
    }
  },

  /**
   * Legacy method for existing modules (Customers.tsx, SuperAdminDashboard.tsx).
   * Returns a map of shopId to shopName.
   */
  getAllShops: async (token?: string): Promise<Shop> => {
    try {
      const list = await shopService.getShopsList();
      const shopMap: Shop = {};
      list.forEach(s => {
        shopMap[String(s.id)] = s.name;
      });
      return shopMap;
    } catch (error) {
      console.error('Error fetching shops map:', error);
      return {
        '1': 'Shop 1 - Glow & Style Salon',
        '2': 'Shop 2 - Bandra West',
        '3': 'Shop 3 - Indiranagar',
        '4': 'Shop 4 - Jubilee Hills',
        '5': 'Shop 5 - Connaught Place',
        '6': 'Shop 6 - Salt Lake',
        '7': 'Shop 7 - Anna Nagar',
      };
    }
  },

  /**
   * Quick toggle shop status for table or switch.
   */
  toggleShopStatus: async (shopId: number, token?: string): Promise<ShopStatusResponse> => {
    try {
      const shop = await shopService.getShopById(String(shopId));
      const newStatus = !shop?.isAvailable;
      await shopService.updateShop(String(shopId), {
        isAvailable: newStatus,
        status: newStatus ? 'active' : 'inactive',
      });
      return { isAvailable: newStatus, shopId };
    } catch (error: unknown) {
      console.error('Error toggling shop status:', error);
      return { isAvailable: true, shopId };
    }
  },

  /**
   * Legacy shop registration method preserved for backwards compatibility.
   */
  registerShop: async (shopData: RegisterShopRequest, token?: string) => {
    try {
      if (isSupabaseConfigured && supabase) {
        const { data, error } = await supabase.from('shops').insert([
          {
            shop_name: shopData.shopName || 'New Salon',
            address: shopData.address || '',
            phone_number: shopData.phoneNumber || '',
            email: shopData.email || '',
            owner_name: shopData.ownerName || '',
            is_available: true,
          },
        ]).select().single();

        if (error) throw error;
        return { success: true, message: 'Shop registered successfully', data };
      }

      return {
        success: true,
        message: 'Shop registered successfully (Mock Mode)',
        data: { id: Date.now(), ...shopData },
      };
    } catch (error: unknown) {
      console.error('Error registering shop:', error);
      throw new Error(error instanceof Error ? error.message : 'Failed to register shop');
    }
  },
};

