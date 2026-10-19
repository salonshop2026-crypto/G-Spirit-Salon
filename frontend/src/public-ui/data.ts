const IMG = "https://storage.googleapis.com/media.enrichbeauty.com";

export const banners = [
  { src: "https://www.enrichbeauty.com/_next/image?url=%2Fbnb%2Fhome-hero.webp&w=1920&q=75", alt: "Beauty & Bling — spin and get gifts worth up to ₹3 lakhs", to: "/products" },
  { src: `${IMG}/website/offers/offer-products-cashback-desktop.webp`, alt: "100% cashback on products", to: "/products" },
  { src: `${IMG}/website/offers/offer-colour-assurance-desktop.webp`, alt: "Enrich colour assurance", to: "/services" },
];

export const serviceCards = [
  { name: "Hair Cut", img: `${IMG}/website/assets/card-l2-haircut-female-0e062948-800w.webp` },
  { name: "Hair Wash", img: `${IMG}/website/assets/card-l2-wash-female-a7fd5772-800w.webp` },
  { name: "Colour", img: `${IMG}/website/assets/card-l2-colour-female-b60fd19d-800w.webp` },
  { name: "Treatments", img: `${IMG}/website/assets/card-l2-treatments-female-95a431e1-800w.webp` },
  { name: "Texture", img: `${IMG}/website/assets/card-l2-texture-female-0cf8ae2d-800w.webp` },
  { name: "Kérastase Rituals", img: `${IMG}/website/assets/card-l2-kerastase-female-9efb09cd-800w.webp` },
  { name: "Styling", img: `${IMG}/website/assets/card-l2-styling-female-0fe620e6-800w.webp` },
];

const p = (id: string) => `${IMG}/products/${id}/SEARCH.webp`;

export const brands = [
  { name: "Kérastase", img: p("RFG26QYTYM") },
  { name: "L'Oréal Professionnel", img: p("R4AMDSIIZB") },
  { name: "Thalgo", img: p("R8UNAIRZ8Q") },
  { name: "The Face Shop", img: p("RVZIVXOR2R") },
  { name: "YuriWoori", img: p("RWF7TXPIB1") },
  { name: "Redken", img: p("RB9Z7UAKG3") },
  { name: "Moroccanoil", img: p("R3KG4MPRAF") },
  { name: "Remy Laure", img: p("RX2HM36BYN") },
  { name: "Dyson", img: p("R5HDEG1TY2") },
  { name: "3TENX", img: p("RA85BQQLIF") },
  { name: "Happiveda", img: p("RT3NEYZNCR") },
  { name: "Luxaderme", img: p("RPURKKA9NI") },
];

export type Product = { id: string; name: string; brand: string; tags: string; price: number; cashback: number; category: string };

