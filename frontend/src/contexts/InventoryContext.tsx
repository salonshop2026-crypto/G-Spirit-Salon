import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, getActiveShopId, getActiveShopIdSync, subscribeToActiveShop, isUuid, reportPersistenceError } from '@/services/salonDataService';
import { AppointmentMaterialUsage } from '@/contexts/AppointmentsContext';

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  brand: string;
  sku?: string;
  unit?: string;          // ml, g, pcs, bottle, tube, kit, etc.
  stock: number;          // Unopened / Available stock
  inUseStock: number;     // Currently opened & in-use at workstation
  minThreshold: number;   // Low stock threshold limit
  price: number;          // Unit selling price / MRP
  cost?: number;          // Unit purchase cost
  sellingPrice?: number;
  image: string;          // Image URL or Base64 data URL
  description?: string;
  supplier?: string;
  lastUpdated?: string;
  shopId?: string;
}

export interface InUseRecord {
  id: string;
  itemId: string;
  itemName: string;
  itemImage: string;
  quantity: number;
  assignedStation?: string;
  openedDate: string;
  notes?: string;
}

interface InventoryRow {
  id: string; name: string; category?: string; brand?: string; sku?: string; unit?: string;
  stock?: number | string; in_use_stock?: number | string; min_threshold?: number | string;
  price?: number | string; cost?: number | string; image?: string; description?: string;
  supplier?: string; updated_at?: string; shop_id?: string | number;
}

interface InventoryUsageRow {
  id: string; item_id: string; inventory_items?: { name?: string; image?: string };
  quantity?: number | string; assigned_station?: string; opened_date?: string; notes?: string;
}

export interface StockMovement {
  id: string;
  materialId: string;
  materialName: string;
  appointmentId?: string;
  type: 'appointment_usage' | 'usage_reversal' | 'purchase' | 'manual_adjustment';
  quantity: number; // positive = added/restored, negative = consumed
  unit: string;
  previousStock: number;
  newStock: number;
  recordedBy?: string;
  notes?: string;
  timestamp: string;
}

interface InventoryContextType {
  items: InventoryItem[];
  inUseRecords: InUseRecord[];
  stockMovements: StockMovement[];
  addItem: (item: Omit<InventoryItem, 'id' | 'inUseStock' | 'lastUpdated'>) => InventoryItem;
  updateItem: (id: string, updates: Partial<InventoryItem>) => void;
  deleteItem: (id: string) => void;
  moveToInUse: (itemId: string, qty: number, station?: string, notes?: string) => void;
  returnToStock: (recordId: string, qtyToReturn?: number) => void;
  markFinishedInUse: (recordId: string) => void;
  receivePurchaseItems: (lines: Array<{ productName: string; quantity: number; rate: number }>) => void;
  sendSupply: (targetShopId: number, lines: Array<{ itemId: string; quantity: number }>) => Promise<void>;
  recordAppointmentMaterialUsage: (
    appointmentId: string,
    selectedMaterials: Array<{ materialId: string; quantity: number }>,
    previousUsage?: AppointmentMaterialUsage[],
    recordedBy?: string
  ) => { success: boolean; materialsUsed: AppointmentMaterialUsage[]; error?: string };
  reverseAppointmentMaterialUsage: (
    appointmentId: string,
    materialsToReverse: AppointmentMaterialUsage[],
    recordedBy?: string
  ) => { success: boolean };
}

const InventoryContext = createContext<InventoryContextType | undefined>(undefined);

