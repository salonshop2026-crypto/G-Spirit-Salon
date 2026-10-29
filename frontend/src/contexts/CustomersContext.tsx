import { createContext, useContext, useState, ReactNode, useEffect, useCallback } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, getActiveShopId, getActiveShopIdSync, isManagerShopLocked, subscribeToActiveShop, reportPersistenceError } from '@/services/salonDataService';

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
  addCustomer: (customer: Omit<Customer, 'id' | 'visitCount' | 'totalSpent' | 'lastVisit'> & { visitCount?: number; totalSpent?: number; shopId?: string }) => Customer;
  updateCustomer: (id: string, updates: Partial<Customer>) => void;
  deleteCustomer: (id: string) => void;
  addPendingAmount: (idOrPhone: string, amount: number) => void;
  checkDuplicateCustomer: (phone?: string | null, email?: string | null, shopId?: string | number) => Promise<Customer | null>;
  refreshCustomers: () => Promise<void>;
}

const CustomersContext = createContext<CustomersContextType | undefined>(undefined);

export function CustomersProvider({ children }: { children: ReactNode }) {
  const [customers, setCustomers] = useState<Customer[]>(() => []);
  const [activeShopId, setActiveShopIdState] = useState<number>(() => getActiveShopIdSync());

  useEffect(() => {
    return subscribeToActiveShop((newId) => {
      setActiveShopIdState(newId);
    });
  }, []);

  const loadCustomers = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const isLocked = isManagerShopLocked();
      // If locked (Manager or Staff), query only that shop; if Admin/unlocked, query across all shops!
      let query = supabase.from('customers').select('*');
      if (isLocked) {
        query = query.eq('shop_id', activeShopId);
      }
      const { data, error } = await query.order('created_at', { ascending: false });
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
        shopId: row.shop_id ? String(row.shop_id) : String(activeShopId),
      }));

      setCustomers(prev => {
        const fetchedIds = new Set(fetched.map(c => String(c.id)));
        const fetchedPhones = new Set(fetched.map(c => (c.phone || '').replace(/\D/g, '').slice(-10)).filter(Boolean));
        const fetchedEmails = new Set(fetched.map(c => (c.email || '').trim().toLowerCase()).filter(Boolean));

        const nonCollidingPrev = prev.filter(c => {
          if (fetchedIds.has(String(c.id))) return false;
          const pPhone = (c.phone || '').replace(/\D/g, '').slice(-10);
          if (pPhone && fetchedPhones.has(pPhone)) return false;
          const pEmail = (c.email || '').trim().toLowerCase();
          if (pEmail && fetchedEmails.has(pEmail)) return false;
          return true;
        });

        const combined = [...fetched, ...nonCollidingPrev];
        try {
          localStorage.setItem('saloniq_customers', JSON.stringify(combined));
        } catch {
          // ignore
        }
        return combined;
      });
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
        (payload) => {
          if (payload.eventType === 'INSERT') {
            const row = payload.new as CustomerRow;
            const newCust: Customer = {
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
              shopId: row.shop_id ? String(row.shop_id) : String(activeShopId),
            };
            setCustomers(prev => {
              const cleanPhone = (newCust.phone || '').replace(/\D/g, '').slice(-10);
              const cleanEmail = (newCust.email || '').trim().toLowerCase();
              const filtered = prev.filter(c => {
                if (c.id === newCust.id) return false;
                const cPhone = (c.phone || '').replace(/\D/g, '').slice(-10);
                if (cleanPhone && cPhone === cleanPhone) return false;
                const cEmail = (c.email || '').trim().toLowerCase();
                if (cleanEmail && cEmail === cleanEmail) return false;
                return true;
              });
              const next = [newCust, ...filtered];
              try {
                localStorage.setItem('saloniq_customers', JSON.stringify(next));
              } catch {
                // ignore
              }
              return next;
            });
          } else if (payload.eventType === 'UPDATE') {
            const row = payload.new as CustomerRow;
            setCustomers(prev => {
              const next = prev.map(c => {
                if (c.id === row.id) {
                  return {
                    ...c,
                    name: row.name || c.name,
                    phone: row.phone || c.phone,
                    email: row.email || c.email,
                    gender: (row.gender === 'male' || row.gender === 'female' ? row.gender : c.gender) as Customer['gender'],
                    dob: row.dob !== undefined ? (row.dob || null) : c.dob,
                    visitCount: row.visit_count !== undefined ? row.visit_count : c.visitCount,
                    totalSpent: row.total_spent !== undefined ? Number(row.total_spent) : c.totalSpent,
                    pendingAmount: row.pending_amount !== undefined ? Number(row.pending_amount) : c.pendingAmount,
                    lastVisit: row.last_visit || c.lastVisit,
                    preferredServices: row.preferred_services || c.preferredServices,
                    notes: row.notes !== undefined ? row.notes : c.notes,
                    shopId: row.shop_id ? String(row.shop_id) : c.shopId,
                  };
                }
                return c;
              });
              try {
                localStorage.setItem('saloniq_customers', JSON.stringify(next));
              } catch {
                // ignore
              }
              return next;
            });
          } else if (payload.eventType === 'DELETE') {
            const oldId = payload.old && 'id' in payload.old ? (payload.old as { id: string }).id : null;
            if (oldId) {
              setCustomers(prev => {
                const next = prev.filter(c => c.id !== oldId);
                try {
                  localStorage.setItem('saloniq_customers', JSON.stringify(next));
                } catch {
                  // ignore
                }
                return next;
              });
            }
          }
        }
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

  const addCustomer = (customerData: Omit<Customer, 'id' | 'visitCount' | 'totalSpent' | 'lastVisit'> & { visitCount?: number; totalSpent?: number; shopId?: string }) => {
    let resultCustomer: Customer;
    const isLocked = isManagerShopLocked();
    const effectiveShopId = isLocked ? String(activeShopId) : (customerData.shopId || String(activeShopId));

    setCustomers(prev => {
      const cleanPhone = (customerData.phone || '').replace(/\D/g, '');
      const existingIdx = prev.findIndex(c => {
        if (!c.phone || !customerData.phone) return false;
        const cClean = c.phone.replace(/\D/g, '');
        return cClean === cleanPhone || c.phone === customerData.phone;
      });

      let updatedList: Customer[];
      if (existingIdx !== -1) {
        const existing = prev[existingIdx];
        const updated: Customer = {
          ...existing,
          name: customerData.name || existing.name,
          email: customerData.email || existing.email,
          gender: customerData.gender || existing.gender,
          photo: customerData.photo || existing.photo,
          preferredServices: customerData.preferredServices?.length ? Array.from(new Set([...existing.preferredServices, ...customerData.preferredServices])) : existing.preferredServices,
          notes: customerData.notes ? (existing.notes && !existing.notes.includes(customerData.notes) ? `${existing.notes} | ${customerData.notes}` : customerData.notes) : existing.notes,
          totalSpent: existing.totalSpent + (customerData.totalSpent || 0),
          visitCount: existing.visitCount + (customerData.visitCount !== undefined ? customerData.visitCount : 1),
          lastVisit: new Date().toISOString()
        };
        resultCustomer = updated;
        const copy = [...prev];
        copy[existingIdx] = updated;
        updatedList = copy;
      } else {
        const newCustomer: Customer = {
          id: createId(),
          name: customerData.name,
          phone: customerData.phone,
          email: customerData.email || '',
          gender: customerData.gender || 'female',
          visitCount: customerData.visitCount !== undefined ? customerData.visitCount : 1,
          totalSpent: customerData.totalSpent || 0,
          pendingAmount: 0,
          lastVisit: new Date().toISOString(),
          preferredServices: customerData.preferredServices || [],
          notes: customerData.notes || '',
          photo: customerData.photo || 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754368/saloniq/public/general/gen_1534528741775-5.jpg',
          shopId: effectiveShopId
        };
        resultCustomer = newCustomer;
        updatedList = [newCustomer, ...prev];
      }
      localStorage.setItem('saloniq_customers', JSON.stringify(updatedList));
      return updatedList;
    });

    if (!isSupabaseConfigured || !supabase) return resultCustomer!;

    const persistedCustomer = resultCustomer!;
    void (async () => {
      try {
        const shopId = isLocked ? activeShopId : Number(persistedCustomer.shopId || activeShopId);
        const payload = {
          id: persistedCustomer.id, shop_id: shopId, name: persistedCustomer.name, phone: persistedCustomer.phone,
          email: persistedCustomer.email || null, gender: persistedCustomer.gender, visit_count: persistedCustomer.visitCount,
          total_spent: persistedCustomer.totalSpent, pending_amount: persistedCustomer.pendingAmount || 0,
          last_visit: persistedCustomer.lastVisit, preferred_services: persistedCustomer.preferredServices,
          notes: persistedCustomer.notes || null, photo: persistedCustomer.photo || null, updated_at: new Date().toISOString(),
        };
        const { error } = await supabase.from('customers').upsert(payload, { onConflict: 'shop_id,phone' });
        if (error) throw error;
      } catch (error) {
        reportPersistenceError('customers.save', error);
      }
    })();
    return resultCustomer!;
  };

  const updateCustomer = (id: string, updates: Partial<Customer>) => {
    setCustomers(prev => {
      const updated = prev.map(customer => customer.id === id ? { ...customer, ...updates } : customer);
      localStorage.setItem('saloniq_customers', JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured || !supabase) return;

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fields: Array<[keyof Customer, string]> = [
      ['name', 'name'], ['phone', 'phone'], ['email', 'email'], ['gender', 'gender'], ['visitCount', 'visit_count'],
      ['totalSpent', 'total_spent'], ['pendingAmount', 'pending_amount'], ['lastVisit', 'last_visit'],
      ['preferredServices', 'preferred_services'], ['notes', 'notes'], ['photo', 'photo'],
    ];
    fields.forEach(([source, target]) => { if (updates[source] !== undefined) payload[target] = updates[source]; });
    if (isSupabaseConfigured && supabase) {
      void supabase.from('customers').update(payload).eq('id', id).then(({ error }) => {
        if (error) reportPersistenceError('customers.update', error);
      });
    }
  };

  const deleteCustomer = (id: string) => {
    setCustomers(prev => prev.filter(customer => customer.id !== id));
    if (isSupabaseConfigured && supabase) {
      void supabase.from('customers').delete().eq('id', id).then(({ error }) => {
        if (error) reportPersistenceError('customers.delete', error);
      });
    }
  };

  const addPendingAmount = (idOrPhone: string, amount: number) => {
    setCustomers(prev =>
      prev.map(customer => {
        if (customer.id === idOrPhone || customer.phone === idOrPhone) {
          const currentPending = customer.pendingAmount || 0;
          return { ...customer, pendingAmount: currentPending + amount };
        }
        return customer;
      })
    );
    const customer = customers.find(item => item.id === idOrPhone || item.phone === idOrPhone);
    if (customer && isSupabaseConfigured && supabase) {
      void supabase.from('customers').update({ pending_amount: (customer.pendingAmount || 0) + amount, updated_at: new Date().toISOString() }).eq('id', customer.id).then(({ error }) => {
        if (error) reportPersistenceError('customers.pending', error);
      });
    }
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
      if (Number(c.shopId || 1) !== targetShopId) return false;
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