export const products: Product[] = [
  { id: "RFG26QYTYM", name: "Chroma Absolu Bain Respect 250 ml", brand: "Kérastase", tags: "Colour Protection, Sulphate Free, Shine", price: 3400, cashback: 3400, category: "Haircare" },
  { id: "RB4J1XE6KI", name: "Chroma Absolu Masque Chroma Filler 200 ml", brand: "Kérastase", tags: "Colour Care, Nourishing", price: 4600, cashback: 4600, category: "Haircare" },
  { id: "RVSHJDWNBH", name: "Discipline Bain Fluidealiste Shampoo Sulphate Free 250 ml", brand: "Kérastase", tags: "Frizz Control, Smoothening", price: 2960, cashback: 2960, category: "Haircare" },
  { id: "RR8Y53K66V", name: "Discipline Maskeratine Hair Mask 200 Ml", brand: "Kérastase", tags: "Smoothens Hair, 72H Frizz Control, 72H Anti-Humidity Control", price: 3950, cashback: 3950, category: "Haircare" },
  { id: "RYCY6TEZ2D", name: "Elixir Ultime L'Huile Originale Hair Oil 75 ml (Refillable)", brand: "Kérastase", tags: "2X Shinier Hair, Heat Protection 230ºC, 96 Hours Anti-Frizz Action", price: 5900, cashback: 5000, category: "Haircare" },
  { id: "RAKFA2DRMH", name: "Genesis Bain Nutri-Fortifiant Shampoo 250 Ml", brand: "Kérastase", tags: "Nourishing, Healthy Hair, Reduce Breakage", price: 2960, cashback: 2960, category: "Haircare" },
  { id: "R7U7I9LJKG", name: "Genesis Masque Reconstituant Hair Mask 200 Ml", brand: "Kérastase", tags: "Nourishing, Detangles Hair, Reduces Breakage", price: 3950, cashback: 3950, category: "Haircare" },
  { id: "RHOT132XCD", name: "Genesis Serum Anti-Chute Fortifiant 90 Ml", brand: "Kérastase", tags: "Nourishing, Healthy Hair, Silicone Free, Reduce Breakage", price: 5100, cashback: 5000, category: "Haircare" },
  { id: "RCKT7P9YE8", name: "Premiere Bain Decalcifiant Reparateur 250 ml", brand: "Kérastase", tags: "Repairing, Damaged Hair, Strengthening, Remove Calcium", price: 3400, cashback: 3400, category: "Haircare" },
  { id: "ROSBODL82S", name: "Premiere Masque Filler Reparateur 200 ml", brand: "Kérastase", tags: "Moisture, Repairing, Strengthen, Anti-breakage", price: 4600, cashback: 4600, category: "Haircare" },
  { id: "RZ5XAJFM8J", name: "Scalp Advanced Anti Dandruff Shampoo 300 ml", brand: "L'Oréal Professionnel", tags: "Soothing, Anti Fungal, Anti Bacterial, Dandruff Control", price: 990, cashback: 990, category: "Haircare" },
  { id: "RVP9LUYJZU", name: "Serie Expert Absolut Repair Masque 250 Gm", brand: "L'Oréal Professionnel", tags: "Hydrating, Nourishing, Damage Repair", price: 999, cashback: 999, category: "Haircare" },
  { id: "RC6UULU3WT", name: "Serie Expert Absolut Repair Shampoo 300 Ml", brand: "L'Oréal Professionnel", tags: "Repairing, Adds Shine, Moisturising", price: 795, cashback: 795, category: "Haircare" },
  { id: "RKSDHTY5KL", name: "Serie Expert Inforcer Shampoo 300 Ml", brand: "L'Oréal Professionnel", tags: "Moisturising, Strengthening, Gentle Cleansing", price: 795, cashback: 795, category: "Haircare" },
  { id: "RFR6C53UEN", name: "Serie Expert Liss Unlimited Blow Dry Serum 125 Ml", brand: "L'Oréal Professionnel", tags: "Shine, Smoothening, Frizz Control", price: 1200, cashback: 1200, category: "Haircare" },
  { id: "RHE4SHR1IY", name: "Serie Expert Liss Unlimited Masque 250 Gm", brand: "L'Oréal Professionnel", tags: "Softening, Detangling, Frizz Control", price: 999, cashback: 999, category: "Haircare" },
  { id: "RB9Z7UAKG3", name: "Acidic Bonding Concentrate Shampoo 300 ml", brand: "Redken", tags: "Ultimate bond repair, Intense conditioning, Colour fade protection", price: 2500, cashback: 2500, category: "Haircare" },
  { id: "RVZIVXOR2R", name: "Aesthetics Vita-Toning Collagen Mask 24 gm", brand: "The Face Shop", tags: "Sheet Mask", price: 399, cashback: 399, category: "Skincare" },
  { id: "R8UNAIRZ8Q", name: "Source Marine Hydrating Cream 50 ml", brand: "Thalgo", tags: "Hydrating, Marine Actives", price: 5200, cashback: 5000, category: "Skincare" },
  { id: "R3KG4MPRAF", name: "Moroccanoil Treatment Original 100 ml", brand: "Moroccanoil", tags: "Argan Oil, Shine, Frizz Control", price: 3990, cashback: 3990, category: "Haircare" },
];

export const productImg = (id: string) => p(id);

