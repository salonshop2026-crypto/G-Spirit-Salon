import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, getActiveShopId, reportPersistenceError } from '@/services/salonDataService';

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

const initialSamplePurchases: Purchase[] = [
  {
    id: 'purch-1',
    invoiceNumber: 'INV-2026-104',
    supplierName: "L'Oréal Professional India",
    supplierPhone: '+91 98201 12345',
    supplierEmail: 'orders@lorealpro.in',
    supplierAddress: 'Bhiwandi Warehouse Complex, Mumbai, MH',
    purchaseDate: '2026-10-14',
    items: [
      { id: 'item-1', productName: 'Inoa Ammonia-Free Hair Color (Rich Brown)', quantity: 20, rate: 550, amount: 11000 },
      { id: 'item-2', productName: 'Mythic Hair Nourishing Oil 100ml', quantity: 10, rate: 750, amount: 7500 }
    ],
    totalAmount: 18500,
    paidAmount: 18500,
    balanceAmount: 0,
    paymentStatus: 'Paid',
    paymentMode: 'Bank Transfer',
    paymentHistory: [
      { id: 'pay-1', date: '2026-10-14', amount: 18500, method: 'Bank Transfer', notes: 'Full invoice cleared via RTGS' }
    ],
    notes: 'Monthly salon color bar restock',
    createdAt: '2026-10-14T10:30:00Z',
    updatedAt: '2026-10-14T10:30:00Z'
  },
  {
    id: 'purch-2',
    invoiceNumber: 'INV-2026-103',
    supplierName: 'Matrix Beauty Supplies',
    supplierPhone: '+91 98902 67890',
    supplierEmail: 'contact@matrixsupplies.in',
    supplierAddress: 'Swargate Commercial Plaza, Pune, MH',
    purchaseDate: '2026-10-08',
    items: [
      { id: 'item-3', productName: 'Opti.Sculpt Straightening Kit Pro', quantity: 8, rate: 1100, amount: 8800 },
      { id: 'item-4', productName: 'Biolage Hydrasource Shampoo 1000ml', quantity: 10, rate: 400, amount: 4000 }
    ],
    totalAmount: 12800,
    paidAmount: 8000,
    balanceAmount: 4800,
    paymentStatus: 'Partially Paid',
    paymentMode: 'UPI',
    paymentHistory: [
      { id: 'pay-2', date: '2026-10-08', amount: 8000, method: 'UPI', notes: 'Initial 60% payment on delivery' }
    ],
    notes: 'Balance due by 25th Oct',
    createdAt: '2026-10-08T14:15:00Z',
    updatedAt: '2026-10-08T14:15:00Z'
  },
  {
    id: 'purch-3',
    invoiceNumber: 'INV-2026-102',
    supplierName: 'Lotus Herbals Professional',
    supplierPhone: '+91 97654 32100',
    supplierEmail: 'sales@lotusherbals.com',
    supplierAddress: 'Shivajinagar Agency Hub, Pune, MH',
    purchaseDate: '2026-10-02',
    items: [
      { id: 'item-5', productName: 'Radiant Pearl Facial Glow Kit (6 Sessions)', quantity: 6, rate: 950, amount: 5700 },
      { id: 'item-6', productName: 'Phyto-Rx De-Tan Professional Pack 500g', quantity: 5, rate: 740, amount: 3700 }
    ],
    totalAmount: 9400,
    paidAmount: 0,
    balanceAmount: 9400,
    paymentStatus: 'Pending',
    paymentMode: 'Pending',
    paymentHistory: [],
    notes: 'Credit terms: Net 30 days',
    createdAt: '2026-10-02T11:00:00Z',
    updatedAt: '2026-10-02T11:00:00Z'
  },
  {
    id: 'purch-4',
    invoiceNumber: 'INV-2026-091',
    supplierName: 'Schwarzkopf Professional',
    supplierPhone: '+91 98190 55443',
    supplierEmail: 'orders@schwarzkopf-dist.in',
    supplierAddress: 'Andheri East Industrial Estate, Mumbai, MH',
    purchaseDate: '2026-09-22',
    items: [
      { id: 'item-7', productName: 'Bonacure Peptide Repair Spa Cream 750ml', quantity: 12, rate: 1200, amount: 14400 },
      { id: 'item-8', productName: 'Igora Royal Color Developer 1000ml', quantity: 16, rate: 600, amount: 9600 }
    ],
    totalAmount: 24000,
    paidAmount: 24000,
    balanceAmount: 0,
    paymentStatus: 'Paid',
    paymentMode: 'Card',
    paymentHistory: [
      { id: 'pay-3', date: '2026-09-22', amount: 24000, method: 'Card', notes: 'Paid in full on delivery' }
    ],
    notes: 'Festival season hair spa inventory restock',
    createdAt: '2026-09-22T09:40:00Z',
    updatedAt: '2026-09-22T09:40:00Z'
  },
  {
    id: 'purch-5',
    invoiceNumber: 'INV-2026-085',
    supplierName: 'Elite Salon Equipment & Disposables',
    supplierPhone: '+91 99220 88776',
    supplierEmail: 'info@elitesalontools.com',
    supplierAddress: 'Camp Cantonment Market, Pune, MH',
    purchaseDate: '2026-08-15',
    items: [
      { id: 'item-9', productName: 'Premium Disposable Towels (Pack of 100)', quantity: 20, rate: 360, amount: 7200 },
      { id: 'item-10', productName: 'Waxing Strips & Wooden Spatula Combo', quantity: 40, rate: 200, amount: 8000 }
    ],
    totalAmount: 15200,
    paidAmount: 15200,
    balanceAmount: 0,
    paymentStatus: 'Paid',
    paymentMode: 'Cash',
    paymentHistory: [
      { id: 'pay-4', date: '2026-08-15', amount: 15200, method: 'Cash', notes: 'Cash on Delivery' }
    ],
    notes: 'Hygiene and disposable supplies batch',
    createdAt: '2026-08-15T16:20:00Z',
    updatedAt: '2026-08-15T16:20:00Z'
  }
];

export const PurchasesProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [purchases, setPurchases] = useState<Purchase[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_purchases');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Error reading saloniq_purchases from localStorage', e);
    }
    return initialSamplePurchases;
  });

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
        const shopId = await getActiveShopId();
        const { data, error } = await supabase
          .from('purchases')
          .select('*')
          .eq('shop_id', shopId)
          .order('purchase_date', { ascending: false });

        if (error) throw error;
        if (!active || !data || data.length === 0) return;

        const mapped: Purchase[] = data.map((row: PurchaseRow) => ({
          id: row.id,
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
  }, []);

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
      balanceAmount: balance,
      paymentStatus: status,
      paymentHistory: data.paymentHistory && data.paymentHistory.length > 0 ? data.paymentHistory : initialHistory,
      createdAt: now,
      updatedAt: now
    };

    setPurchases(prev => [newPurchase, ...prev]);

    // Async sync to Supabase
    if (isSupabaseConfigured && supabase) {
      void (async () => {
        try {
          const shopId = await getActiveShopId();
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
        }
      })();
    }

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
      void (async () => {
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
          }).eq('id', id);

          if (error) throw error;
        } catch (err) {
          reportPersistenceError('purchases.update', err);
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
      notes: notes || `Payment recorded by admin`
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
      void (async () => {
        try {
          const { error } = await supabase.from('purchases').delete().eq('id', id);
          if (error) throw error;
        } catch (err) {
          reportPersistenceError('purchases.delete', err);
        }
      })();
    }
  };

  return (
    <PurchasesContext.Provider value={{
      purchases,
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
