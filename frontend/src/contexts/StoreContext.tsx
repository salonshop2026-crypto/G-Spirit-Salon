import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { createId, getActiveShopId, isUuid, reportPersistenceError } from '@/services/salonDataService';

export interface StoreProduct {
  id: string;
  name: string;
  category: string;
  brand: string;
  price: number;
  stock: number;
  image: string;
  images?: string[];
  description: string;
  status: 'active' | 'out_of_stock' | 'draft';
  createdDate: string;
  cashback?: number;
}

export interface StoreOrderItem {
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  quantity: number;
}

export interface StoreOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  deliveryType: 'pickup' | 'delivery';
  address?: string;
  items: StoreOrderItem[];
  totalAmount: number;
  paymentMethod: 'cash' | 'card' | 'upi';
  paymentStatus: 'pending' | 'completed';
  orderStatus: 'pending' | 'processing' | 'completed' | 'cancelled';
  orderDate: string;
  notes?: string;
}

interface StoreProductRow {
  id: string | number; name: string; category?: string; brand?: string;
  price?: number | string; stock?: number | string; image?: string; images?: string[] | string; description?: string;
  status?: StoreProduct['status']; created_at?: string;
}

interface StoreOrderItemRow {
  product_id?: string; product_name: string; product_image?: string;
  price?: number | string; quantity: number;
}

interface StoreOrderRow {
  id: string | number; order_number: string; customer_name: string; customer_phone: string;
  delivery_type: StoreOrder['deliveryType']; address?: string; store_order_items?: StoreOrderItemRow[];
  total_amount?: number | string; payment_method: StoreOrder['paymentMethod'];
  payment_status: StoreOrder['paymentStatus']; order_status: StoreOrder['orderStatus'];
  created_at: string; notes?: string;
}