export type Service = { name: string; price: string; from?: boolean; duration: string; options?: string };
export const serviceGroups: { name: string; items: Service[] }[] = [
  { name: "Featured", items: [{ name: "Head Massage", price: "₹1,286.25", duration: "45 min" }] },
  { name: "Hair Cut", items: [
    { name: "Haircut", price: "₹1,417.50", from: true, duration: "45 min", options: "Graduate · Senior · Expert" },
    { name: "Special Care Haircut", price: "₹630", duration: "20 min" },
  ] },
  { name: "Hair Wash", items: [{ name: "Hair Wash", price: "₹551.25", from: true, duration: "25 min – 40 min", options: "Classic · Advanced · Luxury" }] },
  { name: "Colour", items: [
    { name: "Add-Ons", price: "₹1,417.50", duration: "15 min" },
    { name: "Colour Effect", price: "₹1,548.75", from: true, duration: "40 min – 2 hr 10 min", options: "Colour Gloss · Toning · Shine Effect" },
    { name: "Fashion Colour", price: "₹4,305", from: true, duration: "2 hr – 2 hr 55 min", options: "Balayage/Ombre · Highlights" },
    { name: "Global Colour", price: "₹3,780", from: true, duration: "1 hr – 2 hr 35 min", options: "INOA · Majirel" },
    { name: "Root touch-up", price: "₹2,730", from: true, duration: "1 hr 40 min", options: "2 Inch · 4 Inch" },
  ] },
  { name: "Treatments", items: [
    { name: "Hair Care", price: "₹1,680", from: true, duration: "35 min – 1 hr 10 min", options: "Hydrating · Purifying · Nourishing · Prolonger" },
    { name: "Cure", price: "₹1,680", from: true, duration: "20 min – 1 hr 40 min", options: "Length Care · Color Care" },
    { name: "Scalp Treatment", price: "₹2,100", from: true, duration: "45 min" },
  ] },
  { name: "Texture", items: [
    { name: "Keratin", price: "₹6,300", from: true, duration: "2 hr – 3 hr", options: "Short · Medium · Long" },
    { name: "Smoothening", price: "₹5,775", from: true, duration: "2 hr 30 min – 4 hr" },
    { name: "Botox", price: "₹7,350", from: true, duration: "2 hr – 3 hr" },
  ] },
  { name: "Kérastase Rituals", items: [{ name: "Kérastase Fusio-Dose Ritual", price: "₹2,467.50", from: true, duration: "45 min" }] },
  { name: "Styling", items: [{ name: "Blow Dry", price: "₹892.50", from: true, duration: "30 min – 45 min", options: "Straight · Curls · Waves" }] },
  { name: "Threading", items: [{ name: "Eyebrows", price: "₹105", duration: "10 min" }] },
  { name: "Waxing", items: [
    { name: "Full Arms", price: "₹682.50", from: true, duration: "20 min", options: "Regular · Rica" },
    { name: "Full Legs", price: "₹997.50", from: true, duration: "30 min", options: "Regular · Rica" },
    { name: "Underarms", price: "₹262.50", from: true, duration: "10 min" },
    { name: "Full Body", price: "₹3,150", from: true, duration: "1 hr 30 min" },
  ] },
  { name: "Facials", items: [
    { name: "Clean Up", price: "₹1,312.50", from: true, duration: "45 min" },
    { name: "Hydrating Facial", price: "₹2,940", from: true, duration: "1 hr" },
    { name: "Thalgo Facial", price: "₹4,725", from: true, duration: "1 hr 15 min" },
    { name: "Brightening Facial", price: "₹3,465", from: true, duration: "1 hr" },
  ] },
];

