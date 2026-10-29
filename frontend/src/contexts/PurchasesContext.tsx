import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, getActiveShopIdSync, subscribeToActiveShop, reportPersistenceError } from '@/services/salonDataService';

export interface PurchaseItem {
  id: string;
  productName: string;
  quantity: number;
  rate: number;
  amount: number;
}

export interface PurchasePayment {
  id: string;
  date: string;
  amount: number;
  method: string;
  notes?: string;
}

export type PaymentStatus = 'Paid' | 'Partially Paid' | 'Pending';

export interface Purchase {
  id: string;
  shopId?: number;
  invoiceNumber: string;
  supplierName: string;
  supplierPhone: string;
  supplierEmail?: string;
  supplierAddress?: string;
  purchaseDate: string; // YYYY-MM-DD
  items: PurchaseItem[];
  totalAmount: number;
  paidAmount: number;
  balanceAmount: number;
  paymentStatus: PaymentStatus;
  paymentMode: string;
  paymentHistory: PurchasePayment[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
  inventoryReceivedAt?: string;
}

interface PurchaseRow {
  id: string; invoice_number: string; supplier_name: string; supplier_phone?: string;
  supplier_email?: string; supplier_address?: string; purchase_date: string;
  items?: PurchaseItem[]; total_amount?: number | string; paid_amount?: number | string;
  balance_amount?: number | string; payment_status?: PaymentStatus; payment_mode?: string;
  payment_history?: PurchasePayment[]; notes?: string; inventory_received_at?: string; created_at?: string; updated_at?: string;
}

export interface PurchasesContextType {
  purchases: Purchase[];
  addPurchase: (data: Omit<Purchase, 'id' | 'createdAt' | 'updatedAt' | 'balanceAmount' | 'paymentStatus'>) => Promise<Purchase>;
  updatePurchase: (id: string, updates: Partial<Omit<Purchase, 'id' | 'createdAt'>>) => Promise<void>;
  recordPayment: (purchaseId: string, paymentAmount: number, method: string, notes?: string) => Promise<void>;
  deletePurchase: (id: string) => Promise<void>;
}

const PurchasesContext = createContext<PurchasesContextType | undefined>(undefined);


export const PurchasesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [purchases, setPurchases] = useState<Purchase[]>(() => []);
  const [activeShopId, setActiveShopId] = useState(getActiveShopIdSync);

  useEffect(() => subscribeToActiveShop(shopId => {
    setPurchases([]);
    setActiveShopId(shopId);
  }), []);

  // Sync to localStorage whenever purchases state changes
  useEffect(() => {
    try {
      localStorage.setItem('saloniq_purchases', JSON.stringify(purchases));
    } catch (e) {
      console.error('Failed to save purchases to localStorage', e);
    }
  }, [purchases]);

  // Load from Supabase on mount if available
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadPurchases = async () => {
      try {
        const shopId = activeShopId;
        const { data, error } = await supabase
          .from('purchases')
          .select('*')
          .eq('shop_id', shopId)
          .order('purchase_date', { ascending: false });

        if (error) throw error;
        if (!active) return;

        const mapped: Purchase[] = (data || []).map((row: PurchaseRow) => ({
          id: row.id,
          shopId,
          invoiceNumber: row.invoice_number,
          supplierName: row.supplier_name,
          supplierPhone: row.supplier_phone || '',
          supplierEmail: row.supplier_email || '',
          supplierAddress: row.supplier_address || '',
          purchaseDate: row.purchase_date,
          items: Array.isArray(row.items) ? row.items : [],
          totalAmount: Number(row.total_amount || 0),
          paidAmount: Number(row.paid_amount || 0),
          balanceAmount: Number(row.balance_amount || 0),
          paymentStatus: row.payment_status || 'Pending',
          paymentMode: row.payment_mode || 'Cash',
          paymentHistory: Array.isArray(row.payment_history) ? row.payment_history : [],
          notes: row.notes || '',
          inventoryReceivedAt: row.inventory_received_at || undefined,
          createdAt: row.created_at || new Date().toISOString(),
          updatedAt: row.updated_at || new Date().toISOString()
        }));

        setPurchases(mapped);
      } catch (error) {
        reportPersistenceError('purchases.load', error);
      }
    };

