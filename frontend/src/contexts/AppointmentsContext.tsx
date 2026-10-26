import { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { 
  createId, 
  getActiveShopId, 
  getActiveShopIdSync, 
  subscribeToActiveShop, 
  isUuid, 
  reportPersistenceError, 
  toDatabaseTime, 
  toDisplayTime,
  getTrustedStaffId,
  getTrustedStaffName,
  isStaffUser,
  isManagerShopLocked
} from '@/services/salonDataService';

export interface AppointmentMaterialUsage {
  id: string;
  appointmentId: string;
  materialId: string;
  materialName: string;
  category: string;
  sku?: string;
  quantity: number;
  unit: string;
  unitCost: number;
  totalCost: number;
  recordedBy?: string;
  recordedAt: string;
  updatedAt?: string;
}

export type BookingMode = 'offline' | 'online' | 'scheduled';

export function getAppointmentBookingMode(apt: Partial<Appointment> | undefined | null): BookingMode {
  if (!apt) return 'offline';
  if (apt.bookingMode === 'offline' || apt.bookingMode === 'online' || apt.bookingMode === 'scheduled') {
    return apt.bookingMode;
  }
  const notesLower = String(apt.notes || '').toLowerCase();
  if (notesLower.includes('public booking') || notesLower.includes('public appointment')) {
    return 'online';
  }
  if (notesLower.includes('next visit') || notesLower.includes('next appointment')) {
    return 'scheduled';
  }
  return 'offline';
}

export interface Appointment {
  id: string;
  customerId: string;
  employeeId: string;
  serviceIds: string[];
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  total: number;
  notes: string;
  materialsUsed?: AppointmentMaterialUsage[];
  createdAt?: string;
  paymentStatus?: 'pending' | 'completed' | 'partial';
  paidAmount?: number;
  paymentMethod?: string;
  bookingMode?: BookingMode;
  shopId?: string;
  shop_id?: string | number;
  employeeName?: string;
  customerName?: string;
  customer?: string;
  phone?: string;
  serviceName?: string;
  serviceNames?: string[];
  service?: string;
}

interface AppointmentRow {
  id: string; customer_id?: string; customer_name?: string; customer_phone?: string;
  staff_member_id?: string; employee_id?: string; employee_name?: string;
  service_ids?: Array<string | number>; appointment_date: string;
  appointment_time: string; status: Appointment['status'] | 'in_progress'; total?: number | string;
  notes?: string; booking_mode?: BookingMode; shop_id?: string | number;
}

interface ServiceNameRow { id: string | number; service_name: string }

interface AppointmentsContextType {
  appointments: Appointment[];
  selectedCustomerId: string | null;
  setSelectedCustomerId: (id: string | null) => void;
  addAppointment: (appointment: Appointment) => Promise<Appointment>;
  updateAppointment: (id: string, updates: Partial<Appointment>) => void;
}

const AppointmentsContext = createContext<AppointmentsContextType | undefined>(undefined);

export function AppointmentsProvider({ children }: { children: ReactNode }) {
  const [appointments, setAppointments] = useState<Appointment[]>(() => {
    const saved = localStorage.getItem('saloniq_appointments');
    const todayDate = new Date().toISOString().split('T')[0];
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = String(now.getMonth() + 1).padStart(2, '0');
    const ym = `${curYear}-${curMonth}`;

    const defaultAppointments: Appointment[] = [
      // 1. Priyanka Patil - Shop 1 (Today's Booking)
      {
        id: 'apt-demo-1',
        customerId: 'cust-demo-1',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['1'],
        date: todayDate,
        time: '10:00 AM',
        status: 'scheduled',
        total: 500,
        paymentStatus: 'pending',
        paidAmount: 0,
        bookingMode: 'online',
        notes: 'Public Booking: Ananya Gupta (+91 98765 43210)',
        materialsUsed: [
          {
            id: 'amu-demo-1',
            appointmentId: 'apt-demo-1',
            materialId: '1',
            materialName: 'Professional Shampoo',
            category: 'Hair Care',
            sku: 'SKU-SHP-1000',
            quantity: 30,
            unit: 'ml',
            unitCost: 0.45,
            totalCost: 13.5,
            recordedBy: 'Priyanka Patil',
            recordedAt: new Date().toISOString()
          }
        ]
      },
      // 2. Priyanka Patil - Shop 1 (Upcoming Booking)
      {
        id: 'apt-demo-3',
        customerId: 'cust-demo-1',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['3'],
        date: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
        time: '04:00 PM',
        status: 'scheduled',
        total: 850,
        paymentStatus: 'pending',
        paidAmount: 0,
        bookingMode: 'offline',
        notes: 'Upcoming appointment: Facial & Glow Treatment',
        materialsUsed: []
      },
      // 3. Rahul Sharma - Shop 1 (Today's Booking)
      {
        id: 'apt-demo-rahul-1',
        customerId: 'cust-demo-2',
        employeeId: '2',
        shopId: '1',
        serviceIds: ['2'],
        date: todayDate,
        time: '11:30 AM',
        status: 'scheduled',
        total: 450,
        paymentStatus: 'pending',
        paidAmount: 0,
        bookingMode: 'offline',
        notes: 'Styling & Beard Trim: Vikram Malhotra (+91 98765 43299)',
        materialsUsed: []
      },
      // 4. Deepak Verma - Shop 2 (Today's Booking)
      {
        id: 'apt-demo-deepak-1',
        customerId: 'cust-demo-1',
        employeeId: '4',
        shopId: '2',
        serviceIds: ['1'],
        date: todayDate,
        time: '02:00 PM',
        status: 'scheduled',
        total: 600,
        paymentStatus: 'pending',
        paidAmount: 0,
        bookingMode: 'offline',
        notes: 'Signature Cut: Ananya Gupta (+91 98765 43210)',
        materialsUsed: []
      },
      // 5. Deepak Verma - Shop 2 (History Booking)
      {
        id: 'apt-demo-2',
        customerId: 'cust-demo-1',
        employeeId: '4',
        shopId: '2',
        serviceIds: ['2'],
        date: new Date(Date.now() - 86400000 * 4).toISOString().split('T')[0],
        time: '02:30 PM',
        status: 'completed',
        total: 1350,
        paymentStatus: 'completed',
        paidAmount: 1350,
        bookingMode: 'offline',
        notes: 'Previous visit at Bandra West: Ananya Gupta (+91 98765 43210)',
        materialsUsed: []
      },

      // --- Additional Real Historical Completed Appointments for Payments Tally ---
      // Priyanka Patil (Shop 1 - id: 1)
      {
        id: 'apt-tally-priyanka-1',
        customerId: 'cust-demo-1',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['1', '2'],
        date: `${ym}-02`,
        time: '11:00 AM',
        status: 'completed',
        total: 1200,
        paymentStatus: 'completed',
        paidAmount: 1200,
        bookingMode: 'offline',
        notes: 'Complete Hair & Beard styling'
      },
      {
        id: 'apt-tally-priyanka-2',
        customerId: 'cust-demo-1',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['3'],
        date: `${ym}-05`,
        time: '01:30 PM',
        status: 'completed',
        total: 2500,
        paymentStatus: 'completed',
        paidAmount: 2500,
        bookingMode: 'offline',
        notes: 'Bridal glow treatment'
      },
      {
        id: 'apt-tally-priyanka-3',
        customerId: 'cust-demo-2',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-08`,
        time: '03:00 PM',
        status: 'completed',
        total: 1800,
        paymentStatus: 'completed',
        paidAmount: 1800,
        bookingMode: 'offline',
        notes: 'Keratin express treatment'
      },
      {
        id: 'apt-tally-priyanka-4',
        customerId: 'cust-demo-1',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-12`,
        time: '04:30 PM',
        status: 'completed',
        total: 3200,
        paymentStatus: 'completed',
        paidAmount: 3200,
        bookingMode: 'offline',
        notes: 'Full hair coloring & highlights'
      },
      {
        id: 'apt-tally-priyanka-5',
        customerId: 'cust-demo-2',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-15`,
        time: '02:00 PM',
        status: 'completed',
        total: 2100,
        paymentStatus: 'completed',
        paidAmount: 2100,
        bookingMode: 'offline',
        notes: 'Deluxe hair spa session'
      },
      // Excluded cancelled appointment for verification
      {
        id: 'apt-tally-priyanka-cancelled',
        customerId: 'cust-demo-1',
        employeeId: '1',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-10`,
        time: '10:00 AM',
        status: 'cancelled',
        total: 1500,
        paymentStatus: 'pending',
        paidAmount: 0,
        bookingMode: 'offline',
        notes: 'Client cancelled due to weather'
      },

      // Rahul Sharma (Shop 1 - id: 2)
      {
        id: 'apt-tally-rahul-1',
        customerId: 'cust-demo-2',
        employeeId: '2',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-01`,
        time: '12:00 PM',
        status: 'completed',
        total: 950,
        paymentStatus: 'completed',
        paidAmount: 950,
        bookingMode: 'offline',
        notes: 'Classic haircut & scalp massage'
      },
      {
        id: 'apt-tally-rahul-2',
        customerId: 'cust-demo-2',
        employeeId: '2',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-04`,
        time: '02:30 PM',
        status: 'completed',
        total: 1400,
        paymentStatus: 'completed',
        paidAmount: 1400,
        bookingMode: 'offline',
        notes: 'Beard grooming & detan facial'
      },
      {
        id: 'apt-tally-rahul-3',
        customerId: 'cust-demo-1',
        employeeId: '2',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-07`,
        time: '05:00 PM',
        status: 'completed',
        total: 1600,
        paymentStatus: 'completed',
        paidAmount: 1600,
        bookingMode: 'offline',
        notes: 'Hair styling & wash'
      },
      {
        id: 'apt-tally-rahul-4',
        customerId: 'cust-demo-2',
        employeeId: '2',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-10`,
        time: '03:15 PM',
        status: 'completed',
        total: 2200,
        paymentStatus: 'completed',
        paidAmount: 2200,
        bookingMode: 'offline',
        notes: 'Special styling package'
      },
      {
        id: 'apt-tally-rahul-5',
        customerId: 'cust-demo-1',
        employeeId: '2',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-14`,
        time: '06:00 PM',
        status: 'completed',
        total: 1850,
        paymentStatus: 'completed',
        paidAmount: 1850,
        bookingMode: 'offline',
        notes: 'Beard trim & facial combo'
      },

      // Sneha Kapur (Shop 1 - id: 3)
      {
        id: 'apt-tally-sneha-1',
        customerId: 'cust-demo-1',
        employeeId: '3',
        shopId: '1',
        serviceIds: ['3'],
        date: `${ym}-03`,
        time: '01:00 PM',
        status: 'completed',
        total: 1500,
        paymentStatus: 'completed',
        paidAmount: 1500,
        bookingMode: 'offline',
        notes: 'Herbal radiance facial'
      },
      {
        id: 'apt-tally-sneha-2',
        customerId: 'cust-demo-2',
        employeeId: '3',
        shopId: '1',
        serviceIds: ['3'],
        date: `${ym}-06`,
        time: '04:00 PM',
        status: 'completed',
        total: 2800,
        paymentStatus: 'completed',
        paidAmount: 2800,
        bookingMode: 'offline',
        notes: 'Complete skin rejuvenation'
      },
      {
        id: 'apt-tally-sneha-3',
        customerId: 'cust-demo-1',
        employeeId: '3',
        shopId: '1',
        serviceIds: ['3'],
        date: `${ym}-09`,
        time: '11:30 AM',
        status: 'completed',
        total: 1950,
        paymentStatus: 'completed',
        paidAmount: 1950,
        bookingMode: 'offline',
        notes: 'Aromatherapy head & neck massage'
      },
      {
        id: 'apt-tally-sneha-4',
        customerId: 'cust-demo-2',
        employeeId: '3',
        shopId: '1',
        serviceIds: ['3'],
        date: `${ym}-13`,
        time: '03:45 PM',
        status: 'completed',
        total: 2400,
        paymentStatus: 'completed',
        paidAmount: 2400,
        bookingMode: 'offline',
        notes: 'Deep cleansing gold facial'
      },

      // Amit Trivedi (Shop 1 - id: 6)
      {
        id: 'apt-tally-amit-1',
        customerId: 'cust-demo-2',
        employeeId: '6',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-02`,
        time: '02:00 PM',
        status: 'completed',
        total: 1100,
        paymentStatus: 'completed',
        paidAmount: 1100,
        bookingMode: 'offline',
        notes: 'Layered hair cut & blowdry'
      },
      {
        id: 'apt-tally-amit-2',
        customerId: 'cust-demo-1',
        employeeId: '6',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-06`,
        time: '05:30 PM',
        status: 'completed',
        total: 1750,
        paymentStatus: 'completed',
        paidAmount: 1750,
        bookingMode: 'offline',
        notes: 'Hair strengthening spa'
      },
      {
        id: 'apt-tally-amit-3',
        customerId: 'cust-demo-2',
        employeeId: '6',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-11`,
        time: '01:15 PM',
        status: 'completed',
        total: 2300,
        paymentStatus: 'completed',
        paidAmount: 2300,
        bookingMode: 'offline',
        notes: 'Hair smoothening touchup'
      },
      {
        id: 'apt-tally-amit-4',
        customerId: 'cust-demo-1',
        employeeId: '6',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-16`,
        time: '04:00 PM',
        status: 'completed',
        total: 1600,
        paymentStatus: 'completed',
        paidAmount: 1600,
        bookingMode: 'offline',
        notes: 'Senior stylist trim and styling'
      },

      // Ritu Nair (Shop 1 - id: 7)
      {
        id: 'apt-tally-ritu-1',
        customerId: 'cust-demo-1',
        employeeId: '7',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-04`,
        time: '11:00 AM',
        status: 'completed',
        total: 2100,
        paymentStatus: 'completed',
        paidAmount: 2100,
        bookingMode: 'offline',
        notes: 'Global hair color root touchup'
      },
      {
        id: 'apt-tally-ritu-2',
        customerId: 'cust-demo-2',
        employeeId: '7',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-08`,
        time: '03:00 PM',
        status: 'completed',
        total: 3500,
        paymentStatus: 'completed',
        paidAmount: 3500,
        bookingMode: 'offline',
        notes: 'Party glam makeup & hair setting'
      },
      {
        id: 'apt-tally-ritu-3',
        customerId: 'cust-demo-1',
        employeeId: '7',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-12`,
        time: '01:30 PM',
        status: 'completed',
        total: 1900,
        paymentStatus: 'completed',
        paidAmount: 1900,
        bookingMode: 'offline',
        notes: 'Balayage highlight toning'
      },
      {
        id: 'apt-tally-ritu-4',
        customerId: 'cust-demo-2',
        employeeId: '7',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-17`,
        time: '05:00 PM',
        status: 'completed',
        total: 2800,
        paymentStatus: 'completed',
        paidAmount: 2800,
        bookingMode: 'offline',
        notes: 'Pre-wedding photoshoot makeup'
      },

      // Tejas Sasane (Shop 1 - id: staff-admin-1, ADMIN_STAFF)
      {
        id: 'apt-tally-tejas-1',
        customerId: 'cust-demo-1',
        employeeId: 'staff-admin-1',
        shopId: '1',
        serviceIds: ['1', '2'],
        date: `${ym}-03`,
        time: '11:00 AM',
        status: 'completed',
        total: 2500,
        paymentStatus: 'completed',
        paidAmount: 2500,
        bookingMode: 'offline',
        notes: 'VIP Hair & Beard styling by Tejas Sasane (Admin)'
      },
      {
        id: 'apt-tally-tejas-2',
        customerId: 'cust-demo-2',
        employeeId: 'staff-admin-1',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-09`,
        time: '02:30 PM',
        status: 'completed',
        total: 3500,
        paymentStatus: 'completed',
        paidAmount: 3500,
        bookingMode: 'offline',
        notes: 'Master Color & Treatment by Tejas Sasane (Admin)'
      },
      {
        id: 'apt-tally-tejas-3',
        customerId: 'cust-demo-1',
        employeeId: 'staff-admin-1',
        shopId: '1',
        serviceIds: ['3'],
        date: `${ym}-15`,
        time: '04:00 PM',
        status: 'completed',
        total: 2000,
        paymentStatus: 'completed',
        paidAmount: 2000,
        bookingMode: 'offline',
        notes: 'Signature Styling session by Tejas Sasane (Admin)'
      },

      // Rajesh Khanna (Shop 1 - id: mgr-1-staff, MANAGER_STAFF)
      {
        id: 'apt-tally-rajesh-1',
        customerId: 'cust-demo-2',
        employeeId: 'mgr-1-staff',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-04`,
        time: '10:30 AM',
        status: 'completed',
        total: 1800,
        paymentStatus: 'completed',
        paidAmount: 1800,
        bookingMode: 'offline',
        notes: 'Precision Haircut by Rajesh Khanna (Manager)'
      },
      {
        id: 'apt-tally-rajesh-2',
        customerId: 'cust-demo-1',
        employeeId: 'mgr-1-staff',
        shopId: '1',
        serviceIds: ['2'],
        date: `${ym}-10`,
        time: '01:00 PM',
        status: 'completed',
        total: 2400,
        paymentStatus: 'completed',
        paidAmount: 2400,
        bookingMode: 'offline',
        notes: 'Executive Hair Treatment by Rajesh Khanna (Manager)'
      },
      {
        id: 'apt-tally-rajesh-3',
        customerId: 'cust-demo-2',
        employeeId: 'mgr-1-staff',
        shopId: '1',
        serviceIds: ['1'],
        date: `${ym}-16`,
        time: '03:45 PM',
        status: 'completed',
        total: 1600,
        paymentStatus: 'completed',
        paidAmount: 1600,
        bookingMode: 'offline',
        notes: 'Styling & Beard Care by Rajesh Khanna (Manager)'
      }
    ];

    if (!saved) return defaultAppointments;
    try {
      const parsed = JSON.parse(saved);
      // Ensure seed appointments are present if not already in storage
      const existingIds = new Set(parsed.map((a: Appointment) => a.id));
      let addedAny = false;
      const merged = [...parsed];
      for (const def of defaultAppointments) {
        if (!existingIds.has(def.id)) {
          merged.push(def);
          addedAny = true;
        }
      }
      if (addedAny) {
        try {
          localStorage.setItem('saloniq_appointments', JSON.stringify(merged));
        } catch {
          // Continue with the in-memory appointment state when storage is unavailable.
        }
      }
      return merged;
    } catch {
      return defaultAppointments;
    }
  });
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);
  const [activeShopId, setActiveShopIdState] = useState<number>(() => getActiveShopIdSync());

  useEffect(() => {
    return subscribeToActiveShop((newShopId) => {
      setActiveShopIdState(newShopId);
    });
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) return;
    let active = true;
    const loadAppointments = async () => {
      try {
        const isStaff = isStaffUser();
        const trustedStaffId = getTrustedStaffId();
        const trustedStaffName = getTrustedStaffName();

        let query = supabase
          .from('appointments')
          .select('id, customer_id, customer_name, customer_phone, staff_member_id, employee_id, employee_name, service_ids, appointment_date, appointment_time, status, total, notes, shop_id')
          .eq('shop_id', activeShopId)
          .order('appointment_date', { ascending: false })
          .order('appointment_time', { ascending: true });

        if (isStaff && trustedStaffId) {
          query = query.or(`staff_member_id.eq.${trustedStaffId},employee_id.eq.${trustedStaffId}${trustedStaffName ? `,employee_name.eq.${trustedStaffName}` : ''}`);
        }

        const { data, error } = await query;
        if (error) throw error;
        if (!active) return;
        const localSaved: Appointment[] = JSON.parse(localStorage.getItem('saloniq_appointments') || '[]');
        const fetched = (data || []).map((row: AppointmentRow) => {
          const existing = localSaved.find((a) => a.id === row.id);
          return {
            id: row.id,
            customerId: row.customer_id || '',
            customerName: row.customer_name || existing?.customerName,
            phone: row.customer_phone || existing?.phone,
            employeeId: row.staff_member_id || row.employee_id || row.employee_name || '',
            serviceIds: (row.service_ids || []).map(String),
            date: row.appointment_date,
            time: toDisplayTime(row.appointment_time),
            status: row.status === 'in_progress' ? 'scheduled' : row.status,
            total: Number(row.total || 0),
            notes: row.notes || '',
            materialsUsed: existing?.materialsUsed || [],
            paymentStatus: existing?.paymentStatus || (row.status === 'completed' ? 'completed' : 'pending'),
            paidAmount: existing?.paidAmount !== undefined ? existing.paidAmount : (row.status === 'completed' ? Number(row.total || 0) : 0),
            paymentMethod: existing?.paymentMethod,
            bookingMode: existing?.bookingMode || row.booking_mode || getAppointmentBookingMode(existing || { notes: row.notes }),
            shopId: row.shop_id ? String(row.shop_id) : (existing?.shopId || String(activeShopId)),
          };
        });
        setAppointments(fetched);
        localStorage.setItem('saloniq_appointments', JSON.stringify(fetched));
      } catch (error) {
        reportPersistenceError('appointments.load', error);
      }
    };
    void loadAppointments();

    // 1. Supabase Realtime channel subscription for live appointment synchronization
    const channel = supabase
      .channel(`public:appointments:${activeShopId}`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'appointments' },
        () => {
          void loadAppointments();
        }
      )
      .subscribe();

    // 2. Local window event listener for instant same-browser appointment creation and cancellation
    const handleAppointmentCreated = () => {
      void loadAppointments();
    };
    const handleAppointmentCancelled = () => {
      void loadAppointments();
    };
    window.addEventListener('saloniq_appointment_created', handleAppointmentCreated);
    window.addEventListener('saloniq_appointment_cancelled', handleAppointmentCancelled);
    window.addEventListener('saloniq_appointment_updated', handleAppointmentCreated);

    // 3. Auto-refresh on window focus and visibility change
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void loadAppointments();
      }
    };
    window.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', handleVisibilityChange);

    return () => {
      active = false;
      void supabase.removeChannel(channel);
      window.removeEventListener('saloniq_appointment_created', handleAppointmentCreated);
      window.removeEventListener('saloniq_appointment_cancelled', handleAppointmentCancelled);
      window.removeEventListener('saloniq_appointment_updated', handleAppointmentCreated);
      window.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', handleVisibilityChange);
    };
  }, [activeShopId]);

  const addAppointment = async (newAppointment: Appointment): Promise<Appointment> => {
    const isStaff = isStaffUser();
    const isManager = isManagerShopLocked();
    const trustedStaffId = getTrustedStaffId();
    const targetShopId = newAppointment.shopId || String(activeShopId);
    const safeEmployeeId = isStaff ? (trustedStaffId || newAppointment.employeeId) : newAppointment.employeeId;

    // Cross-shop customer relationship validation
    // Admin has global operational access across all shops and can book any client.
    // For Staff and Manager, restrict cross-shop booking if customer belongs to another branch.
    if ((isStaff || isManager) && newAppointment.customerId) {
      try {
        const storedCustomers = typeof window !== 'undefined' ? localStorage.getItem('saloniq_customers') : null;
        if (storedCustomers) {
          const parsed: Array<{ id: string; shopId?: string }> = JSON.parse(storedCustomers);
          const matchedCust = parsed.find((c) => c.id === newAppointment.customerId);
          if (matchedCust && matchedCust.shopId && String(matchedCust.shopId) !== String(targetShopId)) {
            console.error('[Security Violation] Cannot link customer from shop', matchedCust.shopId, 'to appointment in shop', targetShopId);
            throw new Error(`Unauthorized: Customer belongs to branch ${matchedCust.shopId}, but appointment is in branch ${targetShopId}`);
          }
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.message.includes('Unauthorized')) {
          throw err;
        }
      }
    }

    const appointment: Appointment = { 
      ...newAppointment, 
      id: isUuid(newAppointment.id) ? newAppointment.id : createId(),
      createdAt: newAppointment.createdAt || new Date().toISOString(),
      bookingMode: newAppointment.bookingMode || 'offline',
      shopId: String(targetShopId),
      employeeId: safeEmployeeId,
      customerName: newAppointment.customerName,
      phone: newAppointment.phone,
      employeeName: newAppointment.employeeName
    };

    if (isSupabaseConfigured && supabase) {
      const shopIdNum = Number(targetShopId) || (await getActiveShopId());

      // Safely resolve customer UUID, service names, and staff UUID from database
      const [{ data: customer }, { data: dbServices }, { data: staffMember }] = await Promise.all([
        isUuid(appointment.customerId)
          ? supabase.from('customers').select('id, name, phone, shop_id').eq('id', appointment.customerId).maybeSingle()
          : Promise.resolve({ data: null }),
        supabase.from('services').select('id, service_name, total_price').in('id', appointment.serviceIds.map(Number).filter(Number.isFinite)),
        isUuid(appointment.employeeId)
          ? supabase.from('staff_members').select('id, name').eq('id', appointment.employeeId).maybeSingle()
          : Promise.resolve({ data: null }),
      ]);

      // If customerId is not a UUID, check if a customer with the appointment's phone already exists in the database
      let validCustomerId: string | null = (customer && String(customer.shop_id) === String(shopIdNum))
        ? customer.id
        : null;

      if (!validCustomerId && appointment.phone) {
        try {
          const cleanPhone = appointment.phone.replace(/\D/g, '');
          const normPhone = cleanPhone.length >= 10 ? cleanPhone.slice(-10) : cleanPhone;
          const { data: matchedCust } = await supabase
            .from('customers')
            .select('id, name, phone, shop_id')
            .or(`phone.eq.${appointment.phone},phone.ilike.%${normPhone}%`)
            .maybeSingle();
          if (matchedCust?.id && isUuid(matchedCust.id)) {
            validCustomerId = matchedCust.id;
          }
        } catch {
          // best-effort lookup
        }
      }

      const resolvedServiceNames = appointment.serviceIds.map(id =>
        dbServices?.find((item: { id: string | number; service_name: string }) => String(item.id) === String(id))?.service_name || id
      );
      const serviceNames = (appointment.serviceNames && appointment.serviceNames.length > 0)
        ? appointment.serviceNames
        : resolvedServiceNames;

      const customerName = appointment.customerName || customer?.name || 'Walk-in Customer';
      const customerPhone = appointment.phone || customer?.phone || null;
      const employeeName = appointment.employeeName || staffMember?.name || (isUuid(appointment.employeeId) ? null : appointment.employeeId) || null;

      const dbPayload = {
        id: appointment.id,
        shop_id: shopIdNum,
        customer_id: validCustomerId,
        customer_name: customerName,
        customer_phone: customerPhone,
        staff_member_id: isUuid(appointment.employeeId) ? appointment.employeeId : null,
        employee_id: appointment.employeeId || null,
        employee_name: employeeName,
        staff_name: employeeName,
        service_ids: appointment.serviceIds.map(Number).filter(Number.isFinite),
        service_names: serviceNames,
        service_name: serviceNames.join(', '),
        appointment_date: appointment.date,
        appointment_time: toDatabaseTime(appointment.time),
        status: appointment.status,
        total: appointment.total,
        notes: appointment.notes,
      };

      console.log('[AppointmentCreation] Persisting to Supabase appointments table:', {
        id: dbPayload.id,
        shop_id: dbPayload.shop_id,
        customer_name: dbPayload.customer_name,
        employee_name: dbPayload.employee_name,
        date: dbPayload.appointment_date,
        time: dbPayload.appointment_time,
        total: dbPayload.total
      });

      const { data: insertedRow, error: insertError } = await supabase
        .from('appointments')
        .insert(dbPayload)
        .select()
        .single();

      if (insertError) {
        console.error('[AppointmentCreation] Supabase insert failed:', insertError);
        reportPersistenceError('appointments.add', insertError);
        throw new Error(`Failed to save appointment to database: ${insertError.message || 'Database error'}`);
      }

      console.log('[AppointmentCreation] Successfully persisted to Supabase:', insertedRow?.id);
    }

    // Now that database persistence has succeeded (or Supabase is unconfigured), update state & localStorage
    setAppointments(prev => {
      const updated = [appointment, ...prev.filter(a => a.id !== appointment.id)];
      localStorage.setItem('saloniq_appointments', JSON.stringify(updated));
      return updated;
    });

    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('saloniq_appointment_created', { detail: appointment }));
    }

    return appointment;
  };

  const updateAppointment = (id: string, updates: Partial<Appointment>) => {
    const isStaff = isStaffUser();
    const sanitizedUpdates = { ...updates };
    if (isStaff) {
      delete sanitizedUpdates.shopId;
      delete sanitizedUpdates.employeeId;
    }

    setAppointments(prev => {
      const updated = prev.map(appt => appt.id === id ? { ...appt, ...sanitizedUpdates } : appt);
      localStorage.setItem('saloniq_appointments', JSON.stringify(updated));
      return updated;
    });

    if (!isSupabaseConfigured || !supabase) return;

    const dbUpdates: Record<string, unknown> = {};
    if (updates.customerId !== undefined) dbUpdates.customer_id = isUuid(updates.customerId) ? updates.customerId : null;
    if (updates.customerName !== undefined) dbUpdates.customer_name = updates.customerName;
    if (updates.phone !== undefined) dbUpdates.customer_phone = updates.phone;
    if (updates.employeeId !== undefined && !isStaff) dbUpdates.staff_member_id = isUuid(updates.employeeId) ? updates.employeeId : null;
    if (updates.serviceIds !== undefined) dbUpdates.service_ids = updates.serviceIds.map(Number).filter(Number.isFinite);
    if (updates.date !== undefined) dbUpdates.appointment_date = updates.date;
    if (updates.time !== undefined) dbUpdates.appointment_time = toDatabaseTime(updates.time);
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.total !== undefined) dbUpdates.total = updates.total;
    if (updates.notes !== undefined) dbUpdates.notes = updates.notes;
    if (updates.shopId !== undefined && !isStaff) dbUpdates.shop_id = updates.shopId;
    dbUpdates.updated_at = new Date().toISOString();

    void (async () => {
      try {
        if (updates.serviceIds !== undefined && updates.serviceIds.length > 0) {
          const numericIds = updates.serviceIds.map(Number).filter(Number.isFinite);
          if (numericIds.length > 0) {
            const { data: dbServices } = await supabase
              .from('services')
              .select('id, service_name')
              .in('id', numericIds);
            const serviceNames = updates.serviceIds.map(id =>
              dbServices?.find((s: ServiceNameRow) => String(s.id) === id)?.service_name || id
            );
            dbUpdates.service_names = serviceNames;
          }
        }
        const { error } = await supabase.from('appointments').update(dbUpdates).eq('id', id);
        if (error) reportPersistenceError('appointments.update', error);
      } catch (err) {
        reportPersistenceError('appointments.update', err);
      }
    })();
  };

  const trustedStaffId = getTrustedStaffId();
  const trustedStaffName = getTrustedStaffName();
  const isStaff = isStaffUser() || (typeof window !== 'undefined' && window.location.pathname.startsWith('/staff'));

  let effectiveStaffId = trustedStaffId;
  let effectiveStaffName = trustedStaffName;
  if (!effectiveStaffId || !effectiveStaffName) {
    try {
      const stored = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
      if (stored) {
        const u = JSON.parse(stored);
        if (u.staffId) effectiveStaffId = String(u.staffId);
        if (u.staffName) effectiveStaffName = u.staffName;
        if (!effectiveStaffId && u.userName) {
          if (u.userName.toLowerCase().includes('deepak')) {
            effectiveStaffId = '4';
            effectiveStaffName = 'Deepak Verma';
          } else if (u.userName.toLowerCase().includes('rahul')) {
            effectiveStaffId = '2';
            effectiveStaffName = 'Rahul Sharma';
          } else if (u.userName.toLowerCase().includes('priyanka')) {
            effectiveStaffId = '1';
            effectiveStaffName = 'Priyanka Patil';
          }
        }
      }
    } catch {
      // Missing or invalid cached user data is handled by the existing fallback.
    }
  }

  const shopIsolatedAppointments = appointments.filter(a => {
    if (Number(a.shopId || 1) !== activeShopId) return false;

    if (isStaff) {
      if (!effectiveStaffId && !effectiveStaffName) return false;
      const isStaffMatch = (effectiveStaffId && String(a.employeeId || '').toLowerCase() === String(effectiveStaffId).toLowerCase()) ||
        (effectiveStaffName && String(a.employeeId || '').toLowerCase() === String(effectiveStaffName).toLowerCase());
      if (!isStaffMatch) return false;
    }

    return true;
  });

  return (
    <AppointmentsContext.Provider 
      value={{ 
        appointments: shopIsolatedAppointments, 
        selectedCustomerId,
        setSelectedCustomerId,
        addAppointment, 
        updateAppointment 
      }}
    >
      {children}
    </AppointmentsContext.Provider>
  );
}

export function useAppointments() {
  const context = useContext(AppointmentsContext);
  if (context === undefined) {
    throw new Error('useAppointments must be used within an AppointmentsProvider');
  }
  return context;
}