export type Salon = { name: string; area: string; address: string; rating: number; reviews: string; hours: string; km?: string };
export const salons: Salon[] = [
  { name: "Ghatkopar E Vikrant Circle", area: "Ghatkopar East", address: "Shop No.7, 8 & 9, Vasundra Situate, Tilak Road, Vikrant Circle, Mumbai 400077", rating: 4.6, reviews: "2,297", hours: "10 AM – 10 PM", km: "2.6 km" },
  { name: "Chandivali Lake Homes", area: "Powai", address: "Shop No.C/18 & 19, Lake Primrose CHSL, Lake Homes, Mumbai 400076", rating: 4.6, reviews: "1,773", hours: "10 AM – 10 PM", km: "3.2 km" },
  { name: "Powai Delphi", area: "Powai", address: "Delphi Building, Hiranandani Gardens, Powai, Mumbai 400076", rating: 4.3, reviews: "2,307", hours: "10 AM – 10 PM", km: "3.2 km" },
  { name: "Kurla W Phoenix Mall", area: "Kurla", address: "Phoenix Marketcity, LBS Marg, Kurla West, Mumbai 400070", rating: 4.5, reviews: "1,890", hours: "10 AM – 10 PM", km: "3.5 km" },
  { name: "Chembur W Tilak Nagar", area: "Chembur", address: "Shop No.2 & 3, Ground Floor, Building No.25, Tilak Nagar, Mumbai 400089", rating: 4.7, reviews: "1,490", hours: "10 AM – 8 PM", km: "3.7 km" },
  { name: "Chembur E Ambedkar Garden Peace Heaven", area: "Chembur", address: "Shop No. 1, 2 & 3, Ground Floor, Peace Heaven, 18th Road, Mumbai 400071", rating: 4.6, reviews: "3,979", hours: "10 AM – 10 PM", km: "4.4 km" },
  { name: "Andheri E Marol Blue Fortuna", area: "Andheri East", address: "Shop No.7, Ground Floor, Blue Fortuna, Marol Military Road, Mumbai 400059", rating: 4.6, reviews: "2,210", hours: "10 AM – 10 PM", km: "4.6 km" },
  { name: "Andheri E Tandon Mall", area: "Andheri East", address: "Shop No.2, Tandon Mall, Below Carnival Cinemas, Chakala, Mumbai 400059", rating: 4.5, reviews: "3,198", hours: "10 AM – 10 PM" },
  { name: "Andheri W Four Bunglows", area: "Andheri West", address: "Shop No 1, 2 & 3, Adarsh Dodhia Adivashi CHS, RTO Lane, Mumbai 400053", rating: 4.7, reviews: "2,180", hours: "10 AM – 10 PM" },
  { name: "Bandra W Hill Road", area: "Bandra West", address: "Ground Floor, Soney CHSL, 45, Hill Road, Opp. Elco Market, Mumbai 400050", rating: 4.5, reviews: "2,307", hours: "10 AM – 10 PM" },
  { name: "Bandra W Linking Road", area: "Khar West", address: "Ground Floor Amar Deep Jyot CHS, 537, Linking Road, Mumbai 400052", rating: 4.8, reviews: "1,794", hours: "10 AM – 10 PM" },
  { name: "Borivali W Satra Park", area: "Borivali West", address: "Shop No.33 & 34, Satra Park, Shimpoli Road, Mumbai 400092", rating: 4.7, reviews: "4,097", hours: "10 AM – 10 PM" },
];

export const cities = [
  { name: "Mumbai", count: 56, rating: 4.6, reviews: "1,08,412", areas: "Andheri · Bandra · Borivali · Chembur+52 more" },
  { name: "Ahmedabad", count: 21, rating: 4.7, reviews: "48,210", areas: "Science City · Nikol · Satellite · Bopal+17 more" },
  { name: "Bengaluru", count: 16, rating: 4.7, reviews: "24,665", areas: "HSR Layout · J. P. Nagar · Hulimavu · Indiranagar+9 more" },
  { name: "Pune", count: 10, rating: 4.5, reviews: "12,027", areas: "Koregaon Park · Viman Nagar · Aundh · Deccan Gymkhana+6 more" },
  { name: "Vadodara", count: 6, rating: 4.8, reviews: "11,445", areas: "Gorwa · Manjalpur · Tandalja · Alkapuri+2 more" },
  { name: "Surat", count: 4, rating: 4.8, reviews: "9,038", areas: "Pal · Athwa · Utran · Vesu" },
  { name: "Indore", count: 1, rating: 4.9, reviews: "7,512", areas: "Phoenix Citadel" },
];

export const topSalons = [
  { name: "Enrich Vadodara OP Road", city: "Vadodara", happy: "6.7K+", hours: "10 PM" },
  { name: "Enrich Vadodara Alkapuri", city: "Vadodara", happy: "6.6K+", hours: "10 PM" },
  { name: "Enrich Indore Phoenix Citadel", city: "Indore", happy: "7.5K+", hours: "9 PM" },
  { name: "Enrich Mota Varachha", city: "Surat", happy: "4.5K+", hours: "10 PM" },
  { name: "Enrich Vesu Canal Road", city: "Surat", happy: "4.6K+", hours: "10 PM" },
  { name: "Enrich Gopinath Sublime Kalwa", city: "Mumbai", happy: "3.7K+", hours: "10 PM" },
  { name: "Enrich Science City", city: "Ahmedabad", happy: "8.5K+", hours: "10 PM" },
  { name: "Enrich Nikol", city: "Ahmedabad", happy: "5.7K+", hours: "10 PM" },
];