    void loadPurchases();
    return () => { active = false; };
  }, [activeShopId]);

  const calculateStatus = (total: number, paid: number): PaymentStatus => {
    if (paid >= total && total > 0) return 'Paid';
    if (paid > 0 && paid < total) return 'Partially Paid';
    return 'Pending';
  };

  const addPurchase = async (
    data: Omit<Purchase, 'id' | 'createdAt' | 'updatedAt' | 'balanceAmount' | 'paymentStatus'>
  ): Promise<Purchase> => {
    const id = createId();
    const now = new Date().toISOString();
    const balance = Math.max(0, data.totalAmount - data.paidAmount);
    const status = calculateStatus(data.totalAmount, data.paidAmount);

    const initialHistory: PurchasePayment[] = data.paidAmount > 0 ? [
      {
        id: createId(),
        date: data.purchaseDate,
        amount: data.paidAmount,
        method: data.paymentMode || 'Cash',
        notes: 'Initial payment recorded during purchase entry'
      }
    ] : [];

    const newPurchase: Purchase = {
      ...data,
      id,
      shopId: activeShopId,
      balanceAmount: balance,
      paymentStatus: status,
      paymentHistory: data.paymentHistory && data.paymentHistory.length > 0 ? data.paymentHistory : initialHistory,
      createdAt: now,
      updatedAt: now
    };

    // Confirm the purchase was saved before the page receives its inventory.
    if (isSupabaseConfigured && supabase) {
      await (async () => {
        try {
          const shopId = activeShopId;
          const { error } = await supabase.from('purchases').insert({
            id: newPurchase.id,
            shop_id: shopId,
            invoice_number: newPurchase.invoiceNumber,
            supplier_name: newPurchase.supplierName,
            supplier_phone: newPurchase.supplierPhone,
            supplier_email: newPurchase.supplierEmail || null,
            supplier_address: newPurchase.supplierAddress || null,
            purchase_date: newPurchase.purchaseDate,
            items: newPurchase.items,
            total_amount: newPurchase.totalAmount,
            paid_amount: newPurchase.paidAmount,
            balance_amount: newPurchase.balanceAmount,
            payment_status: newPurchase.paymentStatus,
            payment_mode: newPurchase.paymentMode,
            payment_history: newPurchase.paymentHistory,
            notes: newPurchase.notes || null,
            inventory_received_at: newPurchase.inventoryReceivedAt || null
          });
          if (error) throw error;
        } catch (err) {
          reportPersistenceError('purchases.add', err);
          throw err;
        }
      })();
    }

    if (getActiveShopIdSync() === activeShopId) setPurchases(prev => [newPurchase, ...prev]);
    return newPurchase;
  };

  const updatePurchase = async (id: string, updates: Partial<Omit<Purchase, 'id' | 'createdAt'>>) => {
    const now = new Date().toISOString();

    setPurchases(prev => prev.map(p => {
      if (p.id !== id) return p;

      const mergedTotal = updates.totalAmount !== undefined ? updates.totalAmount : p.totalAmount;
      const mergedPaid = updates.paidAmount !== undefined ? updates.paidAmount : p.paidAmount;
      const balance = Math.max(0, mergedTotal - mergedPaid);
      const status = calculateStatus(mergedTotal, mergedPaid);

      return {
        ...p,
        ...updates,
        totalAmount: mergedTotal,
        paidAmount: mergedPaid,
        balanceAmount: balance,
        paymentStatus: updates.paymentStatus || status,
        updatedAt: now
      };
    }));

    if (isSupabaseConfigured && supabase) {
      await (async () => {
        try {
          const current = purchases.find(p => p.id === id);
          if (!current) return;
          const mergedTotal = updates.totalAmount !== undefined ? updates.totalAmount : current.totalAmount;
          const mergedPaid = updates.paidAmount !== undefined ? updates.paidAmount : current.paidAmount;
          const balance = Math.max(0, mergedTotal - mergedPaid);
          const status = calculateStatus(mergedTotal, mergedPaid);

          const { error } = await supabase.from('purchases').update({
            invoice_number: updates.invoiceNumber || current.invoiceNumber,
            supplier_name: updates.supplierName || current.supplierName,
            supplier_phone: updates.supplierPhone !== undefined ? updates.supplierPhone : current.supplierPhone,
            supplier_email: updates.supplierEmail !== undefined ? updates.supplierEmail : current.supplierEmail,
            supplier_address: updates.supplierAddress !== undefined ? updates.supplierAddress : current.supplierAddress,
            purchase_date: updates.purchaseDate || current.purchaseDate,
            items: updates.items || current.items,
            total_amount: mergedTotal,
            paid_amount: mergedPaid,
            balance_amount: balance,
            payment_status: updates.paymentStatus || status,
            payment_mode: updates.paymentMode || current.paymentMode,
            payment_history: updates.paymentHistory || current.paymentHistory,
            notes: updates.notes !== undefined ? updates.notes : current.notes,
            inventory_received_at: updates.inventoryReceivedAt !== undefined ? updates.inventoryReceivedAt : current.inventoryReceivedAt || null,
            updated_at: now
          }).eq('id', id).eq('shop_id', activeShopId);

          if (error) throw error;
        } catch (err) {
          reportPersistenceError('purchases.update', err);
          throw err;
        }
      })();
    }
  };

  const recordPayment = async (
    purchaseId: string, 
    paymentAmount: number, 
    method: string, 
    notes?: string
  ) => {
    const target = purchases.find(p => p.id === purchaseId);
    if (!target) return;

    const newPayment: PurchasePayment = {
      id: createId(),
      date: new Date().toISOString().split('T')[0],
      amount: paymentAmount,
      method,
      notes: notes || 'Purchase payment recorded'
    };

    const newPaidTotal = target.paidAmount + paymentAmount;
    const newBalance = Math.max(0, target.totalAmount - newPaidTotal);
    const newStatus = calculateStatus(target.totalAmount, newPaidTotal);
    const updatedHistory = [...(target.paymentHistory || []), newPayment];

    await updatePurchase(purchaseId, {
      paidAmount: newPaidTotal,
      balanceAmount: newBalance,
      paymentStatus: newStatus,
      paymentMode: method,
      paymentHistory: updatedHistory
    });
  };

  const deletePurchase = async (id: string) => {
    setPurchases(prev => prev.filter(p => p.id !== id));

    if (isSupabaseConfigured && supabase) {
      await (async () => {
        try {
          const { error } = await supabase.from('purchases').delete().eq('id', id).eq('shop_id', activeShopId);
          if (error) throw error;
        } catch (err) {
          reportPersistenceError('purchases.delete', err);
          throw err;
        }
      })();
    }
  };

  return (
    <PurchasesContext.Provider value={{
      purchases: purchases.filter(purchase => purchase.shopId === activeShopId),
      addPurchase,
      updatePurchase,
      recordPayment,
      deletePurchase
    }}>
      {children}
    </PurchasesContext.Provider>
  );
};

export const usePurchases = () => {
  const context = useContext(PurchasesContext);
  if (!context) {
    throw new Error('usePurchases must be used within a PurchasesProvider');
  }
  return context;
};