interface StoreContextType {
  products: StoreProduct[];
  orders: StoreOrder[];
  addProduct: (product: Omit<StoreProduct, 'id' | 'createdDate'>) => void;
  updateProduct: (id: string, updates: Partial<StoreProduct>) => void;
  deleteProduct: (id: string) => void;
  placeOrder: (orderData: Omit<StoreOrder, 'id' | 'orderNumber' | 'orderDate'>) => StoreOrder;
  updateOrderStatus: (orderId: string, status: StoreOrder['orderStatus']) => void;
  refetchProducts: () => Promise<void>;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

const IMG_PREFIX = "https://storage.googleapis.com/media.enrichbeauty.com/products";

export const initialStoreProducts: StoreProduct[] = [
  {
    id: '11111111-1111-4111-8111-111111111101',
    name: 'Professional Shampoo & Haircare Kit',
    category: 'Hair Care',
    brand: 'SalonPro',
    price: 850,
    stock: 20,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754366/saloniq/public/general/gen_1556228578-0d85.jpg',
    description: 'Sulfate-free professional shampoo and repair serum set for glossy hair.',
    status: 'active',
    createdDate: new Date().toISOString().split('T')[0],
    cashback: 850,
  },
  {
    id: '11111111-1111-4111-8111-111111111102',
    name: 'Hydrating Keratin Hair Mask',
    category: 'Hair Care',
    brand: 'SalonPro',
    price: 1200,
    stock: 15,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754378/saloniq/public/general/gen_1571781926291-c.jpg',
    description: 'Deep nourishing conditioning hair mask for damaged hair treatment.',
    status: 'active',
    createdDate: new Date().toISOString().split('T')[0],
    cashback: 1200,
  },
  {
    id: '11111111-1111-4111-8111-111111111103',
    name: 'Vitamin C Radiance Glow Serum',
    category: 'Skin Care',
    brand: 'BeautyLux',
    price: 1850,
    stock: 10,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754380/saloniq/public/general/gen_1620916566398-3.jpg',
    description: 'Premium anti-aging antioxidant face serum for glowing skin.',
    status: 'active',
    createdDate: new Date().toISOString().split('T')[0],
    cashback: 1850,
  },
  {
    id: '11111111-1111-4111-8111-111111111104',
    name: 'Luxury Gel Nail Polish Collection',
    category: 'Nails',
    brand: 'ColorPop',
    price: 650,
    stock: 25,
    image: 'https://images.unsplash.com/photo-1586706040906-c5250b9241e3?w=300&h=300&fit=crop',
    description: 'Set of 5 trending long-lasting salon gel nail shades.',
    status: 'active',
    createdDate: new Date().toISOString().split('T')[0],
    cashback: 650,
  },
  {
    id: '11111111-1111-4111-8111-111111111105',
    name: 'Organic Face Cleanser & Scrub',
    category: 'Skin Care',
    brand: 'GlowNat',
    price: 950,
    stock: 8,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754400/saloniq/public/general/gen_1556228720-195a.jpg',
    description: 'Natural organic cleanser for gentle facial exfoliation.',
    status: 'active',
    createdDate: new Date().toISOString().split('T')[0],
    cashback: 950,
  },
  {
    id: '11111111-1111-4111-8111-111111111106',
    name: 'Chroma Absolu Bain Respect 250 ml',
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 3400,
    stock: 14,
    image: `${IMG_PREFIX}/RFG26QYTYM/SEARCH.webp`,
    description: 'Colour Protection, Sulphate Free, Shine Shampoo',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  },
  {
    id: '11111111-1111-4111-8111-111111111107',
    name: 'Chroma Absolu Masque Chroma Filler 200 ml',
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 4600,
    stock: 12,
    image: `${IMG_PREFIX}/RB4J1XE6KI/SEARCH.webp`,
    description: 'Colour Care, Deep Nourishing masque',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  },
  {
    id: '11111111-1111-4111-8111-111111111108',
    name: 'Discipline Bain Fluidealiste Shampoo Sulphate Free 250 ml',
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 2960,
    stock: 18,
    image: `${IMG_PREFIX}/RVSHJDWNBH/SEARCH.webp`,
    description: 'Frizz Control, Smoothening gentle shampoo',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 2960,
  },
  {
    id: '11111111-1111-4111-8111-111111111109',
    name: 'Discipline Maskeratine Hair Mask 200 Ml',
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 3950,
    stock: 9,
    image: `${IMG_PREFIX}/RR8Y53K66V/SEARCH.webp`,
    description: 'Smoothens Hair, 72H Frizz Control, Anti-Humidity',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  },
  {
    id: '11111111-1111-4111-8111-111111111110',
    name: "Elixir Ultime L'Huile Originale Hair Oil 75 ml",
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 5900,
    stock: 15,
    image: `${IMG_PREFIX}/RYCY6TEZ2D/SEARCH.webp`,
    description: '2X Shinier Hair, Heat Protection 230ºC, 96 Hours Anti-Frizz',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  },
  {
    id: '11111111-1111-4111-8111-111111111111',
    name: 'Genesis Bain Nutri-Fortifiant Shampoo 250 Ml',
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 2960,
    stock: 20,
    image: `${IMG_PREFIX}/RAKFA2DRMH/SEARCH.webp`,
    description: 'Nourishing, Healthy Hair, Reduces Hair Breakage',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 2960,
  },
  {
    id: '11111111-1111-4111-8111-111111111112',
    name: 'Genesis Masque Reconstituant Hair Mask 200 Ml',
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 3950,
    stock: 10,
    image: `${IMG_PREFIX}/R7U7I9LJKG/SEARCH.webp`,
    description: 'Nourishing, Detangles Hair, Reduces Breakage',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  },
  {
    id: '11111111-1111-4111-8111-111111111113',
    name: 'Genesis Serum Anti-Chute Fortifiant 90 Ml',
    category: 'Hair Care',
    brand: 'Kérastase',
    price: 5100,
    stock: 7,
    image: `${IMG_PREFIX}/RHOT132XCD/SEARCH.webp`,
    description: 'Nourishing, Healthy Hair, Silicone Free scalp serum',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  },
  {
    id: '11111111-1111-4111-8111-111111111114',
    name: 'Scalp Advanced Anti Dandruff Shampoo 300 ml',
    category: 'Hair Care',
    brand: "L'Oréal Professionnel",
    price: 990,
    stock: 24,
    image: `${IMG_PREFIX}/RZ5XAJFM8J/SEARCH.webp`,
    description: 'Soothing, Anti-bacterial, Instant Dandruff Control',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 990,
  },
  {
    id: '11111111-1111-4111-8111-111111111115',
    name: 'Serie Expert Absolut Repair Masque 250 Gm',
    category: 'Hair Care',
    brand: "L'Oréal Professionnel",
    price: 999,
    stock: 16,
    image: `${IMG_PREFIX}/RVP9LUYJZU/SEARCH.webp`,
    description: 'Hydrating, Deep Nourishing, Damage Repair Masque',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 999,
  },
  {
    id: '11111111-1111-4111-8111-111111111116',
    name: 'Serie Expert Absolut Repair Shampoo 300 Ml',
    category: 'Hair Care',
    brand: "L'Oréal Professionnel",
    price: 795,
    stock: 30,
    image: `${IMG_PREFIX}/RC6UULU3WT/SEARCH.webp`,
    description: 'Repairing, Adds Glossy Shine, Moisturising',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 795,
  },
  {
    id: '11111111-1111-4111-8111-111111111117',
    name: 'Acidic Bonding Concentrate Shampoo 300 ml',
    category: 'Hair Care',
    brand: 'Redken',
    price: 2500,
    stock: 14,
    image: `${IMG_PREFIX}/RB9Z7UAKG3/SEARCH.webp`,
    description: 'Ultimate bond repair, Intense conditioning, Colour fade protection',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 2500,
  },
  {
    id: '11111111-1111-4111-8111-111111111118',
    name: 'Aesthetics Vita-Toning Collagen Mask 24 gm',
    category: 'Skin Care',
    brand: 'The Face Shop',
    price: 399,
    stock: 40,
    image: `${IMG_PREFIX}/RVZIVXOR2R/SEARCH.webp`,
    description: 'Hydrating Sheet Mask with Collagen and vitamins',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 399,
  },
  {
    id: '11111111-1111-4111-8111-111111111119',
    name: 'Source Marine Hydrating Cream 50 ml',
    category: 'Skin Care',
    brand: 'Thalgo',
    price: 5200,
    stock: 6,
    image: `${IMG_PREFIX}/R8UNAIRZ8Q/SEARCH.webp`,
    description: 'Hydrating cream with active marine minerals',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  },
  {
    id: '11111111-1111-4111-8111-111111111120',
    name: 'Moroccanoil Treatment Original 100 ml',
    category: 'Hair Care',
    brand: 'Moroccanoil',
    price: 3990,
    stock: 11,
    image: `${IMG_PREFIX}/R3KG4MPRAF/SEARCH.webp`,
    description: 'Pure Argan Oil, High Shine, Frizz Control Formula',
    status: 'active',
    createdDate: '2026-01-01',
    cashback: 3000,
  }
];

const initialOrdersData: StoreOrder[] = [
  {
    id: '11111111-1111-4111-8111-222222222201',
    orderNumber: 'ORD-8921',
    customerName: 'Ananya Gupta',
    customerPhone: '+91 99887 76655',
    deliveryType: 'delivery',
    address: 'Flat 402, Koregaon Park, Pune',
    items: [
      {
        productId: '11111111-1111-4111-8111-111111111101',
        productName: 'Professional Shampoo & Haircare Kit',
        productImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754366/saloniq/public/general/gen_1556228578-0d85.jpg',
        price: 850,
        quantity: 1
      },
      {
        productId: '11111111-1111-4111-8111-111111111103',
        productName: 'Vitamin C Radiance Glow Serum',
        productImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754380/saloniq/public/general/gen_1620916566398-3.jpg',
        price: 1850,
        quantity: 1
      }
    ],
    totalAmount: 2700,
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    orderStatus: 'processing',
    orderDate: new Date().toISOString().split('T')[0],
    notes: 'Please call before delivery'
  },
  {
    id: '11111111-1111-4111-8111-222222222202',
    orderNumber: 'ORD-8922',
    customerName: 'Rahul Deshpande',
    customerPhone: '+91 98765 43210',
    deliveryType: 'pickup',
    items: [
      {
        productId: '11111111-1111-4111-8111-111111111102',
        productName: 'Hydrating Keratin Hair Mask',
        productImage: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754378/saloniq/public/general/gen_1571781926291-c.jpg',
        price: 1200,
        quantity: 1
      }
    ],
    totalAmount: 1200,
    paymentMethod: 'cash',
    paymentStatus: 'pending',
    orderStatus: 'pending',
    orderDate: new Date().toISOString().split('T')[0],
    notes: 'Will pick up during appointment'
  }
];

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<StoreProduct[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_products');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If previous storage only had old 5 items, merge default catalog
          if (parsed.length <= 5) {
            const existingNames = new Set((parsed as StoreProduct[]).map((p) => p.name?.toLowerCase()));
            const missing = initialStoreProducts.filter(p => !existingNames.has(p.name?.toLowerCase()));
            const merged = [...parsed, ...missing];
            localStorage.setItem('saloniq_products', JSON.stringify(merged));
            return merged;
          }
          return parsed;
        }
      }
    } catch (e) {
      console.warn('Failed parsing saloniq_products', e);
    }
    return initialStoreProducts;
  });

  const [orders, setOrders] = useState<StoreOrder[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_orders');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed parsing saloniq_orders', e);
    }
    return initialOrdersData;
  });

  const fetchProductsFromSupabase = async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const shopId = await getActiveShopId();
      const [{ data: productRows, error: productError }, { data: orderRows, error: orderError }] = await Promise.all([
        supabase.from('store_products').select('*').eq('shop_id', shopId).order('created_at', { ascending: false }),
        supabase.from('store_orders').select('*, store_order_items(*)').eq('shop_id', shopId).order('created_at', { ascending: false }),
      ]);

      if (productError) throw productError;
      if (orderError) throw orderError;

      if (productRows && productRows.length > 0) {
        const fetchedProducts: StoreProduct[] = productRows.map((row: StoreProductRow) => {
          let rowImages: string[] | undefined = undefined;
          if (Array.isArray(row.images)) {
            rowImages = row.images;
          } else if (typeof row.images === 'string' && row.images.trim().startsWith('[')) {
            try {
              rowImages = JSON.parse(row.images);
            } catch {
              rowImages = row.images ? [row.images] : undefined;
            }
          } else if (row.image) {
            rowImages = [row.image];
          }

          return {
            id: String(row.id),
            name: row.name,
            category: row.category || 'Hair Care',
            brand: row.brand || 'G-Spirit Luxury',
            price: Number(row.price || 0),
            stock: Number(row.stock || 0),
            image: row.image || (rowImages && rowImages[0]) || '',
            images: rowImages || (row.image ? [row.image] : []),
            description: row.description || '',
            status: (row.status as StoreProduct['status']) || (Number(row.stock || 0) <= 0 ? 'out_of_stock' : 'active'),
            createdDate: row.created_at?.split('T')[0] || new Date().toISOString().split('T')[0],
            cashback: Number(row.price || 0) > 3000 ? 3000 : Number(row.price || 0),
          };
        });
        setProducts(fetchedProducts);
        localStorage.setItem('saloniq_products', JSON.stringify(fetchedProducts));
      }

      if (orderRows && orderRows.length > 0) {
        const fetchedOrders: StoreOrder[] = orderRows.map((row: StoreOrderRow) => ({
          id: String(row.id),
          orderNumber: row.order_number,
          customerName: row.customer_name,
          customerPhone: row.customer_phone,
          deliveryType: row.delivery_type,
          address: row.address || undefined,
          items: (row.store_order_items || []).map((item: StoreOrderItemRow) => ({
            productId: item.product_id || '',
            productName: item.product_name,
            productImage: item.product_image || '',
            price: Number(item.price || 0),
            quantity: item.quantity,
          })),
          totalAmount: Number(row.total_amount || 0),
          paymentMethod: row.payment_method,
          paymentStatus: row.payment_status,
          orderStatus: row.order_status,
          orderDate: row.created_at?.split('T')[0],
          notes: row.notes || undefined,
        }));
        setOrders(fetchedOrders);
        localStorage.setItem('saloniq_orders', JSON.stringify(fetchedOrders));
      }
    } catch (error) {
      reportPersistenceError('store.load', error);
    }
  };

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;

    void (async () => {
      if (active) {
        await fetchProductsFromSupabase();
      }
    })();

    // Listen to real-time Postgres changes on store_products
    const channel = supabase
      .channel('store_products_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'store_products' },
        () => {
          if (active) {
            void fetchProductsFromSupabase();
          }
        }
      )
      .subscribe();

    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const addProduct = (product: Omit<StoreProduct, 'id' | 'createdDate'>) => {
    const initialImages = product.images && product.images.length > 0
      ? product.images
      : (product.image ? [product.image] : []);

    const newProduct: StoreProduct = {
      ...product,
      id: createId(),
      image: product.image || initialImages[0] || '',
      images: initialImages,
      createdDate: new Date().toISOString().split('T')[0],
      cashback: product.cashback ?? (product.price > 3000 ? 3000 : product.price)
    };

    setProducts(prev => {
      const updated = [newProduct, ...prev];
      localStorage.setItem('saloniq_products', JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured || !supabase) return;

    void (async () => {
      try {
        const shopId = await getActiveShopId();
        const payload: Record<string, unknown> = {
          shop_id: shopId,
          name: newProduct.name,
          category: newProduct.category,
          brand: newProduct.brand,
          price: newProduct.price,
          stock: newProduct.stock,
          image: newProduct.image,
          description: newProduct.description,
          status: newProduct.status,
        };
        if (isUuid(newProduct.id)) {
          payload.id = newProduct.id;
        }
        const { error } = await supabase.from('store_products').insert(payload);
        if (error) throw error;
      } catch (error) {
        reportPersistenceError('store.product.add', error);
      }
    })();
  };

  const updateProduct = (id: string, updates: Partial<StoreProduct>) => {
    setProducts(prev => {
      const updated = prev.map(p => {
        if (p.id === id) {
          const newPrice = updates.price !== undefined ? updates.price : p.price;
          const updatedImgs = updates.images !== undefined 
            ? updates.images 
            : (updates.image ? [updates.image] : p.images);
          return {
            ...p,
            ...updates,
            image: updates.image !== undefined ? updates.image : (updatedImgs && updatedImgs[0] ? updatedImgs[0] : p.image),
            images: updatedImgs,
            cashback: updates.cashback ?? (newPrice > 3000 ? 3000 : newPrice)
          };
        }
        return p;
      });
      localStorage.setItem('saloniq_products', JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured || !supabase) return;

    const payload: Record<string, unknown> = { updated_at: new Date().toISOString() };
    const fields: Array<[keyof StoreProduct, string]> = [
      ['name', 'name'], ['category', 'category'], ['brand', 'brand'], ['price', 'price'], ['stock', 'stock'],
      ['image', 'image'], ['description', 'description'], ['status', 'status'],
    ];
    fields.forEach(([source, target]) => { if (updates[source] !== undefined) payload[target] = updates[source]; });

    if (isUuid(id)) {
      void supabase.from('store_products').update(payload).eq('id', id).then(({ error }) => {
        if (error) reportPersistenceError('store.product.update', error);
      });
    }
  };

  const deleteProduct = (id: string) => {
    setProducts(prev => {
      const updated = prev.filter(p => p.id !== id);
      localStorage.setItem('saloniq_products', JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured || !supabase) return;

    if (isUuid(id)) {
      void supabase.from('store_products').delete().eq('id', id).then(({ error }) => {
        if (error) reportPersistenceError('store.product.delete', error);
      });
    }
  };

  // Public customer places order -> deducts stock & creates order in Admin Panel
  const placeOrder = (orderData: Omit<StoreOrder, 'id' | 'orderNumber' | 'orderDate'>): StoreOrder => {
    const newOrder: StoreOrder = {
      ...orderData,
      id: createId(),
      orderNumber: `ORD-${Math.floor(1000 + Math.random() * 9000)}`,
      orderDate: new Date().toISOString().split('T')[0]
    };

    // Deduct stock for each purchased item
    setProducts(prev => {
      const updated = prev.map(prod => {
        const purchasedItem = orderData.items.find(i => i.productId === prod.id);
        if (purchasedItem) {
          const remainingStock = Math.max(0, prod.stock - purchasedItem.quantity);
          return {
            ...prod,
            stock: remainingStock,
            status: remainingStock === 0 ? ('out_of_stock' as const) : prod.status
          };
        }
        return prod;
      });
      localStorage.setItem('saloniq_products', JSON.stringify(updated));
      return updated;
    });

    setOrders(prev => {
      const updated = [newOrder, ...prev];
      localStorage.setItem('saloniq_orders', JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured || !supabase) return newOrder;

    void (async () => {
      try {
        const shopId = await getActiveShopId();
        const { error: orderError } = await supabase.from('store_orders').insert({
          id: newOrder.id,
          shop_id: shopId,
          order_number: newOrder.orderNumber,
          customer_name: newOrder.customerName,
          customer_phone: newOrder.customerPhone,
          delivery_type: newOrder.deliveryType,
          address: newOrder.address || null,
          total_amount: newOrder.totalAmount,
          payment_method: newOrder.paymentMethod,
          payment_status: newOrder.paymentStatus,
          order_status: newOrder.orderStatus,
          notes: newOrder.notes || null,
        });
        if (orderError) throw orderError;

        const { error: itemsError } = await supabase.from('store_order_items').insert(newOrder.items.map(item => ({
          id: createId(),
          order_id: newOrder.id,
          product_id: isUuid(item.productId) ? item.productId : null,
          product_name: item.productName,
          product_image: item.productImage || null,
          price: item.price,
          quantity: item.quantity,
        })));
        if (itemsError) throw itemsError;

        await Promise.all(newOrder.items.map(item => {
          const product = products.find(entry => entry.id === item.productId);
          if (!product || !isUuid(product.id)) return Promise.resolve();
          const stock = Math.max(0, product.stock - item.quantity);
          return supabase
            .from('store_products')
            .update({ stock, status: stock === 0 ? 'out_of_stock' : product.status, updated_at: new Date().toISOString() })
            .eq('id', product.id);
        }));
      } catch (error) {
        reportPersistenceError('store.order.add', error);
      }
    })();
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: StoreOrder['orderStatus']) => {
    setOrders(prev => prev.map(ord => {
      if (ord.id === orderId) {
        return {
          ...ord,
          orderStatus: status,
          paymentStatus: status === 'completed' ? 'completed' : ord.paymentStatus
        };
      }
      return ord;
    }));

    if (!isSupabaseConfigured || !supabase) return;

    if (isUuid(orderId)) {
      void supabase.from('store_orders').update({
        order_status: status,
        payment_status: status === 'completed' ? 'completed' : undefined,
        updated_at: new Date().toISOString(),
      }).eq('id', orderId).then(({ error }) => {
        if (error) reportPersistenceError('store.order.update', error);
      });
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        orders,
        addProduct,
        updateProduct,
        deleteProduct,
        placeOrder,
        updateOrderStatus,
        refetchProducts: fetchProductsFromSupabase
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