export const initialInventoryData: InventoryItem[] = [
  {
    id: '1',
    name: 'Professional Shampoo',
    category: 'Hair Care',
    brand: 'SalonPro',
    sku: 'SKU-SHP-1000',
    unit: 'ml',
    stock: 1000,
    inUseStock: 100,
    minThreshold: 200,
    price: 450,
    cost: 0.45,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754366/saloniq/public/general/gen_1556228578-0d85.jpg',
    description: 'Sulfate-free professional cleansing shampoo for all hair types',
    supplier: 'SalonPro Supplies',
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '2',
    name: 'Hydrating Hair Mask',
    category: 'Hair Care',
    brand: 'SalonPro',
    sku: 'SKU-MSK-500',
    unit: 'g',
    stock: 500,
    inUseStock: 50,
    minThreshold: 100,
    price: 650,
    cost: 1.30,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754378/saloniq/public/general/gen_1571781926291-c.jpg',
    description: 'Deep conditioning keratin mask for dry and damaged hair',
    supplier: 'SalonPro Supplies',
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '3',
    name: 'Anti-Aging Facial Serum',
    category: 'Skin Care',
    brand: 'BeautyLux',
    sku: 'SKU-SRM-100',
    unit: 'ml',
    stock: 100,
    inUseStock: 10,
    minThreshold: 20,
    price: 1250,
    cost: 12.50,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754380/saloniq/public/general/gen_1620916566398-3.jpg',
    description: 'Premium anti-aging serum with vitamin C, hyaluronic acid and retinol',
    supplier: 'BeautyLux Direct',
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '4',
    name: 'Nail Polish Set (Premium Gloss)',
    category: 'Nails',
    brand: 'ColorPop',
    sku: 'SKU-POL-005',
    unit: 'pcs',
    stock: 30,
    inUseStock: 4,
    minThreshold: 8,
    price: 350,
    cost: 35.00,
    image: 'https://images.unsplash.com/photo-1586706040906-c5250b9241e3?w=300&h=300&fit=crop',
    description: 'Set of high-gloss salon nail lacquer shades',
    supplier: 'ColorPop Cosmetics',
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '5',
    name: 'Organic Gentle Facial Cleanser',
    category: 'Skin Care',
    brand: 'GlowNat',
    sku: 'SKU-CLN-250',
    unit: 'ml',
    stock: 250,
    inUseStock: 25,
    minThreshold: 50,
    price: 890,
    cost: 3.56,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754400/saloniq/public/general/gen_1556228720-195a.jpg',
    description: 'Gentle organic face wash suitable for sensitive skin',
    supplier: 'GlowNat Organics',
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '6',
    name: 'Moroccan Argan Hair Oil',
    category: 'Hair Care',
    brand: 'MorocCare',
    sku: 'SKU-OIL-200',
    unit: 'ml',
    stock: 200,
    inUseStock: 20,
    minThreshold: 40,
    price: 950,
    cost: 4.75,
    image: 'https://images.unsplash.com/photo-1608248597261-833258657640?w=300&h=300&fit=crop',
    description: 'Pure cold-pressed argan oil serum for frizz control and radiant shine',
    supplier: 'MorocCare Distributors',
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '7',
    name: 'Inoa Ammonia-Free Hair Color',
    category: 'Color & Chemical',
    brand: "L'Oréal",
    sku: 'SKU-CLR-060',
    unit: 'g',
    stock: 400,
    inUseStock: 60,
    minThreshold: 80,
    price: 550,
    cost: 2.75,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754454/saloniq/public/general/gen_1527799820374-d.jpg',
    description: 'Permanent ammonia-free salon hair color cream',
    supplier: "L'Oréal Professional",
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '8',
    name: 'Hair Developer 20 Vol (6%)',
    category: 'Color & Chemical',
    brand: "L'Oréal",
    sku: 'SKU-DEV-1000',
    unit: 'ml',
    stock: 1000,
    inUseStock: 120,
    minThreshold: 200,
    price: 300,
    cost: 0.30,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754456/saloniq/public/general/gen_1560750588-7320.jpg',
    description: 'Cream developer for lift and color deposit',
    supplier: "L'Oréal Professional",
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '9',
    name: 'Bleach Powder Pro Blond',
    category: 'Color & Chemical',
    brand: 'Schwarzkopf',
    sku: 'SKU-BLC-500',
    unit: 'g',
    stock: 500,
    inUseStock: 50,
    minThreshold: 100,
    price: 750,
    cost: 1.50,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754458/saloniq/public/general/gen_1585751119414-e.jpg',
    description: 'High performance dust-free salon lightening powder',
    supplier: 'Schwarzkopf Pro',
    lastUpdated: new Date().toISOString().split('T')[0]
  },
  {
    id: '10',
    name: 'Disposable Towels & Capes (Kit)',
    category: 'Consumables & Tools',
    brand: 'SalonEssentials',
    sku: 'SKU-DSP-100',
    unit: 'pcs',
    stock: 100,
    inUseStock: 10,
    minThreshold: 20,
    price: 25,
    cost: 12.00,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754459/saloniq/public/general/gen_1584308666744-2.jpg',
    description: 'Hygienic single-use salon cape and absorbent towel combo',
    supplier: 'Elite Disposables',
    lastUpdated: new Date().toISOString().split('T')[0],
    shopId: '1'
  },
  {
    id: 'shop2-inv-1',
    name: 'Bandra Organic Argan Oil',
    category: 'Hair Care',
    brand: 'MoroccanPure',
    sku: 'SKU-ARG-200',
    unit: 'ml',
    stock: 250,
    inUseStock: 25,
    minThreshold: 50,
    price: 1200,
    cost: 450,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754461/saloniq/public/general/gen_1535585209827-a.jpg',
    description: '100% pure organic argan oil for deep nourishment',
    supplier: 'Bandra Salon Wholesale',
    lastUpdated: new Date().toISOString().split('T')[0],
    shopId: '2'
  },
  {
    id: 'shop2-inv-2',
    name: 'Herbal Scalp Treatment',
    category: 'Hair Care',
    brand: 'VedaCare',
    sku: 'SKU-VED-500',
    unit: 'ml',
    stock: 400,
    inUseStock: 40,
    minThreshold: 80,
    price: 850,
    cost: 320,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754463/saloniq/public/general/gen_1522337360788-8.jpg',
    description: 'Ayurvedic herbal treatment for scalp revitalisation',
    supplier: 'AyurCosmetics Mumbai',
    lastUpdated: new Date().toISOString().split('T')[0],
    shopId: '2'
  }
];

