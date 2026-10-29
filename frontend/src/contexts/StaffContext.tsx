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


export function StaffProvider({ children }: { children: ReactNode }) {
  const [employees, setEmployees] = useState<Employee[]>(() => []);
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
