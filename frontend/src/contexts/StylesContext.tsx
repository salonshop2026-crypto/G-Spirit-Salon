import { createContext, ReactNode, useContext, useEffect, useState } from 'react';

export interface StyleItem {
  id: string;
  title: string;
  stylist?: string;
  handle?: string;
  avatar?: string;
  category: string;
  price: number;
  likes: number;
  serviceId: string;
  imageMode?: 'single' | 'before_after';
  beforeImage: string;
  afterImage: string;
  description: string;
  hashtags?: string[];
  tag?: string;
}

interface StylesContextValue {
  styles: StyleItem[];
  addStyle: (style: Omit<StyleItem, 'id' | 'likes'> & { likes?: number }) => void;
  updateStyle: (id: string, updates: Partial<StyleItem>) => void;
  deleteStyle: (id: string) => void;
}

const initialStyles: StyleItem[] = [
  {
    id: 'style-1',
    title: 'Caramel Balayage Transformation',
    stylist: 'Meera Patel',
    handle: '@gspirit.salon',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80',
    category: 'Hair Transformation',
    price: 3499,
    likes: 2420,
    serviceId: '2',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1560869713-7d0a29430803?w=900&auto=format&fit=crop&q=85',
    description: 'Seamless hand-painted warm caramel highlights with dimensional root shadow.',
    hashtags: ['#Balayage', '#HairGoals', '#GSpirit'],
    tag: 'Trending'
  },
  {
    id: 'style-2',
    title: 'Textured Mid Fade & Crop',
    stylist: 'Aarav Sharma',
    handle: '@aarav.barber',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=160&auto=format&fit=crop&q=80',
    category: 'Men\'s Grooming',
    price: 599,
    likes: 1845,
    serviceId: '1',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=900&auto=format&fit=crop&q=85',
    description: 'Crisp blurry mid fade with messy matte texture on crown and razor-sharp edge up.',
    hashtags: ['#MidFade', '#MensHair', '#CropFade'],
    tag: 'Popular'
  },
  {
    id: 'style-3',
    title: 'Keratin Glass Hair Treatment',
    stylist: 'Pooja Verma',
    handle: '@pooja.hairartist',
    avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=160&auto=format&fit=crop&q=80',
    category: 'Texture & Smoothing',
    price: 4999,
    likes: 3120,
    serviceId: '5',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=900&auto=format&fit=crop&q=85',
    description: 'Intense anti-frizz smoothing ritual delivering mirror-shine hydration for 4 months.',
    hashtags: ['#KeratinSmooth', '#GlassHair', '#FrizzFree'],
    tag: 'Signature'
  },
  {
    id: 'style-4',
    title: 'Honey Blonde Luminous Waves',
    stylist: 'Rhea Kapoor',
    handle: '@gspirit.salon',
    avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=160&auto=format&fit=crop&q=80',
    category: 'Styling & Waves',
    price: 1499,
    likes: 4210,
    serviceId: '4',
    imageMode: 'single',
    beforeImage: '',
    afterImage: 'https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=900&auto=format&fit=crop&q=85',
    description: 'Bouncy, sun-drenched dimensional curls finished with high-gloss Moroccan argan serum.',
    hashtags: ['#BeachWaves', '#BlondeGoals', '#SalonGlow'],
    tag: 'Trending'
  },
  {
    id: 'style-5',
    title: 'HydraFacial Dewy Skin Radiance',
    stylist: 'Dr. Ananya Sen',
    handle: '@ananya.aesthetics',
    avatar: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=160&auto=format&fit=crop&q=80',
    category: 'Skin Rituals',
    price: 2999,
    likes: 2980,
    serviceId: '3',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=900&auto=format&fit=crop&q=85',
    description: 'Vortex deep pore extraction, lactic exfoliation, and multi-peptide antioxidant infusion.',
    hashtags: ['#HydraFacial', '#GlassSkin', '#SkinGlow'],
    tag: 'Facial'
  },
  {
    id: 'style-6',
    title: 'French Bob & Curtain Fringe',
    stylist: 'Vikram Nair',
    handle: '@vikram.precision',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=160&auto=format&fit=crop&q=80',
    category: 'Precision Cuts',
    price: 1299,
    likes: 1950,
    serviceId: '1',
    imageMode: 'single',
    beforeImage: '',
    afterImage: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=900&auto=format&fit=crop&q=85',
    description: 'Effortless Parisian blunt bob sculpted right at the jawline with wispy cheekbone curtain bangs.',
    hashtags: ['#FrenchBob', '#CurtainBangs', '#ChicCut'],
    tag: 'Classic'
  },
  {
    id: 'style-7',
    title: 'Sculpted Beard & Pompadour',
    stylist: 'Rohan Joshi',
    handle: '@rohan.grooming',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=160&auto=format&fit=crop&q=80',
    category: 'Beard & Hair',
    price: 799,
    likes: 1560,
    serviceId: '6',
    imageMode: 'before_after',
    beforeImage: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=900&auto=format&fit=crop&q=85',
    afterImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=900&auto=format&fit=crop&q=85',
    description: 'Hot towel straight razor beard shaping matched with voluminous matte pompadour.',
    hashtags: ['#BeardSculpt', '#Pompadour', '#ClassicBarber'],
    tag: 'Beard'
  }
];

const StylesContext = createContext<StylesContextValue | undefined>(undefined);

export function StylesProvider({ children }: { children: ReactNode }) {
  const [styles, setStyles] = useState<StyleItem[]>(() => {
    try {
      const saved = localStorage.getItem('saloniq_styles_showcase_v2');
      return saved ? JSON.parse(saved) : initialStyles;
    } catch {
      return initialStyles;
    }
  });

  useEffect(() => {
    localStorage.setItem('saloniq_styles_showcase_v2', JSON.stringify(styles));
  }, [styles]);

  const addStyle = (styleData: Omit<StyleItem, 'id' | 'likes'> & { likes?: number }) => {
    const newStyle: StyleItem = {
      ...styleData,
      id: `style-${Date.now()}`,
      likes: styleData.likes || Math.floor(Math.random() * 100) + 50
    };
    setStyles(prev => [newStyle, ...prev]);
  };

  const updateStyle = (id: string, updates: Partial<StyleItem>) => {
    setStyles(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
  };

  const deleteStyle = (id: string) => {
    setStyles(prev => prev.filter(s => s.id !== id));
  };

  return (
    <StylesContext.Provider value={{ styles, addStyle, updateStyle, deleteStyle }}>
      {children}
    </StylesContext.Provider>
  );
}

export function useStyles() {
  const context = useContext(StylesContext);
  if (!context) {
    throw new Error('useStyles must be used within a StylesProvider');
  }
  return context;
}
