import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { PostgrestError } from '@supabase/supabase-js';
import { createId, getActiveShopId, getActiveShopIdSync, subscribeToActiveShop, reportPersistenceError } from '@/services/salonDataService';

export interface StaffCreditTransaction {
  id: string;
  type: 'grant' | 'settle' | 'remove';
  amount: number;
  balanceAfter: number;
  date: string;
  notes?: string;
  paymentMode?: 'cash' | 'salary_deduction' | 'upi' | 'bank_transfer' | 'other';
  recordedBy?: string;
}

export type StaffType = 'ADMIN_STAFF' | 'MANAGER_STAFF' | 'REGULAR_STAFF';

export interface Employee {
  id: string;
  name: string;
  role: string;
  photo: string;
  available: boolean;
  specialties?: string[];
  rating?: number;
  nextAvailable?: string;
  workingHours?: {
    start: string;
    end: string;
  };
  shopId?: string;
  email?: string;
  phone?: string;
  userName?: string;
  password?: string;
  credits?: number;
  creditHistory?: StaffCreditTransaction[];
  staffType?: StaffType;
  profileUserId?: string;
}

interface StaffRow {
  id: string; name: string; role: string; photo?: string; available: boolean;
  specialties?: string[]; rating?: number | string; next_available?: string;
  working_start?: string; working_end?: string; shop_id?: string | number;
  email?: string; phone_number?: string; user_name?: string; credits?: number | string;
  credit_history?: StaffCreditTransaction[]; staff_type?: StaffType;
}

interface StaffContextType {
  employees: Employee[];
  availableStaffCount: number;
  updateEmployee: (id: string, updates: Partial<Employee>) => void;
  removeEmployee: (id: string) => void;
  addEmployee: (employee: Omit<Employee, 'id'>) => void;
  addStaffCredit: (
    staffId: string,
    amount: number,
    details?: { notes?: string; paymentMode?: StaffCreditTransaction['paymentMode']; date?: string; recordedBy?: string }
  ) => void;
  settleStaffCredit: (
    staffId: string,
    amount: number,
    details?: { notes?: string; paymentMode?: StaffCreditTransaction['paymentMode']; date?: string; recordedBy?: string }
  ) => void;
  removeStaffCredit: (
    staffId: string,
    details?: { reason?: string; recordedBy?: string }
  ) => void;
}

const StaffContext = createContext<StaffContextType | undefined>(undefined);

