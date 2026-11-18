import {writeBrowserCache} from '@/services/browserCache';
import {readAllRows} from '@/services/paginatedRead';
import { createContext, useContext, useState, ReactNode, useEffect, useCallback, useRef } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, getActiveShopId, getActiveShopIdSync, isManagerShopLocked, subscribeToActiveShop, reportPersistenceError } from '@/services/salonDataService';
import { requireSalonCloudinaryUrl } from '@/services/cloudinaryUrl';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: 'male' | 'female';
  dob?: string | null;
  visitCount: number;
  totalSpent: number;
  pendingAmount?: number;
  lastVisit: string;
  preferredServices: string[];
  notes?: string;
  photo: string;
  createdAt?: string;
  shopId?: string;
}

interface CustomerRow {
  id: string; name: string; phone: string; email?: string; gender?: Customer['gender'];
  dob?: string | null;
  visit_count?: number; total_spent?: number | string; pending_amount?: number | string;
  last_visit?: string; created_at: string; preferred_services?: string[];
  notes?: string; photo?: string; shop_id?: string | number;
}

interface CustomersContextType {
  customers: Customer[];
  branchCustomers: Customer[];
  addCustomer: (customer: Omit<Customer, 'id' | 'visitCount' | 'totalSpent' | 'lastVisit'> & { visitCount?: number; totalSpent?: number; shopId?: string }) => Promise<Customer>;
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<void>;
  deleteCustomer: (id: string) => Promise<void>;
  addPendingAmount: (idOrPhone: string, amount: number) => Promise<void>;
  checkDuplicateCustomer: (phone?: string | null, email?: string | null, shopId?: string | number) => Promise<Customer | null>;
  refreshCustomers: () => Promise<void>;
}

const CustomersContext = createContext<CustomersContextType | undefined>(undefined);

