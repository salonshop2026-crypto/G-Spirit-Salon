import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, isUuid, reportPersistenceError } from '@/services/salonDataService';

export interface StaffDailyExpense {
  id: string;
  shopId: number | string;
  staffId: string;
  staffName?: string;
  date: string; // YYYY-MM-DD
  amount: number;
  category: string;
  note?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface StaffExpenseRow {
  id: string; shop_id: string | number; staff_id: string | number; staff_name?: string;
  expense_date: string; amount: string | number; category?: string; note?: string;
  created_at: string; updated_at?: string;
}

const STORAGE_KEY = 'saloniq_staff_expenses';

// Helper to get formatted current month YYYY-MM
const getCurrentMonthPrefix = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  return `${year}-${month}`;
};

const defaultSeedExpenses: StaffDailyExpense[] = [
  {
    id: 'exp-seed-1',
    shopId: 1,
    staffId: '1', // Priyanka Patil
    staffName: 'Priyanka Patil',
    date: `${getCurrentMonthPrefix()}-04`,
    amount: 150,
    category: 'Food / Meals',
    note: 'Lunch during busy bridal schedule',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp-seed-2',
    shopId: 1,
    staffId: '1', // Priyanka Patil
    staffName: 'Priyanka Patil',
    date: `${getCurrentMonthPrefix()}-11`,
    amount: 350,
    category: 'Travel / Transport',
    note: 'Cab fare for client home visit',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp-seed-3',
    shopId: 1,
    staffId: '1', // Priyanka Patil
    staffName: 'Priyanka Patil',
    date: `${getCurrentMonthPrefix()}-18`,
    amount: 200,
    category: 'Tools / Supplies',
    note: 'Professional scissors sharpening fee',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp-seed-4',
    shopId: 1,
    staffId: '2', // Rahul Sharma
    staffName: 'Rahul Sharma',
    date: `${getCurrentMonthPrefix()}-03`,
    amount: 250,
    category: 'Food / Meals',
    note: 'Overtime dinner reimbursement',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp-seed-5',
    shopId: 1,
    staffId: '2', // Rahul Sharma
    staffName: 'Rahul Sharma',
    date: `${getCurrentMonthPrefix()}-14`,
    amount: 500,
    category: 'Cash Advance',
    note: 'Petty cash advance for urgent medicine',
    createdAt: new Date().toISOString()
  },
  {
    id: 'exp-seed-6',
    shopId: 1,
    staffId: '3', // Sneha Kapur
    staffName: 'Sneha Kapur',
    date: `${getCurrentMonthPrefix()}-08`,
    amount: 400,
    category: 'Tools / Supplies',
    note: 'Spa aromatherapy essential oils replenishment',
    createdAt: new Date().toISOString()
  }
];

export function getStoredStaffExpenses(): StaffDailyExpense[] {
  if (typeof window === 'undefined') return defaultSeedExpenses;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSeedExpenses));
    } catch {
      // Continue with the in-memory seed expenses when storage is unavailable.
    }
    return defaultSeedExpenses;
  }
  try {
    const parsed = JSON.parse(stored);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultSeedExpenses));
      return defaultSeedExpenses;
    }
    return parsed;
  } catch {
    return defaultSeedExpenses;
  }
}

export function saveStoredStaffExpenses(expenses: StaffDailyExpense[]) {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    window.dispatchEvent(new CustomEvent('saloniq_staff_expenses_updated'));
  } catch (err) {
    console.warn('Failed to save staff expenses to localStorage:', err);
  }
}

export async function fetchStaffExpenses(
  shopId: number | string,
  staffId?: string,
  monthYear?: string, // YYYY-MM
  staffName?: string
): Promise<StaffDailyExpense[]> {
  const localExpenses = getStoredStaffExpenses();

  if (isSupabaseConfigured && supabase) {
    try {
      let query = supabase
        .from('staff_expenses')
        .select('*')
        .eq('shop_id', Number(shopId))
        .order('expense_date', { ascending: true });

      if (staffId) {
        query = query.eq('staff_id', String(staffId));
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        const fetched: StaffDailyExpense[] = data.map((row: StaffExpenseRow) => ({
          id: row.id,
          shopId: Number(row.shop_id),
          staffId: String(row.staff_id),
          staffName: row.staff_name || undefined,
          date: row.expense_date,
          amount: Number(row.amount),
          category: row.category || 'General',
          note: row.note || undefined,
          createdAt: row.created_at,
          updatedAt: row.updated_at
        }));

        // Merge with any local offline additions that might not yet be in Supabase
        const dbIds = new Set(fetched.map(e => e.id));
        const merged = [...fetched];
        for (const loc of localExpenses) {
          if (!dbIds.has(loc.id) && Number(loc.shopId) === Number(shopId)) {
            merged.push(loc);
          }
        }
        saveStoredStaffExpenses(merged);
        return filterExpenses(merged, shopId, staffId, monthYear, staffName);
      }
    } catch (err) {
      reportPersistenceError('staff_expenses.fetch', err);
    }
  }

  return filterExpenses(localExpenses, shopId, staffId, monthYear, staffName);
}