const initialStaffMembers: Employee[] = [
  // 1. ADMIN_STAFF: Authenticated Admin's staff profile (Shop 1)
  {
    id: 'staff-admin-1',
    name: 'Tejas Sasane',
    role: 'Senior Stylist & Salon Owner',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754368/saloniq/public/general/gen_1534528741775-5.jpg',
    available: true,
    rating: 5.0,
    specialties: ['Master Haircut', 'VIP Styling', 'Color Specialist'],
    shopId: '1',
    email: 'admin@saloniq.com',
    phone: '+91 98765 00000',
    userName: 'tejas@2000',
    password: 'admin@123',
    credits: 300,
    staffType: 'ADMIN_STAFF',
    creditHistory: [
      {
        id: 'tx-seed-admin-1',
        type: 'grant',
        amount: 300,
        balanceAfter: 300,
        date: '2026-10-01T09:00:00.000Z',
        notes: 'Initial owner advance credit',
        paymentMode: 'cash',
        recordedBy: 'Admin'
      }
    ]
  },
  // 2. MANAGER_STAFF: Shop 1 Assigned Branch Manager (Rajesh Khanna)
  {
    id: 'mgr-1-staff',
    name: 'Rajesh Khanna',
    role: 'Branch Manager & Master Stylist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754408/saloniq/public/general/gen_1507003211169-0.jpg',
    available: true,
    rating: 4.9,
    specialties: ['Precision Haircut', 'Beard Styling', 'Hair Treatment'],
    shopId: '1',
    email: 'rajesh.manager@saloniq.com',
    phone: '+91 98765 00001',
    userName: 'rajesh_mgr',
    password: 'rajesh@123',
    credits: 0,
    staffType: 'MANAGER_STAFF',
    creditHistory: []
  },
  // 3. Regular Stylists - Shop 1
  {
    id: '1',
    name: 'Priyanka Patil',
    role: 'Master Barber & Stylist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754488/saloniq/public/general/gen_1573496359142-b.jpg',
    available: true,
    rating: 4.9,
    specialties: ['Haircut', 'Styling'],
    shopId: '1',
    email: 'priyanka@salon.com',
    phone: '+91 98765 43210',
    userName: 'priyanka_stylist',
    password: 'priyanka@123',
    credits: 5000,
    staffType: 'REGULAR_STAFF',
    creditHistory: [
      {
        id: 'tx-seed-1',
        type: 'grant',
        amount: 5000,
        balanceAfter: 5000,
        date: '2026-10-01T10:00:00.000Z',
        notes: 'Personal medical advance loan',
        paymentMode: 'bank_transfer',
        recordedBy: 'Admin'
      }
    ]
  },
  {
    id: '2',
    name: 'Rahul Sharma',
    role: 'Senior Stylist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754417/saloniq/public/general/gen_1500648767791-0.jpg',
    available: true,
    rating: 4.8,
    specialties: ['Coloring', 'Beard Grooming'],
    shopId: '1',
    email: 'rahul@salon.com',
    phone: '+91 98765 43211',
    userName: 'rahul_stylist',
    password: 'rahul@123',
    credits: 2000,
    staffType: 'REGULAR_STAFF',
    creditHistory: [
      {
        id: 'tx-seed-2',
        type: 'grant',
        amount: 5000,
        balanceAfter: 5000,
        date: '2026-09-15T11:30:00.000Z',
        notes: 'Festival advance loan',
        paymentMode: 'cash',
        recordedBy: 'Admin'
      },
      {
        id: 'tx-seed-3',
        type: 'settle',
        amount: 3000,
        balanceAfter: 2000,
        date: '2026-10-05T16:00:00.000Z',
        notes: 'Deducted from September payroll',
        paymentMode: 'salary_deduction',
        recordedBy: 'Admin'
      }
    ]
  },
  {
    id: '3',
    name: 'Sneha Kapur',
    role: 'Skin & Spa Specialist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754490/saloniq/public/general/gen_1580489944761-1.jpg',
    available: true,
    rating: 4.9,
    specialties: ['Facials', 'Head Massage'],
    shopId: '1',
    email: 'sneha@salon.com',
    phone: '+91 98765 43212',
    userName: 'sneha_spa',
    password: 'sneha@123',
    credits: 0,
    staffType: 'REGULAR_STAFF',
    creditHistory: []
  },
  {
    id: '6',
    name: 'Amit Trivedi',
    role: 'Senior Hair Stylist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754421/saloniq/public/general/gen_1506794778202-c.jpg',
    available: true,
    rating: 4.8,
    specialties: ['Haircut', 'Hair Spa', 'Keratin'],
    shopId: '1',
    email: 'amit.trivedi@salon.com',
    phone: '+91 98765 43215',
    userName: 'amit_stylist',
    password: 'amit@123',
    credits: 1500,
    staffType: 'REGULAR_STAFF',
    creditHistory: [
      {
        id: 'tx-seed-6',
        type: 'grant',
        amount: 1500,
        balanceAfter: 1500,
        date: '2026-10-02T11:00:00.000Z',
        notes: 'Personal travel advance',
        paymentMode: 'cash',
        recordedBy: 'Admin'
      }
    ]
  },
  {
    id: '7',
    name: 'Ritu Nair',
    role: 'Makeup & Color Artist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754419/saloniq/public/general/gen_1544005313-94dd.jpg',
    available: true,
    rating: 4.9,
    specialties: ['Bridal Makeup', 'Hair Color', 'Party Styling'],
    shopId: '1',
    email: 'ritu.nair@salon.com',
    phone: '+91 98765 43216',
    userName: 'ritu_artist',
    password: 'ritu@123',
    credits: 0,
    staffType: 'REGULAR_STAFF',
    creditHistory: []
  },
  // 4. MANAGER_STAFF: Shop 2 Assigned Branch Manager (Amit Patel)
  {
    id: 'mgr-2-staff',
    name: 'Amit Patel',
    role: 'Branch Manager & Master Stylist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754491/saloniq/public/general/gen_1472099645785-5.jpg',
    available: true,
    rating: 4.9,
    specialties: ['Hair Styling', 'Beard Trim'],
    shopId: '2',
    email: 'amit.manager@saloniq.com',
    phone: '+91 98765 00002',
    userName: 'amit_mgr',
    password: 'amit@123',
    credits: 0,
    staffType: 'MANAGER_STAFF',
    creditHistory: []
  },
  // 5. Regular Stylists - Shop 2
  {
    id: '4',
    name: 'Deepak Verma',
    role: 'Senior Stylist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754408/saloniq/public/general/gen_1507003211169-0.jpg',
    available: true,
    rating: 4.8,
    specialties: ['Haircut', 'Beard Trim'],
    shopId: '2',
    email: 'deepak@salon.com',
    phone: '+91 98765 43213',
    userName: 'deepak_stylist',
    password: 'deepak@123',
    credits: 3000,
    staffType: 'REGULAR_STAFF',
    creditHistory: [
      {
        id: 'tx-seed-4',
        type: 'grant',
        amount: 3000,
        balanceAfter: 3000,
        date: '2026-10-10T12:00:00.000Z',
        notes: 'Professional tool purchase advance',
        paymentMode: 'upi',
        recordedBy: 'Admin'
      }
    ]
  },
  {
    id: '5',
    name: 'Kavita Sen',
    role: 'Skin & Color Specialist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754368/saloniq/public/general/gen_1534528741775-5.jpg',
    available: true,
    rating: 4.9,
    specialties: ['Coloring', 'Facials'],
    shopId: '2',
    email: 'kavita@salon.com',
    phone: '+91 98765 43214',
    userName: 'kavita_stylist',
    password: 'kavita@123',
    credits: 0,
    staffType: 'REGULAR_STAFF',
    creditHistory: []
  },
];