const initialInUseRecordsData: InUseRecord[] = [
  {
    id: 'rec-1',
    itemId: '1',
    itemName: 'Professional Shampoo',
    itemImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754366/saloniq/public/general/gen_1556228578-0d85.jpg',
    quantity: 100,
    assignedStation: 'Wash Station 1 & 2',
    openedDate: new Date().toISOString().split('T')[0],
    notes: 'In active use by hair stylists'
  },
  {
    id: 'rec-2',
    itemId: '2',
    itemName: 'Hydrating Hair Mask',
    itemImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754378/saloniq/public/general/gen_1571781926291-c.jpg',
    quantity: 50,
    assignedStation: 'Spa Section',
    openedDate: new Date().toISOString().split('T')[0],
    notes: 'Opened for deep hair treatment appointments'
  }
];

export const InventoryProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [activeShopId, setActiveShopId] = useState<number>(() => getActiveShopIdSync());

  useEffect(() => {
    return subscribeToActiveShop((nextShopId) => {
      setActiveShopId(nextShopId);
    });
  }, []);

  const [items, setItems] = useState<InventoryItem[]>(() => {
    // When Supabase is configured it is the source of truth. Showing cached or
    // seeded products here makes localhost look populated even though those
    // products do not exist on another browser or in production.
    if (isSupabaseConfigured) return [];
    try {
      const saved = localStorage.getItem('saloniq_inventory_items');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed to parse saloniq_inventory_items', e);
    }
    return initialInventoryData;
  });

  const [inUseRecords, setInUseRecords] = useState<InUseRecord[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_inventory_in_use');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse saloniq_inventory_in_use', e);
    }
    return initialInUseRecordsData;
  });

  const [stockMovements, setStockMovements] = useState<StockMovement[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_stock_movements');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.warn('Failed to parse saloniq_stock_movements', e);
    }
    return [];
  });

  // Sync with Supabase on mount if configured and online
  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    const loadInventory = async () => {
      try {
        const shopId = activeShopId;
        const [{ data: itemRows, error: itemError }, { data: usageRows, error: usageError }] = await Promise.all([
          supabase.from('inventory_items').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
          supabase.from('inventory_in_use').select('*, inventory_items!inner(name, image, shop_id)').eq('inventory_items.shop_id', shopId).order('created_at', { ascending: false }),
        ]);

        if (itemError) throw itemError;
        if (usageError) throw usageError;
        if (!active) return;

        const fetchedItems: InventoryItem[] = (itemRows || []).map((row: InventoryRow) => ({
            id: row.id,
            name: row.name,
            category: row.category || 'Hair Care',
            brand: row.brand || '',
            sku: row.sku || `SKU-${row.id.slice(0, 6)}`,
            unit: row.unit || 'ml',
            stock: Number(row.stock || 0),
            inUseStock: Number(row.in_use_stock || 0),
            minThreshold: Number(row.min_threshold || 0),
            price: Number(row.price || 0),
            cost: Number(row.cost || row.price || 0),
            image: row.image || 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754366/saloniq/public/general/gen_1556228578-0d85.jpg',
            description: row.description || '',
            supplier: row.supplier || '',
            lastUpdated: row.updated_at?.split('T')[0] || new Date().toISOString().split('T')[0],
            shopId: row.shop_id ? String(row.shop_id) : String(activeShopId),
        }));
        setItems(fetchedItems);
        localStorage.setItem('saloniq_inventory_items', JSON.stringify(fetchedItems));

        const fetchedUsage: InUseRecord[] = (usageRows || []).map((row: InventoryUsageRow) => ({
            id: row.id,
            itemId: row.item_id,
            itemName: row.inventory_items?.name || '',
            itemImage: row.inventory_items?.image || '',
            quantity: Number(row.quantity || 0),
            assignedStation: row.assigned_station || '',
            openedDate: row.opened_date || new Date().toISOString().split('T')[0],
            notes: row.notes || '',
        }));
        setInUseRecords(fetchedUsage);
        localStorage.setItem('saloniq_inventory_in_use', JSON.stringify(fetchedUsage));
      } catch (error) {
        reportPersistenceError('inventory.load', error);
      }
    };

    void loadInventory();

    const inventoryChannel = supabase
      .channel(`inventory-items-shop-${activeShopId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'inventory_items', filter: `shop_id=eq.${activeShopId}` },
        () => { void loadInventory(); }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(inventoryChannel);
    };
  }, [activeShopId]);

  // Add new item to Inventory
  const addItem = (newItem: Omit<InventoryItem, 'id' | 'inUseStock' | 'lastUpdated'>): InventoryItem => {
    const createdItem: InventoryItem = {
      ...newItem,
      id: createId(),
      shopId: String(activeShopId),
      sku: newItem.sku?.trim() || `SKU-${Date.now().toString().slice(-6)}`,
      unit: newItem.unit || 'ml',
      cost: newItem.cost !== undefined ? Number(newItem.cost) : Number(newItem.price || 0),
      inUseStock: 0,
      lastUpdated: new Date().toISOString().split('T')[0]
    };

    setItems(prev => {
      const updated = [createdItem, ...prev];
      localStorage.setItem('saloniq_inventory_items', JSON.stringify(updated));
      return updated;
    });

    if (createdItem.stock > 0) {
      const movement: StockMovement = {
        id: `sm-${Date.now()}-${createdItem.id}`,
        materialId: createdItem.id,
        materialName: createdItem.name,
        type: 'purchase',
        quantity: createdItem.stock,
        unit: createdItem.unit || 'ml',
        previousStock: 0,
        newStock: createdItem.stock,
        recordedBy: 'Admin',
        notes: `Opening stock recorded (${createdItem.stock} ${createdItem.unit || 'ml'})`,
        timestamp: new Date().toISOString()
      };
      setStockMovements(prev => {
        const updated = [movement, ...prev];
        localStorage.setItem('saloniq_stock_movements', JSON.stringify(updated));
        return updated;
      });
    }

    if (isSupabaseConfigured && supabase) {
      void (async () => {
        try {
          const shopId = await getActiveShopId();
          await supabase.from('inventory_items').insert({
            id: createdItem.id,
            shop_id: shopId,
            name: createdItem.name,
            category: createdItem.category,
            brand: createdItem.brand,
            sku: createdItem.sku,
            unit: createdItem.unit,
            stock: createdItem.stock,
            in_use_stock: 0,
            min_threshold: createdItem.minThreshold,
            price: createdItem.price,
            cost: createdItem.cost,
            image: createdItem.image,
            description: createdItem.description || null,
          });
        } catch (error) {
          reportPersistenceError('inventory.add', error);
        }
      })();
    }

    return createdItem;
  };

  // Update item
  const updateItem = (id: string, updates: Partial<InventoryItem>) => {
    setItems(prev => {
      const updated = prev.map(item => item.id === id ? { ...item, ...updates, lastUpdated: new Date().toISOString().split('T')[0] } : item);
      localStorage.setItem('saloniq_inventory_items', JSON.stringify(updated));
      return updated;
    });

    if (updates.name || updates.image) {
      setInUseRecords(prev => {
        const updated = prev.map(rec => rec.itemId === id ? {
          ...rec,
          itemName: updates.name || rec.itemName,
          itemImage: updates.image || rec.itemImage
        } : rec);
        localStorage.setItem('saloniq_inventory_in_use', JSON.stringify(updated));
        return updated;
      });
    }

    if (isSupabaseConfigured && supabase) {
      const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
      const fields: Array<[keyof InventoryItem, string]> = [
        ['name', 'name'], ['category', 'category'], ['brand', 'brand'], ['stock', 'stock'], ['inUseStock', 'in_use_stock'],
        ['minThreshold', 'min_threshold'], ['price', 'price'], ['cost', 'cost'], ['image', 'image'], ['description', 'description'],
      ];
      fields.forEach(([source, target]) => { if (updates[source] !== undefined) payload[target] = updates[source]; });
      void supabase.from('inventory_items').update(payload).eq('id', id).then(({ error }) => {
        if (error) reportPersistenceError('inventory.update', error);
      });
    }
  };

  // Delete item
  const deleteItem = (id: string) => {
    setItems(prev => {
      const updated = prev.filter(item => item.id !== id);
      localStorage.setItem('saloniq_inventory_items', JSON.stringify(updated));
      return updated;
    });
    setInUseRecords(prev => {
      const updated = prev.filter(rec => rec.itemId !== id);
      localStorage.setItem('saloniq_inventory_in_use', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      void supabase.from('inventory_items').delete().eq('id', id).then(({ error }) => {
        if (error) reportPersistenceError('inventory.delete', error);
      });
    }
  };

  // Move product quantity to "In Use" section
  const moveToInUse = (itemId: string, qty: number, station?: string, notes?: string) => {
    const targetItem = items.find(i => i.id === itemId);
    if (!targetItem || qty <= 0) return;

    const actualQty = Math.min(qty, targetItem.stock);

    setItems(prev => {
      const updated = prev.map(item => {
        if (item.id === itemId) {
          return {
            ...item,
            stock: Math.max(0, item.stock - actualQty),
            inUseStock: item.inUseStock + actualQty,
            lastUpdated: new Date().toISOString().split('T')[0]
          };
        }
        return item;
      });
      localStorage.setItem('saloniq_inventory_items', JSON.stringify(updated));
      return updated;
    });

    const stationName = station || 'General Station';
    const existingRec = inUseRecords.find(r => r.itemId === itemId && r.assignedStation === stationName);
    let recordToPersist: InUseRecord;

    setInUseRecords(prev => {
      let updated: InUseRecord[];
      if (existingRec) {
        recordToPersist = { ...existingRec, quantity: existingRec.quantity + actualQty, notes: notes || existingRec.notes };
        updated = prev.map(r => r.id === existingRec.id ? recordToPersist : r);
      } else {
        const newRecord: InUseRecord = {
          id: createId(),
          itemId,
          itemName: targetItem.name,
          itemImage: targetItem.image,
          quantity: actualQty,
          assignedStation: stationName,
          openedDate: new Date().toISOString().split('T')[0],
          notes: notes || 'Opened for salon workstation use'
        };
        recordToPersist = newRecord;
        updated = [newRecord, ...prev];
      }
      localStorage.setItem('saloniq_inventory_in_use', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      void (async () => {
        const itemUpdate = supabase.from('inventory_items').update({
          stock: Math.max(0, targetItem.stock - actualQty), in_use_stock: targetItem.inUseStock + actualQty, updated_at: new Date().toISOString(),
        }).eq('id', itemId);
        const usageUpdate = existingRec
          ? supabase.from('inventory_in_use').update({ quantity: existingRec.quantity + actualQty, notes: notes || existingRec.notes || null }).eq('id', existingRec.id)
          : supabase.from('inventory_in_use').insert({
              id: recordToPersist!.id, item_id: itemId, quantity: actualQty, assigned_station: stationName,
              opened_date: recordToPersist!.openedDate, notes: recordToPersist!.notes || null,
            });
        const [itemResult, usageResult] = await Promise.all([itemUpdate, usageUpdate]);
        if (itemResult.error) reportPersistenceError('inventory.move.item', itemResult.error);
        if (usageResult.error) reportPersistenceError('inventory.move.record', usageResult.error);
      })();
    }
  };

  // Return unused product back to main stock
  const returnToStock = (recordId: string, qtyToReturn?: number) => {
    const record = inUseRecords.find(r => r.id === recordId);
    if (!record) return;

    const qty = qtyToReturn && qtyToReturn > 0 ? Math.min(qtyToReturn, record.quantity) : record.quantity;

    setItems(prev => {
      const updated = prev.map(item => {
        if (item.id === record.itemId) {
          return {
            ...item,
            stock: item.stock + qty,
            inUseStock: Math.max(0, item.inUseStock - qty),
            lastUpdated: new Date().toISOString().split('T')[0]
          };
        }
        return item;
      });
      localStorage.setItem('saloniq_inventory_items', JSON.stringify(updated));
      return updated;
    });

    setInUseRecords(prev => {
      const updated = qty >= record.quantity
        ? prev.filter(r => r.id !== recordId)
        : prev.map(r => r.id === recordId ? { ...r, quantity: r.quantity - qty } : r);
      localStorage.setItem('saloniq_inventory_in_use', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      const item = items.find(entry => entry.id === record.itemId);
      if (item) {
        void supabase.from('inventory_items').update({
          stock: item.stock + qty, in_use_stock: Math.max(0, item.inUseStock - qty), updated_at: new Date().toISOString(),
        }).eq('id', item.id).then(({ error }) => { if (error) reportPersistenceError('inventory.return.item', error); });
      }
      const usageRequest = qty >= record.quantity
        ? supabase.from('inventory_in_use').delete().eq('id', recordId)
        : supabase.from('inventory_in_use').update({ quantity: record.quantity - qty }).eq('id', recordId);
      void usageRequest.then(({ error }) => { if (error) reportPersistenceError('inventory.return.record', error); });
    }
  };

  // Mark in-use item as completely consumed / empty
  const markFinishedInUse = (recordId: string) => {
    const record = inUseRecords.find(r => r.id === recordId);
    if (!record) return;

    setItems(prev => {
      const updated = prev.map(item => {
        if (item.id === record.itemId) {
          return {
            ...item,
            inUseStock: Math.max(0, item.inUseStock - record.quantity),
            lastUpdated: new Date().toISOString().split('T')[0]
          };
        }
        return item;
      });
      localStorage.setItem('saloniq_inventory_items', JSON.stringify(updated));
      return updated;
    });

    setInUseRecords(prev => {
      const updated = prev.filter(r => r.id !== recordId);
      localStorage.setItem('saloniq_inventory_in_use', JSON.stringify(updated));
      return updated;
    });

    if (isSupabaseConfigured && supabase) {
      const item = items.find(entry => entry.id === record.itemId);
      if (item) {
        void supabase.from('inventory_items').update({
          in_use_stock: Math.max(0, item.inUseStock - record.quantity), updated_at: new Date().toISOString(),
        }).eq('id', item.id).then(({ error }) => { if (error) reportPersistenceError('inventory.finish.item', error); });
      }
      void supabase.from('inventory_in_use').delete().eq('id', recordId).then(({ error }) => {
        if (error) reportPersistenceError('inventory.finish.record', error);
      });
    }
  };

  const receivePurchaseItems = (lines: Array<{ productName: string; quantity: number; rate: number }>) => {
    const timestamp = new Date().toISOString();
    const next = [...items];
    const movements: StockMovement[] = [];
    for (const line of lines) {
      if (!line.productName.trim() || line.quantity <= 0) continue;
      let item = next.find(entry => entry.name.trim().toLowerCase() === line.productName.trim().toLowerCase());
      if (!item) {
        item = {
          id: createId(), name: line.productName.trim(), category: 'Consumables & Tools', brand: 'General Salon',
          unit: 'pcs', stock: 0, inUseStock: 0, minThreshold: 3, price: line.rate, cost: line.rate,
          image: '', shopId: String(activeShopId), lastUpdated: timestamp.split('T')[0]
        };
        next.unshift(item);
      }
      const previousStock = item.stock;
      item = { ...item, stock: previousStock + line.quantity, cost: line.rate, lastUpdated: timestamp.split('T')[0] };
      const index = next.findIndex(entry => entry.id === item!.id);
      next[index] = item;
      movements.push({ id: createId(), materialId: item.id, materialName: item.name, type: 'purchase', quantity: line.quantity,
        unit: item.unit || 'pcs', previousStock, newStock: item.stock, recordedBy: 'Admin', notes: 'Paid purchase received', timestamp });
    }
    setItems(next);
    localStorage.setItem('saloniq_inventory_items', JSON.stringify(next));
    if (movements.length) {
      setStockMovements(prev => { const updated = [...movements, ...prev]; localStorage.setItem('saloniq_stock_movements', JSON.stringify(updated)); return updated; });
    }
    if (isSupabaseConfigured && supabase) void (async () => {
      const shopId = await getActiveShopId();
      for (const item of next) {
        if (!lines.some(line => line.productName.trim().toLowerCase() === item.name.trim().toLowerCase())) continue;
        const { error } = await supabase.from('inventory_items').upsert({ id: item.id, shop_id: shopId, name: item.name, category: item.category,
          brand: item.brand, sku: item.sku || `SKU-${Date.now().toString().slice(-6)}`, unit: item.unit || 'pcs', stock: item.stock,
          in_use_stock: item.inUseStock, min_threshold: item.minThreshold, price: item.price, cost: item.cost, image: item.image || null,
          description: item.description || null, updated_at: timestamp }, { onConflict: 'id' });
        if (error) reportPersistenceError('inventory.purchase.receive', error);
      }
    })();
  };

  const sendSupply = async (targetShopId: number, lines: Array<{ itemId: string; quantity: number }>) => {
    const activeLines = lines.filter(line => line.quantity > 0);
    if (!activeLines.length) throw new Error('Enter a quantity for at least one inventory item.');
    if (targetShopId === activeShopId) throw new Error('Choose a different receiving branch.');
    for (const line of activeLines) {
      const item = items.find(entry => entry.id === line.itemId);
      if (!item || line.quantity > item.stock) throw new Error(`Insufficient stock for ${item?.name || 'an inventory item'}.`);
    }

    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.rpc('send_inventory_supply', {
        p_source_shop_id: activeShopId,
        p_target_shop_id: targetShopId,
        p_lines: activeLines.map(line => ({ item_id: line.itemId, quantity: line.quantity }))
      });
      if (error) throw error;
    } else {
      throw new Error('Branch supplies require a connected inventory database.');
    }

    const timestamp = new Date().toISOString();
    const lineMap = new Map(activeLines.map(line => [line.itemId, line.quantity]));
    setItems(prev => prev.map(item => {
      const quantity = lineMap.get(item.id);
      return quantity ? { ...item, stock: item.stock - quantity, lastUpdated: timestamp.split('T')[0] } : item;
    }));
    localStorage.setItem('saloniq_inventory_items', JSON.stringify(items.map(item => {
      const quantity = lineMap.get(item.id);
      return quantity ? { ...item, stock: item.stock - quantity, lastUpdated: timestamp.split('T')[0] } : item;
    })));
    const movements: StockMovement[] = activeLines.map(line => {
      const item = items.find(entry => entry.id === line.itemId)!;
      return { id: createId(), materialId: item.id, materialName: item.name, type: 'manual_adjustment', quantity: -line.quantity,
        unit: item.unit || 'ml', previousStock: item.stock, newStock: item.stock - line.quantity, recordedBy: 'Admin',
        notes: `Supplied to branch ${targetShopId}`, timestamp };
    });
    setStockMovements(prev => { const next = [...movements, ...prev]; localStorage.setItem('saloniq_stock_movements', JSON.stringify(next)); return next; });
  };

  // Record appointment material usage and deduct stock atomically
  const recordAppointmentMaterialUsage = (
    appointmentId: string,
    selectedMaterials: Array<{ materialId: string; quantity: number }>,
    previousUsage: AppointmentMaterialUsage[] = [],
    recordedBy: string = 'Staff'
  ): { success: boolean; materialsUsed: AppointmentMaterialUsage[]; error?: string } => {
    // 1. Validate all requested materials and check stock sufficiency
    for (const selection of selectedMaterials) {
      if (selection.quantity <= 0 || isNaN(selection.quantity)) {
        return {
          success: false,
          materialsUsed: [],
          error: 'Please enter a valid positive quantity for all selected materials.'
        };
      }
      const item = items.find(i => i.id === selection.materialId);
      if (!item) {
        return {
          success: false,
          materialsUsed: [],
          error: `Material with ID ${selection.materialId} not found in inventory.`
        };
      }

      const prev = previousUsage.find(p => p.materialId === selection.materialId);
      const prevQty = prev ? prev.quantity : 0;
      const delta = selection.quantity - prevQty;

      if (delta > 0 && delta > item.stock) {
        return {
          success: false,
          materialsUsed: [],
          error: `Insufficient stock for "${item.name}". Available stock: ${item.stock} ${item.unit || 'units'}, but an additional ${delta} ${item.unit || 'units'} is required.`
        };
      }
    }

    // 2. Perform atomic stock deductions / adjustments
    const movementsToAdd: StockMovement[] = [];
    const timestamp = new Date().toISOString();

    const updatedItems = items.map(item => {
      const selection = selectedMaterials.find(m => m.materialId === item.id);
      const prev = previousUsage.find(p => p.materialId === item.id);
      const prevQty = prev ? prev.quantity : 0;
      const newQty = selection ? selection.quantity : 0;
      const delta = newQty - prevQty;

      if (delta === 0) return item;

      const previousStock = item.stock;
      const newStock = Math.max(0, item.stock - delta);

      movementsToAdd.push({
        id: `sm-${Date.now()}-${item.id}`,
        materialId: item.id,
        materialName: item.name,
        appointmentId,
        type: delta > 0 ? 'appointment_usage' : 'usage_reversal',
        quantity: -delta,
        unit: item.unit || 'ml',
        previousStock,
        newStock,
        recordedBy,
        notes: delta > 0
          ? `Consumed in appointment #${appointmentId} (${newQty} ${item.unit || 'ml'})`
          : `Usage reduced/removed in appointment #${appointmentId} (restored ${Math.abs(delta)} ${item.unit || 'ml'})`,
        timestamp
      });

      return {
        ...item,
        stock: newStock,
        lastUpdated: timestamp.split('T')[0]
      };
    });

    // Handle any items completely removed from previous usage
    for (const prevItem of previousUsage) {
      if (!selectedMaterials.some(m => m.materialId === prevItem.materialId)) {
        const item = updatedItems.find(i => i.id === prevItem.materialId);
        if (item) {
          const previousStock = item.stock;
          item.stock = item.stock + prevItem.quantity;
          movementsToAdd.push({
            id: `sm-${Date.now()}-${item.id}-rev`,
            materialId: item.id,
            materialName: item.name,
            appointmentId,
            type: 'usage_reversal',
            quantity: prevItem.quantity,
            unit: item.unit || prevItem.unit,
            previousStock,
            newStock: item.stock,
            recordedBy,
            notes: `Material removed from appointment #${appointmentId} (restored ${prevItem.quantity} ${prevItem.unit})`,
            timestamp
          });
        }
      }
    }

    // 3. Construct updated AppointmentMaterialUsage array
    const resultList: AppointmentMaterialUsage[] = selectedMaterials.map(selection => {
      const item = updatedItems.find(i => i.id === selection.materialId)!;
      const existing = previousUsage.find(p => p.materialId === selection.materialId);
      const unitCost = item.cost !== undefined ? item.cost : Number(item.price || 0);
      const totalCost = Number((selection.quantity * unitCost).toFixed(2));

      return {
        id: existing?.id || `amu-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        appointmentId,
        materialId: item.id,
        materialName: item.name,
        category: item.category,
        sku: item.sku || '',
        quantity: selection.quantity,
        unit: item.unit || 'ml',
        unitCost,
        totalCost,
        recordedBy,
        recordedAt: existing?.recordedAt || timestamp,
        updatedAt: timestamp
      };
    });

    // 4. Commit to state and localStorage
    setItems(updatedItems);
    localStorage.setItem('saloniq_inventory_items', JSON.stringify(updatedItems));

    if (movementsToAdd.length > 0) {
      setStockMovements(prev => {
        const updated = [...movementsToAdd, ...prev];
        localStorage.setItem('saloniq_stock_movements', JSON.stringify(updated));
        return updated;
      });
    }

    // 5. Background sync
    void (async () => {
      try {
        if (isSupabaseConfigured && supabase) {
          for (const item of updatedItems) {
            await supabase.from('inventory_items').update({ stock: item.stock, updated_at: timestamp }).eq('id', item.id);
          }
        }
      } catch (err) {
        console.warn('Async sync of inventory item stock:', err);
      }
    })();

    return { success: true, materialsUsed: resultList };
  };

  // Reverse material usage when cleared
  const reverseAppointmentMaterialUsage = (
    appointmentId: string,
    materialsToReverse: AppointmentMaterialUsage[],
    recordedBy: string = 'Staff'
  ): { success: boolean } => {
    if (!materialsToReverse || materialsToReverse.length === 0) return { success: true };

    const timestamp = new Date().toISOString();
    const movementsToAdd: StockMovement[] = [];

    const updatedItems = items.map(item => {
      const usage = materialsToReverse.find(u => u.materialId === item.id);
      if (!usage) return item;

      const previousStock = item.stock;
      const newStock = item.stock + usage.quantity;

      movementsToAdd.push({
        id: `sm-${Date.now()}-${item.id}-clear`,
        materialId: item.id,
        materialName: item.name,
        appointmentId,
        type: 'usage_reversal',
        quantity: usage.quantity,
        unit: item.unit || usage.unit,
        previousStock,
        newStock,
        recordedBy,
        notes: `Cleared all materials for appointment #${appointmentId} (restored ${usage.quantity} ${usage.unit})`,
        timestamp
      });

      return {
        ...item,
        stock: newStock,
        lastUpdated: timestamp.split('T')[0]
      };
    });

    setItems(updatedItems);
    localStorage.setItem('saloniq_inventory_items', JSON.stringify(updatedItems));

    if (movementsToAdd.length > 0) {
      setStockMovements(prev => {
        const updated = [...movementsToAdd, ...prev];
        localStorage.setItem('saloniq_stock_movements', JSON.stringify(updated));
        return updated;
      });
    }

    return { success: true };
  };

  const filteredItems = items.filter(item => Number(item.shopId || 1) === activeShopId);

  return (
    <InventoryContext.Provider 
      value={{
        items: filteredItems,
        inUseRecords,
        stockMovements,
        addItem,
        updateItem,
        deleteItem,
        moveToInUse,
        returnToStock,
        markFinishedInUse,
        receivePurchaseItems,
        sendSupply,
        recordAppointmentMaterialUsage,
        reverseAppointmentMaterialUsage
      }}
    >
      {children}
    </InventoryContext.Provider>
  );
};

export const useInventory = () => {
  const context = useContext(InventoryContext);
  if (!context) {
    throw new Error('useInventory must be used within an InventoryProvider');
  }
  return context;
};
