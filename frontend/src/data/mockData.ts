// Mock data for the salon management system

// Helper function to get date strings for today and the last 3 days
const getDateStrings = () => {
  const today = new Date();
  const dates = [today.toISOString().split('T')[0]];
  
  for (let i = 1; i <= 3; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() - i);
    dates.push(date.toISOString().split('T')[0]);
  }
  
  return dates;
};

const [todayStr, yesterday, twoDaysAgo, threeDaysAgo] = getDateStrings();

export interface Customer {
  id: string;
  name: string;
  phone: string;
  email: string;
  gender: 'male' | 'female';
  visitCount: number;
  lastVisit: string;
  totalSpent: number;
  pendingAmount?: number;
  preferredServices: string[];
  notes: string;
  photo: string;
}

export interface Employee {
  id: string;
  name: string;
  role: string;
  specialties: string[];
  rating: number;
  photo: string;
  available: boolean;
  nextAvailable: string;
  workingHours: {
    start: string;
    end: string;
  };
}

export interface Service {
  id: string;
  name: string;
  duration: number;
  price: number;
  category: string;
  description: string;
}

export interface Product {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  stock: number;
  description: string;
  brand: string;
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
}

export type PaymentMethod = 'cash' | 'card' | 'upi';
export type PaymentStatus = 'pending' | 'completed' | 'failed' | 'cancelled';