export function StaffProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(() => {
    const saved = localStorage.getItem('saloniq_staff');
    if (!saved) {
      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(initialStaffMembers));
      } catch {
        // Continue with the in-memory seed data when storage is unavailable.
      }
      return initialStaffMembers;
    }
    try {
      const parsed: Employee[] = JSON.parse(saved);
      if (!Array.isArray(parsed) || parsed.length === 0) {
        return initialStaffMembers;
      }

      // Check existing IDs, usernames, and names to prevent duplicate special staff profiles
      const existingIds = new Set(parsed.map((e) => String(e.id)));
      const existingUserNames = new Set(parsed.map((e) => String(e.userName || '').toLowerCase()).filter(Boolean));
      const existingNames = new Set(parsed.map((e) => String(e.name || '').toLowerCase()).filter(Boolean));

      // Append only seeds that do NOT already exist in storage
      const missingSeeds = initialStaffMembers.filter(s => {
        if (existingIds.has(String(s.id))) return false;
        if (s.userName && existingUserNames.has(s.userName.toLowerCase())) return false;
        if (s.name && existingNames.has(s.name.toLowerCase())) return false;
        return true;
      });

      const allStaff = [...parsed, ...missingSeeds];

      // Ensure all staff have userName, password, credits, creditHistory, and staffType
      const migrated = allStaff.map((e: Employee) => {
        const seed = initialStaffMembers.find(s =>
          s.id === e.id ||
          (s.userName && e.userName && s.userName.toLowerCase() === e.userName.toLowerCase()) ||
          (s.name && e.name && s.name.toLowerCase() === e.name.toLowerCase())
        );

        const credits = typeof e.credits === 'number' ? e.credits : (seed?.credits ?? 0);
        const creditHistory = Array.isArray(e.creditHistory) && e.creditHistory.length > 0
          ? e.creditHistory
          : (seed?.creditHistory ?? []);

        // Resolve staffType safely
        let staffType: StaffType = e.staffType || seed?.staffType || 'REGULAR_STAFF';
        const uname = (e.userName || '').toLowerCase();
        const ename = (e.name || '').toLowerCase();

        if (uname.includes('tejas') || ename.includes('tejas') || uname.includes('admin') || e.id === 'staff-admin-1') {
          staffType = 'ADMIN_STAFF';
        } else if (uname === 'rajesh_mgr' || ename.includes('rajesh khanna') || e.id === 'mgr-1-staff') {
          staffType = 'MANAGER_STAFF';
        } else if (uname === 'amit_mgr' || ename.includes('amit patel') || e.id === 'mgr-2-staff') {
          staffType = 'MANAGER_STAFF';
        }

        return {
          ...e,
          userName: e.userName || e.name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
          password: e.password || `${(e.userName || e.name.toLowerCase().replace(/[^a-z0-9]/g, '_'))}@123`,
          credits,
          creditHistory,
          staffType
        };
      });

      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(migrated));
      } catch {
        // Continue with the migrated in-memory data when storage is unavailable.
      }

      return migrated;
    } catch {
      return initialStaffMembers;
    }
  });
  const [activeShopId, setActiveShopIdState] = useState<number>(() => getActiveShopIdSync());

  useEffect(() => {
    return subscribeToActiveShop((newId) => {
      setActiveShopIdState(newId);
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase.from('staff_members').select('*').eq('shop_id', activeShopId).order('created_at');
        if (error) throw error;
        if (!active) return;
        const fetched = (data || []).map((row: StaffRow) => ({
          id: row.id, name: row.name, role: row.role, photo: row.photo || '', available: row.available,
          specialties: row.specialties || [], rating: Number(row.rating || 0), nextAvailable: row.next_available || undefined,
          workingHours: { start: (row.working_start || '09:00').slice(0, 5), end: (row.working_end || '18:00').slice(0, 5) },
          shopId: row.shop_id ? String(row.shop_id) : String(activeShopId),
          email: row.email || undefined,
          phone: row.phone_number || undefined,
          userName: row.user_name || row.name.toLowerCase().replace(/[^a-z0-9]/g, '_'),
          password: `${(row.user_name || row.name.toLowerCase().replace(/[^a-z0-9]/g, '_'))}@123`,
          credits: Number(row.credits || 0),
          creditHistory: Array.isArray(row.credit_history) ? row.credit_history : [],
          staffType: (row.staff_type as StaffType) || (row.role?.toLowerCase().includes('manager') ? 'MANAGER_STAFF' : 'REGULAR_STAFF')
        }));
        setEmployees(prev => {
          const otherShops = prev.filter(e => Number(e.shopId || 1) !== activeShopId);
          const combined = [...otherShops, ...fetched];
          try {
            localStorage.setItem('saloniq_staff', JSON.stringify(combined));
          } catch (e) {
            console.warn('Failed to save staff to localStorage:', e);
          }
          return combined;
        });
      } catch (error) {
        reportPersistenceError('staff.load', error);
      }
    })();
    return () => { active = false; };
  }, [activeShopId]);

  const availableStaffCount = employees.filter(emp => emp.available).length;

  // Log when employees or available count changes
  useEffect(() => {
    console.log('Available staff count updated:', availableStaffCount, 'out of', employees.length);
  }, [availableStaffCount, employees.length]);

  const updateEmployee = (id: string, updates: Partial<Employee>) => {
    // Role protection: Only Admins can modify staffType. Managers cannot elevate or alter special staff types.
    let sanitizedUpdates = { ...updates };
    try {
      const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.role === 'MANAGER' || parsed.role === 'STAFF') {
          delete sanitizedUpdates.staffType;
        }
      }
    } catch {
      // Missing or invalid cached user data leaves the existing shop resolution intact.
    }

    setEmployees(prev => {
      const next = prev.map(emp =>
        emp.id === id ? { ...emp, ...sanitizedUpdates } : emp
      );
      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save staff to localStorage:', err);
      }
      return next;
    });

    if (isSupabaseConfigured && supabase) {
      const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      const fields: Array<[keyof Employee, string]> = [
        ['name', 'name'], ['role', 'role'], ['photo', 'photo'], ['available', 'available'], ['specialties', 'specialties'],
        ['rating', 'rating'], ['nextAvailable', 'next_available'], ['email', 'email'], ['phone', 'phone_number'],
        ['userName', 'user_name'], ['credits', 'credits'], ['creditHistory', 'credit_history'],
        ['staffType', 'staff_type']
      ];
      fields.forEach(([source, target]) => { if (sanitizedUpdates[source] !== undefined) payload[target] = sanitizedUpdates[source]; });
      if (sanitizedUpdates.workingHours) {
        payload.working_start = sanitizedUpdates.workingHours.start;
        payload.working_end = sanitizedUpdates.workingHours.end;
      }
      void supabase.from('staff_members').update(payload).eq('id', id).then(({ error }: { error: PostgrestError | null }) => {
        if (error) reportPersistenceError('staff.update', error);
      });
    }
  };

  const removeEmployee = (id: string) => {
    setEmployees(prev => {
      const next = prev.filter(emp => emp.id !== id);
      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save staff to localStorage:', err);
      }
      return next;
    });
    if (isSupabaseConfigured && supabase) {
      void supabase.from('staff_members').delete().eq('id', id).then(({ error }: { error: PostgrestError | null }) => {
        if (error) reportPersistenceError('staff.delete', error);
      });
    }
  };

  const addEmployee = (employee: Omit<Employee, 'id'>) => {
    let resolvedType: StaffType = employee.staffType || 'REGULAR_STAFF';
    try {
      const storedUser = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
      if (storedUser) {
        const parsed = JSON.parse(storedUser);
        if (parsed.role === 'MANAGER' || parsed.role === 'STAFF') {
          resolvedType = 'REGULAR_STAFF';
        }
      }
    } catch {
      // Missing or invalid cached user data leaves the existing staff type intact.
    }

    const newEmployee: Employee = {
      id: createId(),
      credits: employee.credits ?? 0,
      creditHistory: employee.creditHistory ?? [],
      ...employee,
      staffType: resolvedType,
      shopId: employee.shopId || String(activeShopId),
    };
    setEmployees(prev => {
      const next = [...prev, newEmployee];
      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save staff to localStorage:', err);
      }
      return next;
    });
    if (isSupabaseConfigured && supabase) {
      void (async () => {
        try {
          const { error } = await supabase.from('staff_members').insert({
            id: newEmployee.id,
            shop_id: Number(newEmployee.shopId || activeShopId),
            name: newEmployee.name,
            role: newEmployee.role,
            photo: newEmployee.photo || null,
            available: newEmployee.available,
            specialties: newEmployee.specialties || [],
            rating: newEmployee.rating || 0,
            next_available: newEmployee.nextAvailable || null,
            working_start: newEmployee.workingHours?.start || '09:00',
            working_end: newEmployee.workingHours?.end || '18:00',
            email: newEmployee.email || null,
            phone_number: newEmployee.phone || null,
            user_name: newEmployee.userName || null,
            credits: newEmployee.credits || 0,
            credit_history: newEmployee.creditHistory || [],
            staff_type: newEmployee.staffType || 'REGULAR_STAFF'
          });
          if (error) throw error;
        } catch (error) {
          reportPersistenceError('staff.add', error);
        }
      })();
    }
    return newEmployee;
  };

  const addStaffCredit = (
    staffId: string,
    amount: number,
    details?: { notes?: string; paymentMode?: StaffCreditTransaction['paymentMode']; date?: string; recordedBy?: string }
  ) => {
    if (amount <= 0) return;
    setEmployees(prev => {
      const next = prev.map(emp => {
        if (emp.id !== staffId) return emp;
        const currentCredits = emp.credits || 0;
        const newBalance = currentCredits + amount;
        const transaction: StaffCreditTransaction = {
          id: createId(),
          type: 'grant',
          amount,
          balanceAfter: newBalance,
          date: details?.date || new Date().toISOString(),
          notes: details?.notes || 'Loan / Advance granted',
          paymentMode: details?.paymentMode || 'cash',
          recordedBy: details?.recordedBy || 'Admin'
        };
        const updatedHistory = [transaction, ...(emp.creditHistory || [])];

        if (isSupabaseConfigured && supabase) {
          void supabase.from('staff_members').update({
            credits: newBalance,
            credit_history: updatedHistory,
            updated_at: new Date().toISOString()
          }).eq('id', staffId).then(({ error }: { error: PostgrestError | null }) => {
            if (error) reportPersistenceError('staff.addCredit', error);
          });
        }

        return {
          ...emp,
          credits: newBalance,
          creditHistory: updatedHistory
        };
      });

      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save staff to localStorage:', err);
      }
      return next;
    });
  };

  const settleStaffCredit = (
    staffId: string,
    amount: number,
    details?: { notes?: string; paymentMode?: StaffCreditTransaction['paymentMode']; date?: string; recordedBy?: string }
  ) => {
    if (amount <= 0) return;
    setEmployees(prev => {
      const next = prev.map(emp => {
        if (emp.id !== staffId) return emp;
        const currentCredits = emp.credits || 0;
        const actualRepay = Math.min(amount, currentCredits);
        const newBalance = Math.max(0, currentCredits - actualRepay);
        const transaction: StaffCreditTransaction = {
          id: createId(),
          type: 'settle',
          amount: actualRepay,
          balanceAfter: newBalance,
          date: details?.date || new Date().toISOString(),
          notes: details?.notes || 'Repayment / Loan settlement',
          paymentMode: details?.paymentMode || 'salary_deduction',
          recordedBy: details?.recordedBy || 'Admin'
        };
        const updatedHistory = [transaction, ...(emp.creditHistory || [])];

        if (isSupabaseConfigured && supabase) {
          void supabase.from('staff_members').update({
            credits: newBalance,
            credit_history: updatedHistory,
            updated_at: new Date().toISOString()
          }).eq('id', staffId).then(({ error }: { error: PostgrestError | null }) => {
            if (error) reportPersistenceError('staff.settleCredit', error);
          });
        }

        return {
          ...emp,
          credits: newBalance,
          creditHistory: updatedHistory
        };
      });

      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save staff to localStorage:', err);
      }
      return next;
    });
  };

  const removeStaffCredit = (
    staffId: string,
    details?: { reason?: string; recordedBy?: string }
  ) => {
    setEmployees(prev => {
      const next = prev.map(emp => {
        if (emp.id !== staffId) return emp;
        const currentCredits = emp.credits || 0;
        if (currentCredits === 0) return emp;
        const transaction: StaffCreditTransaction = {
          id: createId(),
          type: 'remove',
          amount: currentCredits,
          balanceAfter: 0,
          date: new Date().toISOString(),
          notes: details?.reason ? `Loan removed/cleared: ${details.reason}` : 'Loan balance cleared by Admin',
          paymentMode: 'other',
          recordedBy: details?.recordedBy || 'Admin'
        };
        const updatedHistory = [transaction, ...(emp.creditHistory || [])];

        if (isSupabaseConfigured && supabase) {
          void supabase.from('staff_members').update({
            credits: 0,
            credit_history: updatedHistory,
            updated_at: new Date().toISOString()
          }).eq('id', staffId).then(({ error }: { error: PostgrestError | null }) => {
            if (error) reportPersistenceError('staff.removeCredit', error);
          });
        }

        return {
          ...emp,
          credits: 0,
          creditHistory: updatedHistory
        };
      });

      try {
        localStorage.setItem('saloniq_staff', JSON.stringify(next));
      } catch (err) {
        console.warn('Failed to save staff to localStorage:', err);
      }
      return next;
    });
  };

  const shopIsolatedEmployees = employees.filter(e => Number(e.shopId || 1) === activeShopId);
  const shopIsolatedAvailableCount = shopIsolatedEmployees.filter(e => e.available).length;

  return (
    <StaffContext.Provider
      value={{
        employees: shopIsolatedEmployees,
        availableStaffCount: shopIsolatedAvailableCount,
        updateEmployee,
        removeEmployee,
        addEmployee,
        addStaffCredit,
        settleStaffCredit,
        removeStaffCredit
      }}
    >
      {children}
    </StaffContext.Provider>
  );
}

export function useStaff() {
  const context = useContext(StaffContext);
  if (context === undefined) {
    throw new Error('useStaff must be used within a StaffProvider');
  }
  return context;
}