function filterExpenses(
  list: StaffDailyExpense[],
  shopId: number | string,
  staffId?: string,
  monthYear?: string,
  staffName?: string
): StaffDailyExpense[] {
  return list.filter(item => {
    if (Number(item.shopId) !== Number(shopId)) return false;
    if (staffId) {
      const idMatch = String(item.staffId) === String(staffId);
      const nameMatch = Boolean(staffName && item.staffName && item.staffName.toLowerCase() === staffName.toLowerCase());
      if (!idMatch && !nameMatch) return false;
    }
    if (monthYear && !item.date.startsWith(monthYear)) return false;
    return true;
  });
}

export async function createStaffExpense(
  expense: Omit<StaffDailyExpense, 'id'>
): Promise<StaffDailyExpense> {
  const newId = createId();
  const created: StaffDailyExpense = {
    ...expense,
    id: newId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString()
  };

  const current = getStoredStaffExpenses();
  const next = [created, ...current];
  saveStoredStaffExpenses(next);

  if (isSupabaseConfigured && supabase) {
    void (async () => {
      try {
        const { error } = await supabase.from('staff_expenses').insert({
          id: isUuid(newId) ? newId : undefined,
          shop_id: Number(expense.shopId),
          staff_id: String(expense.staffId),
          staff_name: expense.staffName || null,
          expense_date: expense.date,
          amount: Number(expense.amount),
          category: expense.category,
          note: expense.note || null
        });
        if (error) reportPersistenceError('staff_expenses.create', error);
      } catch (err) {
        reportPersistenceError('staff_expenses.create', err);
      }
    })();
  }

  return created;
}

export async function updateStaffExpense(
  id: string,
  updates: Partial<StaffDailyExpense>
): Promise<StaffDailyExpense> {
  const current = getStoredStaffExpenses();
  let updatedItem: StaffDailyExpense | null = null;

  const next = current.map(item => {
    if (item.id === id) {
      updatedItem = {
        ...item,
        ...updates,
        updatedAt: new Date().toISOString()
      };
      return updatedItem;
    }
    return item;
  });

  if (!updatedItem) {
    throw new Error(`Expense with ID ${id} not found.`);
  }

  saveStoredStaffExpenses(next);

  if (isSupabaseConfigured && supabase) {
    void (async () => {
      try {
        const dbUpdates: Record<string, unknown> = {
          updated_at: new Date().toISOString()
        };
        if (updates.amount !== undefined) dbUpdates.amount = Number(updates.amount);
        if (updates.category !== undefined) dbUpdates.category = updates.category;
        if (updates.note !== undefined) dbUpdates.note = updates.note;
        if (updates.date !== undefined) dbUpdates.expense_date = updates.date;
        if (updates.staffName !== undefined) dbUpdates.staff_name = updates.staffName;

        const { error } = await supabase
          .from('staff_expenses')
          .update(dbUpdates)
          .eq('id', id);
        if (error) reportPersistenceError('staff_expenses.update', error);
      } catch (err) {
        reportPersistenceError('staff_expenses.update', err);
      }
    })();
  }

  return updatedItem;
}

export async function deleteStaffExpense(id: string): Promise<boolean> {
  const current = getStoredStaffExpenses();
  const next = current.filter(item => item.id !== id);
  saveStoredStaffExpenses(next);

  if (isSupabaseConfigured && supabase) {
    void (async () => {
      try {
        const { error } = await supabase.from('staff_expenses').delete().eq('id', id);
        if (error) reportPersistenceError('staff_expenses.delete', error);
      } catch (err) {
        reportPersistenceError('staff_expenses.delete', err);
      }
    })();
  }

  return true;
}

export function subscribeToStaffExpenses(callback: () => void): () => void {
  if (typeof window === 'undefined') return () => {};
  const handler = () => callback();
  window.addEventListener('saloniq_staff_expenses_updated', handler);
  window.addEventListener('storage', handler);
  return () => {
    window.removeEventListener('saloniq_staff_expenses_updated', handler);
    window.removeEventListener('storage', handler);
  };
}