export interface Transaction {
  id: string;
  customerId: string;
  employeeId: string;
  type: 'service' | 'product';
  items: Array<{
    id: string;
    name: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  paymentMethod: PaymentMethod;
  date: string;
}

export interface TallyItem {
  id: string;
  date: string;
  time: string;
  customerName: string;
  customerPhone: string;
  staffName: string;
  services: { name: string; price: number }[];
  totalCost: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  paymentDate: string;
  upiTransactionId?: string;
  shopId?: string;
  shop_id?: string | number;
}

export const mockTallyItems: TallyItem[] = [
  {
    id: 't-today-1',
    date: todayStr,
    time: '10:15 AM',
    customerName: 'Rahul Deshpande',
    customerPhone: '+91 98765 43210',
    staffName: 'John Smith',
    services: [
      { name: 'Haircut & Style', price: 1500 },
      { name: 'Hair Color', price: 3000 }
    ],
    totalCost: 4500,
    paymentMethod: 'card',
    paymentStatus: 'completed',
    paymentDate: todayStr,
    upiTransactionId: undefined
  },
  {
    id: 't-today-2',
    date: todayStr,
    time: '01:30 PM',
    customerName: 'Priya Patel',
    customerPhone: '+91 98765 43211',
    staffName: 'Sarah Johnson',
    services: [
      { name: 'Facial Treatment', price: 2000 },
      { name: 'Eyebrow Threading', price: 500 }
    ],
    totalCost: 2500,
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    paymentDate: todayStr,
    upiTransactionId: 'UPI987654321'
  },
  {
    id: 't-today-3',
    date: todayStr,
    time: '03:45 PM',
    customerName: 'Ishaan Patel',
    customerPhone: '+91 88776 65544',
    staffName: 'Mike Brown',
    services: [
      { name: 'Hair Spa', price: 2000 },
      { name: 'Beard Trim', price: 500 }
    ],
    totalCost: 2500,
    paymentMethod: 'cash',
    paymentStatus: 'pending',
    paymentDate: todayStr,
    upiTransactionId: undefined
  },
  {
    id: '1',
    date: yesterday,
    time: '10:30 AM',
    customerName: 'Rahul Deshpande',
    customerPhone: '+91 98765 43210',
    staffName: 'John Smith',
    services: [
      { name: 'Haircut & Style', price: 1500 },
      { name: 'Hair Color', price: 3000 }
    ],
    totalCost: 4500,
    paymentMethod: 'card',
    paymentStatus: 'completed',
    paymentDate: yesterday,
    upiTransactionId: undefined
  },
  {
    id: '2',
    date: yesterday,
    time: '2:45 PM',
    customerName: 'Priya Patel',
    customerPhone: '+91 98765 43211',
    staffName: 'Sarah Johnson',
    services: [
      { name: 'Facial Treatment', price: 2000 },
      { name: 'Eyebrow Threading', price: 500 }
    ],
    totalCost: 2500,
    paymentMethod: 'upi',
    paymentStatus: 'completed',
    paymentDate: yesterday,
    upiTransactionId: 'UPI123456789'
  },
  {
    id: '3',
    date: twoDaysAgo,
    time: '11:15 AM',
    customerName: 'Aarav Sharma',
    customerPhone: '+91 98765 43212',
    staffName: 'Mike Brown',
    services: [
      { name: 'Hair Spa', price: 2500 },
      { name: 'Beard Trim', price: 800 }
    ],
    totalCost: 3300,
    paymentMethod: 'cash',
    paymentStatus: 'completed',
    paymentDate: twoDaysAgo,
    upiTransactionId: undefined
  }
];

// Mock customers
export const mockCustomers: Customer[] = [
  {
    id: '1',
    name: 'Rahul Deshpande',
    phone: '+91 98765 43210',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754297/saloniq/admin/customers/customer_1.jpg',
    email: 'rahul.d@example.com',
    gender: 'male',
    visitCount: 12,
    lastVisit: '2024-06-28',
    totalSpent: 12500,
    preferredServices: ['Haircut & Style', 'Hair Color'],
    notes: 'Prefers natural hair colors, allergic to ammonia'
  },
  {
    id: '2',
    name: 'Priya Patel',
    phone: '+91 98765 43211',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754317/saloniq/admin/customers/customer_2.jpg',
    email: 'priya.j@example.com',
    gender: 'female',
    visitCount: 8,
    lastVisit: '2024-06-25',
    totalSpent: 8900,
    preferredServices: ['Facial Treatment', 'Eyebrow Threading'],
    notes: 'Sensitive skin, prefers organic products'
  },
  {
    id: '3',
    name: 'Aarav Sharma',
    phone: '+91 98765 43212',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754329/saloniq/admin/customers/customer_3.png',
    email: 'aarav.s@example.com',
    gender: 'male',
    visitCount: 5,
    lastVisit: '2024-06-29',
    totalSpent: 4500,
    preferredServices: ['Hair Spa', 'Beard Trim'],
    notes: 'Prefers morning appointments'
  },
  {
    id: '4',
    name: 'Ishaan Patel',
    phone: '+91 88776 65544',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754332/saloniq/admin/customers/customer_4.png',
    email: 'ishaan.p@example.com',
    gender: 'male',
    visitCount: 3,
    lastVisit: '2024-06-27',
    totalSpent: 3200,
    preferredServices: ['Haircut & Style', 'Hair Color'],
    notes: 'Likes to try new styles'
  },
  {
    id: '5',
    name: 'Ananya Gupta',
    phone: '+91 99887 76655',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754333/saloniq/admin/customers/customer_5.jpg',
    email: 'ananya.g@example.com',
    gender: 'female',
    visitCount: 10,
    lastVisit: '2024-06-30',
    totalSpent: 15000,
    preferredServices: ['Bridal Makeup', 'Hair Styling'],
    notes: 'VIP customer, books in advance'
  },
  {
    id: '6',
    name: 'Vihaan Kumar',
    phone: '+91 98765 43211',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754335/saloniq/admin/customers/customer_6.jpg',
    email: 'vihaan.k@example.com',
    gender: 'male',
    visitCount: 7,
    lastVisit: '2024-06-26',
    totalSpent: 5600,
    preferredServices: ['Haircut', 'Facial'],
    notes: 'Prefers senior stylist'
  },
  {
    id: '7',
    name: 'Aditi Nair',
    phone: '+91 88776 65545',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754338/saloniq/admin/customers/customer_7.png',
    email: 'aditi.n@example.com',
    gender: 'female',
    visitCount: 2,
    lastVisit: '2024-06-28',
    totalSpent: 1800,
    preferredServices: ['Manicure', 'Pedicure'],
    notes: 'First time customer, interested in packages'
  },
  {
    id: '8',
    name: 'Arjun Singh',
    phone: '+91 99887 76656',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754340/saloniq/admin/customers/customer_8.jpg',
    email: 'arjun.s@example.com',
    gender: 'male',
    visitCount: 15,
    lastVisit: '2024-06-29',
    totalSpent: 22000,
    preferredServices: ['Hair Color', 'Hair Treatment'],
    notes: 'Regular customer, refers friends'
  },
  {
    id: '9',
    name: 'Saanvi Iyer',
    phone: '+91 98765 43218',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754342/saloniq/admin/customers/customer_9.jpg',
    email: 'saanvi.i@example.com',
    gender: 'female',
    visitCount: 4,
    lastVisit: '2024-06-25',
    totalSpent: 3200,
    preferredServices: ['Threading', 'Facial'],
    notes: 'Prefers female staff'
  },
  {
    id: '10',
    name: 'Vivaan Joshi',
    phone: '+91 88776 65546',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754299/saloniq/admin/customers/customer_10.jpg',
    email: 'vivaan.j@example.com',
    gender: 'male',
    visitCount: 1,
    lastVisit: '2024-06-30',
    totalSpent: 800,
    preferredServices: ['Haircut'],
    notes: 'New customer, walk-in'
  },
  {
    id: '11',
    name: 'Anika Reddy',
    phone: '+91 99887 76657',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754300/saloniq/admin/customers/customer_11.jpg',
    email: 'anika.r@example.com',
    gender: 'female',
    visitCount: 9,
    lastVisit: '2024-06-29',
    totalSpent: 12500,
    preferredServices: ['Keratin Treatment', 'Hair Spa'],
    notes: 'Comes every month for treatments'
  },
  {
    id: '12',
    name: 'Reyansh Malhotra',
    phone: '+91 98765 43213',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754302/saloniq/admin/customers/customer_12.jpg',
    email: 'reyansh.m@example.com',
    gender: 'male',
    visitCount: 6,
    lastVisit: '2024-06-27',
    totalSpent: 4800,
    preferredServices: ['Beard Styling', 'Haircut'],
    notes: 'Prefers specific barber'
  },
  {
    id: '13',
    name: 'Sara Khan',
    phone: '+91 88776 65547',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754304/saloniq/admin/customers/customer_13.jpg',
    email: 'sara.k@example.com',
    gender: 'female',
    visitCount: 3,
    lastVisit: '2024-06-26',
    totalSpent: 2700,
    preferredServices: ['Bridal Makeup', 'Hair Styling'],
    notes: 'Books for special occasions'
  },
  {
    id: '14',
    name: 'Ayaan Kapoor',
    phone: '+91 99887 76658',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754305/saloniq/admin/customers/customer_14.jpg',
    email: 'ayaan.k@example.com',
    gender: 'male',
    visitCount: 11,
    lastVisit: '2024-06-30',
    totalSpent: 16500,
    preferredServices: ['Hair Color', 'Hair Treatment'],
    notes: 'VIP customer, prefers organic products'
  },
  {
    id: '15',
    name: 'Kavya Nair',
    phone: '+91 98765 43214',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754307/saloniq/admin/customers/customer_15.jpg',
    email: 'kavya.n@example.com',
    gender: 'female',
    visitCount: 2,
    lastVisit: '2024-06-28',
    totalSpent: 1200,
    preferredServices: ['Threading', 'Facial'],
    notes: 'New customer, interested in packages'
  },
  {
    id: '16',
    name: 'Advait Desai',
    phone: '+91 88776 65548',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754309/saloniq/admin/customers/customer_16.jpg',
    email: 'advait.d@example.com',
    gender: 'male',
    visitCount: 8,
    lastVisit: '2024-06-29',
    totalSpent: 9600,
    preferredServices: ['Haircut', 'Beard Trim'],
    notes: 'Regular customer, refers colleagues'
  },
  {
    id: '17',
    name: 'Anvi Choudhary',
    phone: '+91 99887 76659',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754311/saloniq/admin/customers/customer_17.jpg',
    email: 'anvi.c@example.com',
    gender: 'female',
    visitCount: 5,
    lastVisit: '2024-06-27',
    totalSpent: 3800,
    preferredServices: ['Manicure', 'Pedicure'],
    notes: 'Prefers specific nail artist'
  },
  {
    id: '18',
    name: 'Dhruv Mehta',
    phone: '+91 98765 43215',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754312/saloniq/admin/customers/customer_18.jpg',
    email: 'dhruv.m@example.com',
    gender: 'male',
    visitCount: 12,
    lastVisit: '2024-06-30',
    totalSpent: 14200,
    preferredServices: ['Hair Spa', 'Facial'],
    notes: 'VIP customer, books in advance'
  },
  {
    id: '19',
    name: 'Ira Khanna',
    phone: '+91 88776 65549',
    email: 'ira.k@example.com',
    gender: 'female',
    visitCount: 1,
    lastVisit: '2024-06-29',
    totalSpent: 1500,
    preferredServices: ['Haircut', 'Blow Dry'],
    notes: 'New customer, walk-in',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754314/saloniq/admin/customers/customer_19.jpg'
  },
  {
    id: '20',
    name: 'Kabir Sethi',
    phone: '+91 99887 76660',
    email: 'kabir.s@example.com',
    gender: 'male',
    visitCount: 7,
    lastVisit: '2024-06-28',
    totalSpent: 5200,
    preferredServices: ['Hair Color', 'Haircut'],
    notes: 'Regular customer, prefers specific stylist',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754319/saloniq/admin/customers/customer_20.png'
  },
  {
    id: '21',
    name: 'Myra Agarwal',
    phone: '+91 98765 43216',
    email: 'myra.a@example.com',
    gender: 'female',
    visitCount: 3,
    lastVisit: '2024-06-27',
    totalSpent: 2900,
    preferredServices: ['Facial', 'Threading'],
    notes: 'Interested in monthly packages',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754321/saloniq/admin/customers/customer_21.jpg'
  },
  {
    id: '22',
    name: 'Vihaan Reddy',
    phone: '+91 88776 65550',
    email: 'vihaan.r@example.com',
    gender: 'male',
    visitCount: 9,
    lastVisit: '2024-06-30',
    totalSpent: 10800,
    preferredServices: ['Hair Treatment', 'Beard Styling'],
    notes: 'Regular customer, refers friends',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754323/saloniq/admin/customers/customer_22.jpg'
  },
  {
    id: '23',
    name: 'Ananya Malhotra',
    phone: '+91 99887 76661',
    email: 'ananya.m@example.com',
    gender: 'female',
    visitCount: 4,
    lastVisit: '2024-06-29',
    totalSpent: 3400,
    preferredServices: ['Bridal Makeup', 'Hair Styling'],
    notes: 'Books for special occasions',
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754325/saloniq/admin/customers/customer_23.jpg'
  }
];

// Mock employees
export const mockEmployees: Employee[] = [
  {
    id: '1',
    name: 'Rajesh Kulkarni',
    role: 'Senior Stylist',
    specialties: ['Hair Coloring', 'Balayage', 'Ombre'],
    rating: 4.9,
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754345/saloniq/admin/staff/staff_1a.png',
    available: true,
    nextAvailable: '2024-07-05T14:30:00',
    workingHours: {
      start: '09:00',
      end: '18:00'
    }
  },
  {
    id: '2',
    name: 'Priyanka Patil',
    role: 'Master Barber',
    specialties: ['Beard Trim', 'Classic Cuts', 'Hot Towel Shave'],
    rating: 4.8,
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754350/saloniq/admin/staff/staff_2a.png',
    available: true,
    nextAvailable: '2024-07-04T11:00:00',
    workingHours: {
      start: '10:00',
      end: '19:00'
    }
  },
  {
    id: '3',
    name: 'Sandeep Deshmukh',
    role: 'Spa Therapist',
    specialties: ['Deep Tissue Massage', 'Facials', 'Waxing'],
    rating: 4.7,
    photo: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754351/saloniq/admin/staff/staff_3a.jpg',
    available: false,
    nextAvailable: '2024-07-06T10:00:00',
    workingHours: {
      start: '11:00',
      end: '20:00'
    }
  }
];

// Mock services
export const mockServices: Service[] = [
  // A. Hair Services
  { id: '1', name: 'Basic Haircut', duration: 30, price: 200, category: 'Hair Services', description: 'Standard haircut and shape-up' },
  { id: '2', name: 'Premium Haircut', duration: 45, price: 350, category: 'Hair Services', description: 'Precision haircut, hair wash, and blow dry styling' },
  { id: '3', name: 'Hair Wash', duration: 15, price: 100, category: 'Hair Services', description: 'Refreshing hair cleanse with premium shampoo and conditioner' },
  { id: '4', name: 'Hair Styling', duration: 30, price: 300, category: 'Hair Services', description: 'Custom blow dry and heat styling for occasions' },
  { id: '5', name: 'Blow Dry', duration: 30, price: 250, category: 'Hair Services', description: 'Classic blow dry for bounce, volume, and smoothness' },
  { id: '6', name: 'Hair Spa', duration: 60, price: 700, category: 'Hair Services', description: 'Deep conditioning therapy, steam, and relaxing scalp massage' },
  { id: '7', name: 'Hair Coloring', duration: 90, price: 1200, category: 'Hair Services', description: 'Root touch-up or global coloring with rich shades' },
  { id: '8', name: 'Hair Smoothening', duration: 120, price: 2500, category: 'Hair Services', description: 'Keratin-infused smoothening for frizz-free silky hair' },
  { id: '9', name: 'Hair Straightening', duration: 120, price: 2000, category: 'Hair Services', description: 'Thermal or chemical permanent straightening treatment' },
  { id: '10', name: 'Beard Trim', duration: 15, price: 100, category: 'Hair Services', description: 'Quick beard shape-up and line trimming' },
  { id: '11', name: 'Beard Styling', duration: 20, price: 200, category: 'Hair Services', description: 'Detailed beard grooming with hot towel and beard oil' },

  // B. Skin and Facial Services
  { id: '12', name: 'Cleanup', duration: 30, price: 400, category: 'Skin and Facial Services', description: 'Basic skin pore cleansing, exfoliation, and blackhead removal' },
  { id: '13', name: 'Basic Facial', duration: 45, price: 600, category: 'Skin and Facial Services', description: 'Gentle hydrating facial for everyday glow and refreshment' },
  { id: '14', name: 'Premium Facial', duration: 60, price: 1200, category: 'Skin and Facial Services', description: 'Luxury anti-aging and brightening facial with collagen mask' },
  { id: '15', name: 'De-Tan Treatment', duration: 30, price: 500, category: 'Skin and Facial Services', description: 'Instant sun damage removal and skin tone evening pack' },
  { id: '16', name: 'Face Bleach', duration: 20, price: 250, category: 'Skin and Facial Services', description: 'Gentle herbal face bleaching for instant brightness' },
  { id: '17', name: 'Anti-Acne Facial', duration: 60, price: 900, category: 'Skin and Facial Services', description: 'Targeted tea-tree therapy for clear, blemish-free skin' },

  // C. Grooming Services
  { id: '18', name: 'Eyebrow Threading', duration: 10, price: 50, category: 'Grooming Services', description: 'Precision eyebrow shaping using organic thread' },
  { id: '19', name: 'Upper Lip Threading', duration: 10, price: 30, category: 'Grooming Services', description: 'Quick and hygienic hair removal from the upper lip' },
  { id: '20', name: 'Full Face Threading', duration: 20, price: 150, category: 'Grooming Services', description: 'Complete facial hair removal including brows and upper lip' },
  { id: '21', name: 'Waxing', duration: 30, price: 300, category: 'Grooming Services', description: 'Gentle strip waxing with soothing post-wax gel' },
  { id: '22', name: 'Full Arms Waxing', duration: 30, price: 250, category: 'Grooming Services', description: 'Smooth arm hair removal with skin-calming aloe vera' },
  { id: '23', name: 'Full Legs Waxing', duration: 45, price: 400, category: 'Grooming Services', description: 'Thorough legs waxing followed by moisturizing lotion' },
  { id: '24', name: 'Underarms Waxing', duration: 15, price: 100, category: 'Grooming Services', description: 'Hygienic and gentle underarms waxing' },

  // D. Manicure and Pedicure
  { id: '25', name: 'Manicure', duration: 30, price: 350, category: 'Manicure and Pedicure', description: 'Classic hand care, cuticle treatment, scrub, and polish' },
  { id: '26', name: 'Pedicure', duration: 45, price: 450, category: 'Manicure and Pedicure', description: 'Relaxing foot soak, dead skin exfoliation, and massage' },
  { id: '27', name: 'Nail Art', duration: 30, price: 300, category: 'Manicure and Pedicure', description: 'Creative nail designs, French tips, and gel accents' },

  // E. Bridal and Makeup Services
  { id: '28', name: 'Party Makeup', duration: 60, price: 1500, category: 'Bridal and Makeup Services', description: 'Glamorous event makeover with HD foundation and eye makeup' },
  { id: '29', name: 'Engagement Makeup', duration: 90, price: 3500, category: 'Bridal and Makeup Services', description: 'Special celebration makeover with hairstyling and dupatta drape' },
  { id: '30', name: 'Bridal Makeup', duration: 180, price: 8000, category: 'Bridal and Makeup Services', description: 'Luxury full bridal makeover with premium HD cosmetics' },
  { id: '31', name: 'Saree Draping', duration: 30, price: 500, category: 'Bridal and Makeup Services', description: 'Professional traditional or contemporary saree pleating' },
];

// Mock products
export const mockProducts: Product[] = [
  {
    id: '1',
    name: 'Professional Shampoo',
    price: 450,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754366/saloniq/public/general/gen_1556228578-0d85.jpg',
    category: 'Hair Care',
    stock: 25,
    description: 'Sulfate-free professional shampoo for all hair types',
    brand: 'SalonPro'
  },
  {
    id: '2',
    name: 'Hydrating Hair Mask',
    price: 650,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754378/saloniq/public/general/gen_1571781926291-c.jpg',
    category: 'Hair Care',
    stock: 18,
    description: 'Deep conditioning mask for dry and damaged hair',
    brand: 'SalonPro'
  },
  {
    id: '3',
    name: 'Anti-Aging Serum',
    price: 1250,
    image: 'https://res.cloudinary.com/wnxreq2w/image/upload/v1792754380/saloniq/public/general/gen_1620916566398-3.jpg',
    category: 'Skincare',
    stock: 12,
    description: 'Premium anti-aging serum with vitamin C and retinol',
    brand: 'BeautyLux'
  },
  {
    id: '4',
    name: 'Nail Polish Set',
    price: 350,
    image: 'https://images.unsplash.com/photo-1586706040906-c5250b9241e3?w=300&h=300&fit=crop',
    category: 'Nail Care',
    stock: 30,
    description: 'Set of 5 trending nail polish colors',
    brand: 'ColorPop'
  }
];

// Mock appointments
export const mockAppointments: Appointment[] = [
  {
    id: 'apt-today-1',
    customerId: '1',
    employeeId: '1',
    serviceIds: ['1', '2'],
    date: todayStr,
    time: '10:15 AM',
    status: 'completed',
    total: 4500,
    notes: 'Customer wants a slight trim and highlights'
  },
  {
    id: 'apt-today-2',
    customerId: '2',
    employeeId: '2',
    serviceIds: ['3', '9'],
    date: todayStr,
    time: '01:30 PM',
    status: 'completed',
    total: 2700,
    notes: 'Regular monthly facial and threading'
  },
  {
    id: 'apt-today-3',
    customerId: '3',
    employeeId: '3',
    serviceIds: ['7', '6'],
    date: todayStr,
    time: '04:00 PM',
    status: 'scheduled',
    total: 3300,
    notes: 'Hair spa and beard trim'
  },
  {
    id: 'apt-today-4',
    customerId: '5',
    employeeId: '1',
    serviceIds: ['10'],
    date: todayStr,
    time: '06:30 PM',
    status: 'scheduled',
    total: 3500,
    notes: 'VIP customer evening makeup'
  },
  {
    id: 'apt-yest-1',
    customerId: '1',
    employeeId: '1',
    serviceIds: ['1', '2'],
    date: yesterday,
    time: '10:30 AM',
    status: 'completed',
    total: 4500,
    notes: 'Haircut and color'
  },
  {
    id: 'apt-yest-2',
    customerId: '2',
    employeeId: '2',
    serviceIds: ['3'],
    date: yesterday,
    time: '02:45 PM',
    status: 'completed',
    total: 2500,
    notes: 'Facial treatment'
  }
];

// Mock transactions
export const mockTransactions: Transaction[] = [
  // Yesterday
  {
    id: 't1',
    customerId: '1',
    employeeId: '1',
    type: 'service',
    items: [
      { id: '1', name: 'Haircut & Style', quantity: 1, price: 500 },
      { id: '2', name: 'Hair Color', quantity: 1, price: 3500 }
    ],
    total: 4000,
    paymentMethod: 'card',
    date: `${yesterday}T14:30:00`
  },
  {
    id: 't2',
    customerId: '2',
    employeeId: '2',
    type: 'service',
    items: [
      { id: '3', name: 'Facial Treatment', quantity: 1, price: 2500 },
      { id: '9', name: 'Eyebrow Threading', quantity: 1, price: 200 }
    ],
    total: 2700,
    paymentMethod: 'upi',
    date: `${yesterday}T11:15:00`
  },
  // Two days ago
  {
    id: 't3',
    customerId: '3',
    employeeId: '1',
    type: 'service',
    items: [
      { id: '1', name: 'Haircut & Style', quantity: 1, price: 500 },
      { id: '4', name: 'Manicure', quantity: 1, price: 800 }
    ],
    total: 1300,
    paymentMethod: 'cash',
    date: `${twoDaysAgo}T16:45:00`
  },
  {
    id: 't4',
    customerId: '4',
    employeeId: '3',
    type: 'service',
    items: [
      { id: '3', name: 'Facial Treatment', quantity: 1, price: 2500 }
    ],
    total: 2500,
    paymentMethod: 'card',
    date: `${twoDaysAgo}T10:30:00`
  },
  // Three days ago
  {
    id: 't5',
    customerId: '5',
    employeeId: '2',
    type: 'service',
    items: [
      { id: '6', name: 'Beard Trim', quantity: 1, price: 300 },
      { id: '7', name: 'Hair Spa', quantity: 1, price: 1200 }
    ],
    total: 1500,
    paymentMethod: 'upi',
    date: `${threeDaysAgo}T15:20:00`
  },
  {
    id: 't6',
    customerId: '6',
    employeeId: '1',
    type: 'product',
    items: [
      { id: '1', name: 'Professional Shampoo', quantity: 2, price: 45 },
      { id: '2', name: 'Hydrating Hair Mask', quantity: 1, price: 65 }
    ],
    total: 155,
    paymentMethod: 'cash',
    date: `${threeDaysAgo}T12:00:00`
  }
];

// Analytics data
export const mockAnalytics = {
  todayRevenue: 1250,
  weeklyRevenue: 8500,
  monthlyRevenue: 35000,
  todayAppointments: 12,
  weeklyAppointments: 89,
  monthlyAppointments: 350,
  topServices: [
    { name: 'Haircut & Style', count: 45, revenue: 3375 },
    { name: 'Hair Color', count: 28, revenue: 4200 },
    { name: 'Facial Treatment', count: 35, revenue: 4200 },
    { name: 'Manicure & Pedicure', count: 22, revenue: 1870 }
  ],
  topEmployees: [
    { name: 'Maria Rodriguez', appointments: 89, revenue: 12500 },
    { name: 'Anna Chen', appointments: 67, revenue: 9800 },
    { name: 'Sophie Turner', appointments: 45, revenue: 6700 }
  ]
};

// Extended mock data for SALONIQ Dashboard
export interface DashboardAlert {
  id: string;
  type: 'stock' | 'membership' | 'payment';
  title: string;
  description: string;
  count: number;
  details?: string;
}

export const mockDashboardAlerts: DashboardAlert[] = [
  {
    id: 'a1',
    type: 'stock',
    title: 'Low Stock',
    count: 6,
    description: '6 items',
    details: 'Shampoo, Conditioner, Face Wash + 4 more'
  },
  {
    id: 'a2',
    type: 'membership',
    title: 'Memberships Expiring',
    count: 3,
    description: '3 customers',
    details: 'Expiring in next 7 days'
  },
  {
    id: 'a3',
    type: 'payment',
    title: 'Pending Payments',
    count: 4,
    description: '4 bills',
    details: 'Total ₹4,800'
  }
];

export interface StaffPerformance {
  id: string;
  name: string;
  initials: string;
  servicesCount: number;
  revenue: number;
  commission: number;
}

export const mockStaffPerformance: StaffPerformance[] = [
  { id: 'sp1', name: 'Priya Sharma', initials: 'PS', servicesCount: 18, revenue: 12400, commission: 2480 },
  { id: 'sp2', name: 'Akshay Kumar', initials: 'AK', servicesCount: 15, revenue: 9800, commission: 1960 },
  { id: 'sp3', name: 'Riya Mehta', initials: 'RM', servicesCount: 12, revenue: 8200, commission: 1640 },
  { id: 'sp4', name: 'Neha Tiwari', initials: 'NT', servicesCount: 10, revenue: 6750, commission: 1350 },
  { id: 'sp5', name: 'Rohit Singh', initials: 'RS', servicesCount: 8, revenue: 5600, commission: 1120 }
];

export interface CustomerRetentionStats {
  repeatRate: number;
  totalCustomers: number;
  returningCustomers: number;
  avgVisitIntervalDays: number;
  insight: string;
}

export const mockCustomerRetention: CustomerRetentionStats = {
  repeatRate: 68,
  totalCustomers: 1248,
  returningCustomers: 846,
  avgVisitIntervalDays: 32,
  insight: 'Great! Your repeat rate is 12% higher than last month.'
};

export interface BusinessSummaryMetric {
  id: string;
  label: string;
  value: string;
  growth: string;
  isPositive: boolean;
}

export const mockBusinessSummary: BusinessSummaryMetric[] = [
  { id: 'bs1', label: 'Total Customers', value: '1,248', growth: '↑ 12%', isPositive: true },
  { id: 'bs2', label: 'Total Appointments (This Month)', value: '842', growth: '↑ 18%', isPositive: true },
  { id: 'bs3', label: 'Total Revenue (This Month)', value: '₹2,34,500', growth: '↑ 22%', isPositive: true },
  { id: 'bs4', label: 'Average Bill Value', value: '₹1,450', growth: '↑ 15%', isPositive: true },
  { id: 'bs5', label: 'Memberships Sold', value: '27', growth: '↑ 35%', isPositive: true }
];

export const mockBranches = [
  { id: 'b1', name: 'Pune • Koregaon Park' },
  { id: 'b2', name: 'Mumbai • Bandra West' },
  { id: 'b3', name: 'Bengaluru • Indiranagar' }
];
