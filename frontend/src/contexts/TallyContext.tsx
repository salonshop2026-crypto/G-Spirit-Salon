import React, { createContext, useContext, useState, useEffect } from 'react';
import { PaymentStatus, TallyItem } from '@/data/mockData';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, getActiveShopId, getActiveShopIdSync, subscribeToActiveShop, reportPersistenceError, toDatabaseTime, toDisplayTime } from '@/services/salonDataService';

export type PaymentMethod = 'cash' | 'card' | 'upi';

interface TallyRow {
  id: string; entry_date: string; entry_time: string; customer_name: string;
  customer_phone?: string; staff_name?: string; services?: TallyItem['services'];
  total_cost?: number | string; payment_method: TallyItem['paymentMethod'];
  payment_status: TallyItem['paymentStatus']; payment_date?: string;
  upi_transaction_id?: string; shop_id?: string | number;
}

interface TallyContextType {
  tallyItems: TallyItem[];
  addTallyItem: (item: Omit<TallyItem, 'id' | 'paymentDate'>) => TallyItem;
  updatePaymentStatus: (id: string, status: PaymentStatus, upiTransactionId?: string) => void;
}

const TallyContext = createContext<TallyContextType | undefined>(undefined);

const initialTallyItems: TallyItem[] = [
  {
    id: 'tally-demo-1',
    date: new Date().toISOString().split('T')[0],
    time: '10:30 AM',
    customerName: 'Ananya Gupta',
    customerPhone: '+91 98765 43210',
    staffName: 'Priyanka Patil',
    services: [{ name: 'Basic Haircut', price: 200 }, { name: 'Hair Spa', price: 700 }],
    totalCost: 900,
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    paymentDate: new Date().toISOString().split('T')[0],
    shopId: '1',
  },
  {
    id: 'tally-demo-2',
    date: new Date().toISOString().split('T')[0],
    time: '11:15 AM',
    customerName: 'Rahul Varma',
    customerPhone: '+91 98765 43211',
    staffName: 'Deepak Verma',
    services: [{ name: 'Premium Haircut', price: 350 }, { name: 'De-Tan Treatment', price: 500 }],
    totalCost: 850,
    paymentMethod: 'card',
    paymentStatus: 'completed',
    paymentDate: new Date().toISOString().split('T')[0],
    shopId: '2',
  }
];

export const TallyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tallyItems, setTallyItems] = useState<TallyItem[]>(() => {
    const saved = localStorage.getItem('saloniq_tally');
    return saved ? JSON.parse(saved) : initialTallyItems;
  });
  const [activeShopId, setActiveShopIdState] = useState<number>(() => getActiveShopIdSync());

  useEffect(() => {
    return subscribeToActiveShop((newShopId) => {
      setActiveShopIdState(newShopId);
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    void (async () => {
      try {
        const { data, error } = await supabase.from('tally_items').select('*').eq('shop_id', activeShopId).order('created_at', { ascending: false });
        if (error) throw error;
        if (!active) return;
        const fetched = (data || []).map((row: TallyRow) => ({
          id: row.id, date: row.entry_date, time: toDisplayTime(row.entry_time), customerName: row.customer_name,
          customerPhone: row.customer_phone || '', staffName: row.staff_name || '', services: row.services || [],
          totalCost: Number(row.total_cost || 0), paymentMethod: row.payment_method, paymentStatus: row.payment_status,
          paymentDate: row.payment_date || '', upiTransactionId: row.upi_transaction_id || undefined,
          shopId: row.shop_id ? String(row.shop_id) : String(activeShopId),
        }));
        setTallyItems(fetched);
        localStorage.setItem('saloniq_tally', JSON.stringify(fetched));
      } catch (error) {
        reportPersistenceError('tally.load', error);
      }
    })();
    return () => { active = false; };
  }, [activeShopId]);

  const addTallyItem = (item: Omit<TallyItem, 'id' | 'paymentDate'>): TallyItem => {
    const newItem: TallyItem = {
      id: createId(),
      paymentDate: new Date().toISOString(),
      shopId: String(activeShopId),
      ...item,
      paymentStatus: item.paymentStatus || 'pending',
    };

    setTallyItems(prev => [...prev, newItem]);
    void (async () => {
      try {
        const shopId = await getActiveShopId();
        const { error } = await supabase.from('tally_items').insert({
          id: newItem.id, shop_id: shopId, entry_date: newItem.date, entry_time: toDatabaseTime(newItem.time),
          customer_name: newItem.customerName, customer_phone: newItem.customerPhone || null, staff_name: newItem.staffName || null,
          services: newItem.services, total_cost: newItem.totalCost, payment_method: newItem.paymentMethod,
          payment_status: newItem.paymentStatus, payment_date: newItem.paymentDate || null,
          upi_transaction_id: newItem.upiTransactionId || null,
        });
        if (error) throw error;
      } catch (error) {
        reportPersistenceError('tally.add', error);
        setTallyItems(prev => prev.filter(entry => entry.id !== newItem.id));
      }
    })();
    return newItem;
  };

  const updatePaymentStatus = (id: string, status: PaymentStatus, upiTransactionId?: string) => {
    setTallyItems(prev =>
      prev.map(item =>
        item.id === id
          ? { ...item, paymentStatus: status, upiTransactionId: upiTransactionId || item.upiTransactionId }
          : item
      )
    );
    if (isSupabaseConfigured && supabase) {
      void supabase.from('tally_items').update({
        payment_status: status, upi_transaction_id: upiTransactionId || null,
        payment_date: status === 'completed' ? new Date().toISOString().split('T')[0] : null,
        updated_at: new Date().toISOString(),
      }).eq('id', id).then(({ error }) => {
        if (error) reportPersistenceError('tally.update', error);
      });
    }
  };

  const filteredTallyItems = tallyItems.filter(item => Number(item.shopId || 1) === activeShopId);

  return (
    <TallyContext.Provider value={{ tallyItems: filteredTallyItems, addTallyItem, updatePaymentStatus }}>
      {children}
    </TallyContext.Provider>
  );
};

export const useTally = () => {
  const context = useContext(TallyContext);
  if (context === undefined) {
    throw new Error('useTally must be used within a TallyProvider');
  }
  return context;
};