export function CustomersProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(() => []);
  const [activeShopId, setActiveShopIdState] = useState<number>(() => getActiveShopIdSync());

  const loadVersion=useRef(0);
  useEffect(() => {
    return subscribeToActiveShop((newId) => {
      setActiveShopIdState(currentShop => {
        if (currentShop === newId) return currentShop;
        ++loadVersion.current;
        setCustomers([]);
        return newId;
      });
    });
  }, []);

  const loadCustomers = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    const request=++loadVersion.current;
    try {
      const isLocked = isManagerShopLocked();
      // If locked (Manager or Staff), query only that shop; if Admin/unlocked, query across all shops!
      let query = supabase.from('customers').select('*',{count:'exact'});
      if (isLocked) {
        query = query.eq('shop_id', activeShopId);
      }
      const { data, error } = await readAllRows<CustomerRow>(query.order('created_at', { ascending: false }).order('id'));
      if (error) throw error;
      const fetched = (data || []).map((row: CustomerRow) => ({
        id: row.id,
        name: row.name,
        phone: row.phone,
        email: row.email || '',
        gender: (row.gender === 'male' || row.gender === 'female' ? row.gender : 'female') as Customer['gender'],
        dob: row.dob || null,
        visitCount: row.visit_count || 0,
        totalSpent: Number(row.total_spent || 0),
        pendingAmount: Number(row.pending_amount || 0),
        lastVisit: row.last_visit || row.created_at,
        preferredServices: row.preferred_services || [],
        notes: row.notes || '',
        photo: row.photo || '',
        createdAt: row.created_at,
        shopId: row.shop_id == null ? undefined : String(row.shop_id),
      }));

      if(request!==loadVersion.current||getActiveShopIdSync()!==activeShopId)return;
      setCustomers(fetched);
    } catch (error) {
      reportPersistenceError('customers.load', error);
    }
  }, [activeShopId]);

  useEffect(() => {
    void loadCustomers();

    if (!isSupabaseConfigured || !supabase) return;

    // Supabase Realtime channel subscription for instant live customer visibility
    const channel = supabase
      .channel('saloniq_customers_realtime')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'customers',
        },
        () => { void loadCustomers(); }
      )
      .subscribe();

    const handleCustomerRegistered = () => {
      void loadCustomers();
    };
    window.addEventListener('saloniq_customer_registered', handleCustomerRegistered);

    return () => {
      window.removeEventListener('saloniq_customer_registered', handleCustomerRegistered);
      if (channel) {
        void supabase.removeChannel(channel);
      }
    };
  }, [loadCustomers]);

  const addCustomer = async (customerData: Omit<Customer, 'id' | 'visitCount' | 'totalSpent' | 'lastVisit'> & { visitCount?: number; totalSpent?: number; shopId?: string }): Promise<Customer> => {
    requireSalonCloudinaryUrl(customerData.photo || '', 'Customer photo');
    if (!isSupabaseConfigured || !supabase) throw new Error('Database connection is unavailable.');
    const effectiveShopId = isManagerShopLocked() ? String(activeShopId) : (customerData.shopId || String(activeShopId));
    const cleanPhone = customerData.phone.replace(/\D/g, '');
    const { data: remoteExisting, error: lookupError } = await supabase.from('customers')
      .select('id, name, email, gender, dob, visit_count, total_spent, pending_amount, last_visit, preferred_services, notes, photo, created_at')
      .eq('shop_id', Number(effectiveShopId)).eq('phone', customerData.phone).maybeSingle();
    if (lookupError) throw lookupError;
    const cachedExisting = customers.find(c => String(c.shopId) === effectiveShopId && c.phone.replace(/\D/g, '') === cleanPhone);
    const existing: Customer | undefined = remoteExisting ? {
      id: remoteExisting.id, name: remoteExisting.name, phone: customerData.phone,
      email: remoteExisting.email || '', gender: remoteExisting.gender || 'female', dob: remoteExisting.dob,
      visitCount: Number(remoteExisting.visit_count || 0), totalSpent: Number(remoteExisting.total_spent || 0),
      pendingAmount: Number(remoteExisting.pending_amount || 0), lastVisit: remoteExisting.last_visit || '',
      preferredServices: remoteExisting.preferred_services || [], notes: remoteExisting.notes || '',
      photo: remoteExisting.photo || '', createdAt: remoteExisting.created_at, shopId: effectiveShopId,
    } : cachedExisting;
    const saved: Customer = {
      id: existing?.id || createId(), name: customerData.name || existing?.name || '', phone: customerData.phone,
      email: customerData.email || existing?.email || '', gender: customerData.gender || existing?.gender || 'female',
      dob: customerData.dob ?? existing?.dob, visitCount: (existing?.visitCount || 0) + (customerData.visitCount ?? 1),
      totalSpent: (existing?.totalSpent || 0) + (customerData.totalSpent || 0), pendingAmount: existing?.pendingAmount || 0,
      lastVisit: new Date().toISOString(), preferredServices: Array.from(new Set([...(existing?.preferredServices || []), ...(customerData.preferredServices || [])])),
      notes: customerData.notes || existing?.notes || '', photo: customerData.photo || existing?.photo || '',
      createdAt: existing?.createdAt || new Date().toISOString(), shopId: effectiveShopId,
    };
    const payload = {
      id: saved.id, shop_id: Number(effectiveShopId), name: saved.name, phone: saved.phone,
      email: saved.email || null, gender: saved.gender, dob: saved.dob || null, visit_count: saved.visitCount,
      total_spent: saved.totalSpent, pending_amount: saved.pendingAmount, last_visit: saved.lastVisit,
      preferred_services: saved.preferredServices, notes: saved.notes || null, photo: saved.photo || null,
      updated_at: new Date().toISOString(),
    };
    // The legacy table has no (shop_id, phone) unique constraint. Confirm an
    // existing row by ID, or insert a new one, instead of using an invalid
    // ON CONFLICT target.
    const { data, error } = existing
      ? await supabase.from('customers').update(payload).eq('id', existing.id).eq('shop_id', Number(effectiveShopId)).select('id').single()
      : await supabase.from('customers').insert(payload).select('id').single();
    if (error || !data) {
      reportPersistenceError('customers.save', error || new Error('Customer save was not confirmed.'));
      throw error || new Error('Customer save was not confirmed.');
    }
    saved.id = data.id;
    setCustomers(prev => {
      const next = [saved, ...prev.filter(c => c.id !== saved.id && !(String(c.shopId) === effectiveShopId && c.phone.replace(/\D/g, '') === cleanPhone))];
      writeBrowserCache('saloniq_customers', JSON.stringify(next));
      return next;
    });
    return saved;
  };

  const updateCustomer = async (id: string, updates: Partial<Customer>): Promise<void> => {
    if (updates.photo !== undefined) requireSalonCloudinaryUrl(updates.photo, 'Customer photo');
    if (!isSupabaseConfigured || !supabase) throw new Error('Database connection is unavailable.');

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fields: Array<[keyof Customer, string]> = [
      ['name', 'name'], ['phone', 'phone'], ['email', 'email'], ['gender', 'gender'], ['visitCount', 'visit_count'],
      ['totalSpent', 'total_spent'], ['pendingAmount', 'pending_amount'], ['lastVisit', 'last_visit'],
      ['preferredServices', 'preferred_services'], ['notes', 'notes'], ['photo', 'photo'],
    ];
    fields.forEach(([source, target]) => { if (updates[source] !== undefined) payload[target] = updates[source]; });
    const { data, error } = await supabase.from('customers').update(payload).eq('id', id).eq('shop_id',activeShopId).select('id').single();
    if (error || !data) throw error || new Error('Customer update was not confirmed.');
    setCustomers(prev => {
      const updated = prev.map(customer => customer.id === id && Number(customer.shopId)===activeShopId ? { ...customer, ...updates, shopId:customer.shopId } : customer);
      writeBrowserCache('saloniq_customers', JSON.stringify(updated));
      return updated;
    });
  };

  const deleteCustomer = async (id: string): Promise<void> => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Database connection is unavailable.');
    const { data, error } = await supabase.from('customers').delete().eq('id', id).eq('shop_id',activeShopId).select('id').single();
    if (error || !data) throw error || new Error('Customer deletion was not confirmed.');
    setCustomers(prev => prev.filter(customer => customer.id !== id || Number(customer.shopId)!==activeShopId));
  };

  const addPendingAmount = async (idOrPhone: string, amount: number): Promise<void> => {
    if (!isSupabaseConfigured || !supabase) throw new Error('Database connection is unavailable.');
    const customer = customers.find(item => Number(item.shopId)===activeShopId && (item.id === idOrPhone || item.phone === idOrPhone));
    if (!customer) throw new Error('Customer was not found in this branch.');
    const pendingAmount = (customer.pendingAmount || 0) + amount;
    const { data, error } = await supabase.from('customers').update({ pending_amount: pendingAmount, updated_at: new Date().toISOString() }).eq('id', customer.id).eq('shop_id',activeShopId).select('id').single();
    if (error || !data) throw error || new Error('Pending amount update was not confirmed.');
    setCustomers(prev => prev.map(item => item.id === customer.id ? { ...item, pendingAmount } : item));
  };

  const checkDuplicateCustomer = async (
    phone?: string | null,
    email?: string | null,
    shopId?: string | number
  ): Promise<Customer | null> => {
    const isLocked = isManagerShopLocked();
    const targetShopId = isLocked ? activeShopId : Number(shopId || activeShopId);
    const cleanPhoneDigits = (phone || '').replace(/\D/g, '');
    const normPhone = cleanPhoneDigits.length >= 10 ? cleanPhoneDigits.slice(-10) : cleanPhoneDigits;
    const normEmail = (email || '').trim().toLowerCase();

    // 1. Check in-memory list first
    const inMemMatch = customers.find((c) => {
      if (Number(c.shopId) !== targetShopId) return false;
      const cPhoneDigits = (c.phone || '').replace(/\D/g, '');
      const cNormPhone = cPhoneDigits.length >= 10 ? cPhoneDigits.slice(-10) : cPhoneDigits;
      if (normPhone && cNormPhone && normPhone === cNormPhone) return true;
      if (normEmail && c.email && c.email.trim().toLowerCase() === normEmail) return true;
      return false;
    });

    if (inMemMatch) return inMemMatch;

    // 2. Query Supabase if configured
    if (isSupabaseConfigured && supabase && (normPhone || normEmail)) {
      try {
        let query = supabase
          .from('customers')
          .select('id, name, phone, email, gender, shop_id, visit_count, total_spent, pending_amount, last_visit, preferred_services, notes, photo, created_at')
          .eq('shop_id', targetShopId);

        const conditions: string[] = [];
        if (normPhone) {
          conditions.push(`phone.ilike.%${normPhone}%`);
        }
        if (normEmail) {
          conditions.push(`email.ilike.${normEmail}`);
        }

        if (conditions.length > 0) {
          query = query.or(conditions.join(','));
        }

        const { data, error } = await query.limit(1).maybeSingle();
        if (!error && data) {
          const row = data as CustomerRow;
          return {
            id: row.id,
            name: row.name,
            phone: row.phone,
            email: row.email || '',
            gender: row.gender || 'female',
            visitCount: row.visit_count || 0,
            totalSpent: Number(row.total_spent || 0),
            pendingAmount: Number(row.pending_amount || 0),
            lastVisit: row.last_visit || row.created_at,
            preferredServices: row.preferred_services || [],
            notes: row.notes || '',
            photo: row.photo || '',
            createdAt: row.created_at,
            shopId: String(row.shop_id || targetShopId),
          };
        }
      } catch (err) {
        reportPersistenceError('customers.checkDuplicate', err);
      }
    }

    return null;
  };

  const isLocked = isManagerShopLocked();
  // Dashboard metrics always follow the branch selector, including for admins.
  const branchCustomers = customers.filter(c => Number(c.shopId || 1) === activeShopId);
  const visibleCustomers = isLocked
    ? branchCustomers
    : customers;

  return (
    <CustomersContext.Provider value={{ customers: visibleCustomers, branchCustomers, addCustomer, updateCustomer, deleteCustomer, addPendingAmount, checkDuplicateCustomer, refreshCustomers: loadCustomers }}>
      {children}
    </CustomersContext.Provider>
  );
}

export function useCustomers() {
  const context = useContext(CustomersContext);
  if (context === undefined) {
    throw new Error('useCustomers must be used within a CustomersProvider');
  }
  return context;
}