export const tiers = [
  { name: "Classic", price: "₹1,250", gst: true, payable: "₹1,475 payable", tag: "Regular grooming", off: "20%", points: "20%", wallet: "—", bonus: "1,500", bonusNote: "after your third visit", total: "30%" },
  { name: "Select", price: "₹10,000", tag: "Light spenders", off: "20%", points: "20%", wallet: "₹10,000", bonus: "1,000", total: "30%" },
  { name: "Silver", price: "₹25,000", tag: "Monthly beauty routines", off: "20%", points: "20%", wallet: "₹25,000", bonus: "3,000", total: "32%" },
  { name: "Gold", price: "₹50,000", tag: "High-frequency users", off: "25%", points: "25%", wallet: "₹50,000", bonus: "5,000", total: "35%", popular: true },
  { name: "Platinum", price: "₹1,00,000", tag: "Maximum savings & rewards", off: "30%", points: "30%", wallet: "₹1,00,000", bonus: "10,000", total: "40%" },
];

export const faqs = [
  ["What is the Enrich Membership Program?", "A loyalty program that gives members exclusive benefits — discounts on services, Enrich Points on retail products, exclusive offers, and tier-based privileges."],
  ["How long is my membership valid?", "All Enrich memberships — Classic, Select, Silver, Gold, and Platinum — are valid for 12 months from the date of activation."],
  ["Are my benefits valid at all Enrich salons?", "Yes. Your membership benefits apply at all Zion & Enrich salons."],
  ["When do I receive my Enrich Points?", "Enrich Points are credited within 2 days of an eligible transaction."],
  ["Are membership benefits transferable?", "No. Membership benefits are linked to your registered mobile number and are non-transferable."],
  ["What happens to the wallet balance after expiry?", "Wallet balances expire automatically at the end of 12 months."],
  ["Can discounts be combined with other offers?", "Some promotions don't allow stacking. Check with the salon team during your visit."],
  ["What if my Enrich Points don't reflect?", "Contact your nearest Enrich salon or call Reach Enrich at +91 1800 266 5300. Enrich Points will be reviewed and corrected if applicable."],
];

export const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export type Style = { name: string; img: string; group: string; price: string; duration: string; tag?: string };

const card = (f: string) => `${IMG}/website/assets/${f}`;

export const styles: Style[] = [
  { name: "Beach Waves", img: card("card-l2-styling-female-0fe620e6-800w.webp"), group: "Waves & Curls", price: "₹892.50", duration: "30 min – 45 min", tag: "Trending" },
  { name: "Sleek Straight", img: card("card-l2-texture-female-0cf8ae2d-800w.webp"), group: "Waves & Curls", price: "₹892.50", duration: "30 min – 45 min" },
  { name: "Curtain Bangs", img: card("card-l2-haircut-female-0e062948-800w.webp"), group: "Cuts", price: "₹1,417.50", duration: "45 min" },
  { name: "Balayage", img: card("card-l2-colour-female-b60fd19d-800w.webp"), group: "Colour", price: "₹4,305", duration: "2 hr – 2 hr 55 min", tag: "Trending" },
  { name: "Gloss Toning", img: card("card-l2-wash-female-a7fd5772-800w.webp"), group: "Colour", price: "₹1,548.75", duration: "40 min" },
  { name: "Keratin Smooth", img: card("card-l2-treatments-female-95a431e1-800w.webp"), group: "Smoothing", price: "₹6,300", duration: "2 hr – 3 hr" },
  { name: "Kérastase Gloss Ritual", img: card("card-l2-kerastase-female-9efb09cd-800w.webp"), group: "Rituals", price: "₹2,467.50", duration: "45 min" },
  { name: "Scalp Refresh", img: card("card-l2-wash-female-a7fd5772-800w.webp"), group: "Rituals", price: "₹1,286.25", duration: "45 min" },
];

export const styleGroups = ["All", ...Array.from(new Set(styles.map((s) => s.group)))];
