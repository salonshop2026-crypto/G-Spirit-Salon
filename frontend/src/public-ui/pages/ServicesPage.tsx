import { useState } from "react";
import { Link } from "react-router-dom";
import { 
  Plus, 
  Check, 
  Clock, 
  ChevronRight, 
  Crown, 
  Flame, 
  Sparkles, 
  Smile, 
  Search,
  Calendar,
  X
} from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

export interface ServiceCardItem {
  id: string;
  name: string;
  price: number;
  duration: string;
  img: string;
  badge?: "Popular" | "Trending" | "Essential" | "Relax";
  description?: string;
}

export interface ServiceCategorySection {
  id: string;
  name: string;
  items: ServiceCardItem[];
}

// Female Services organized 4-in-a-row matching reference screenshot
const WOMEN_SERVICE_SECTIONS: ServiceCategorySection[] = [
  {
    id: "featured",
    name: "Featured",
    items: [
      {
        id: "feat-1",
        name: "Haircut",
        price: 1200,
        duration: "30 min",
        badge: "Popular",
        img: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=400&auto=format&fit=crop&q=80",
        description: "Signature consultation, precision cut, and blow dry finish by senior stylist."
      },
      {
        id: "feat-2",
        name: "Hair Colour",
        price: 2500,
        duration: "90 min",
        badge: "Trending",
        img: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80",
        description: "Ammonia-free rich gloss tint for radiant, multidimensional shine."
      },
      {
        id: "feat-3",
        name: "Hair Wash",
        price: 300,
        duration: "20 min",
        badge: "Essential",
        img: "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&auto=format&fit=crop&q=80",
        description: "Invigorating scalp cleanse and nourishing botanical conditioner."
      },
      {
        id: "feat-4",
        name: "Head Massage",
        price: 500,
        duration: "30 min",
        badge: "Relax",
        img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&auto=format&fit=crop&q=80",
        description: "Aromatherapy acupressure scalp massage relieving tension and stress."
      }
    ]
  },
  {
    id: "hair-cut",
    name: "Hair Cut",
    items: [
      {
        id: "cut-1",
        name: "Basic Haircut",
        price: 700,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?w=400&auto=format&fit=crop&q=80",
        description: "Classic trim, ends reshaping, and clean perimeter edge."
      },
      {
        id: "cut-2",
        name: "Layer Cut",
        price: 900,
        duration: "40 min",
        img: "https://images.unsplash.com/photo-1580618672591-eb180b1a973f?w=400&auto=format&fit=crop&q=80",
        description: "Feathered cascading layers that boost natural volume and movement."
      },
      {
        id: "cut-3",
        name: "U Cut",
        price: 800,
        duration: "40 min",
        img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80",
        description: "Soft curved U-silhouette enhancing thickness and silhouette."
      },
      {
        id: "cut-4",
        name: "Fringe Cut",
        price: 600,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80",
        description: "Face-framing curtain bangs or classic French wispy fringe."
      }
    ]
  },
  {
    id: "hair-wash",
    name: "Hair Wash",
    items: [
      {
        id: "wash-1",
        name: "Basic Hair Wash",
        price: 300,
        duration: "20 min",
        img: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=400&auto=format&fit=crop&q=80",
        description: "Gentle lathering wash with pH-balanced salon care shampoo."
      },
      {
        id: "wash-2",
        name: "Premium Wash",
        price: 500,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=400&auto=format&fit=crop&q=80",
        description: "Luxury dual-cleanse followed by hydrating argan hair mask."
      },
      {
        id: "wash-3",
        name: "Anti Hair Fall Wash",
        price: 600,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&auto=format&fit=crop&q=80",
        description: "Strengthening biotin and keratin-infused root fortifying wash."
      },
      {
        id: "wash-4",
        name: "Scalp Detox",
        price: 700,
        duration: "40 min",
        img: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=400&auto=format&fit=crop&q=80",
        description: "Deep clarifying sea salt scrub that clears residue and sebum."
      }
    ]
  },
  {
    id: "colour",
    name: "Colour",
    items: [
      {
        id: "col-1",
        name: "Global Colour",
        price: 2500,
        duration: "120 min",
        img: "https://images.unsplash.com/photo-1560869713-7d0a29430803?w=400&auto=format&fit=crop&q=80",
        description: "All-over uniform high-definition shade with glossy mirror finish."
      },
      {
        id: "col-2",
        name: "Roots Touch Up",
        price: 1800,
        duration: "90 min",
        img: "https://images.unsplash.com/photo-1562322140-8baeececf3df?w=400&auto=format&fit=crop&q=80",
        description: "Seamless regrowth grey coverage blended with existing tone."
      },
      {
        id: "col-3",
        name: "Highlights",
        price: 3000,
        duration: "120 min",
        img: "https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?w=400&auto=format&fit=crop&q=80",
        description: "Precision foil highlights giving radiant dimension and brightness."
      },
      {
        id: "col-4",
        name: "Balayage",
        price: 3500,
        duration: "150 min",
        img: "https://images.unsplash.com/photo-1519699047748-de8e457a634e?w=400&auto=format&fit=crop&q=80",
        description: "Freehand hand-painted graduated caramel or blonde gradients."
      }
    ]
  },
  {
    id: "facials",
    name: "Skin & Facial",
    items: [
      {
        id: "face-1",
        name: "HydraFacial Glow",
        price: 2499,
        duration: "45 min",
        badge: "Popular",
        img: "https://images.unsplash.com/photo-1512290900673-70020016a2a2?w=400&auto=format&fit=crop&q=80",
        description: "Vortex vacuum pore extraction with antioxidant hydration."
      },
      {
        id: "face-2",
        name: "De-Tan Therapy",
        price: 899,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&auto=format&fit=crop&q=80",
        description: "Lactic and fruit acid active pack for instant sun-tan clearing."
      },
      {
        id: "face-3",
        name: "Brightening Facial",
        price: 1899,
        duration: "60 min",
        img: "https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?w=400&auto=format&fit=crop&q=80",
        description: "Vitamin C infused brightening treatment restoring natural glow."
      },
      {
        id: "face-4",
        name: "Gold Radiance",
        price: 3299,
        duration: "60 min",
        badge: "Essential",
        img: "https://images.unsplash.com/photo-1516975080664-ed2fc6a32937?w=400&auto=format&fit=crop&q=80",
        description: "24K colloidal gold facial for tightening and opulent luminosity."
      }
    ]
  }
];

// Male Services organized 4-in-a-row
const MEN_SERVICE_SECTIONS: ServiceCategorySection[] = [
  {
    id: "men-featured",
    name: "Featured",
    items: [
      {
        id: "m-feat-1",
        name: "Haircut",
        price: 450,
        duration: "30 min",
        badge: "Popular",
        img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80",
        description: "Tailored masculine cut with taper, fade, and razor neckline."
      },
      {
        id: "m-feat-2",
        name: "Beard Sculpt",
        price: 350,
        duration: "20 min",
        badge: "Trending",
        img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80",
        description: "Sharp straight-razor cheek line contour and moustache styling."
      },
      {
        id: "m-feat-3",
        name: "Hair Wash",
        price: 200,
        duration: "15 min",
        badge: "Essential",
        img: "https://images.unsplash.com/photo-1582095133179-bfd08e2fc6b3?w=400&auto=format&fit=crop&q=80",
        description: "Refreshing mint-tea tree cleanse with cooling conditioner."
      },
      {
        id: "m-feat-4",
        name: "Head Massage",
        price: 400,
        duration: "30 min",
        badge: "Relax",
        img: "https://images.unsplash.com/photo-1544161515-4ab6ce6db874?w=400&auto=format&fit=crop&q=80",
        description: "Stress relief pressure point massage with almond therapy oil."
      }
    ]
  },
  {
    id: "men-haircut",
    name: "Hair Cut",
    items: [
      {
        id: "m-cut-1",
        name: "Classic Cut",
        price: 350,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1622286342621-4bd786c2447c?w=400&auto=format&fit=crop&q=80",
        description: "Timeless gentleman scissor cut with side parting."
      },
      {
        id: "m-cut-2",
        name: "Mid Fade",
        price: 450,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80",
        description: "Seamless skin to mid fade with textured crown volume."
      },
      {
        id: "m-cut-3",
        name: "Taper Fade",
        price: 400,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
        description: "Subtle temple and nape taper with blended length."
      },
      {
        id: "m-cut-4",
        name: "Buzz Cut",
        price: 250,
        duration: "20 min",
        img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
        description: "Uniform clipper cut with razor boundary clean-up."
      }
    ]
  },
  {
    id: "men-beard",
    name: "Beard & Shave",
    items: [
      {
        id: "m-brd-1",
        name: "Beard Trim",
        price: 200,
        duration: "15 min",
        img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&auto=format&fit=crop&q=80",
        description: "Quick length reduction and line maintenance."
      },
      {
        id: "m-brd-2",
        name: "Hot Towel Shave",
        price: 300,
        duration: "25 min",
        img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&auto=format&fit=crop&q=80",
        description: "Pre-shave steam towel, rich lather, and straight razor shave."
      },
      {
        id: "m-brd-3",
        name: "Beard Spa",
        price: 450,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400&auto=format&fit=crop&q=80",
        description: "Deep conditioning steam, softening balm, and beard comb out."
      },
      {
        id: "m-brd-4",
        name: "Grey Blending",
        price: 500,
        duration: "30 min",
        img: "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=400&auto=format&fit=crop&q=80",
        description: "Natural semi-permanent tint camouflaging grey beard hairs."
      }
    ]
  }
];

export function ServicesPage() {
  const [gender, setGender] = useState<"Women" | "Men">("Women");
  const [selectedServices, setSelectedServices] = useState<ServiceCardItem[]>([]);
  const [viewAllSection, setViewAllSection] = useState<ServiceCategorySection | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const currentSections = gender === "Women" ? WOMEN_SERVICE_SECTIONS : MEN_SERVICE_SECTIONS;

  const toggleSelect = (item: ServiceCardItem) => {
    const isSelected = selectedServices.some((s) => s.id === item.id);
    if (isSelected) {
      setSelectedServices((prev) => prev.filter((s) => s.id !== item.id));
      toast.info(`Removed ${item.name}`);
    } else {
      setSelectedServices((prev) => [...prev, item]);
      toast.success(`Added ${item.name} (₹${item.price.toLocaleString("en-IN")})`);
    }
  };

  const isSelected = (id: string) => selectedServices.some((s) => s.id === id);

  const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);

  // Badge icon and styling helper
  const renderBadge = (badge?: string) => {
    if (!badge) return null;
    switch (badge) {
      case "Popular":
        return (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FDF3D6] text-[#9A6F1A] text-[8px] sm:text-[9px] font-bold shadow-xs">
            <Crown className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-[#9A6F1A]" />
            <span>Popular</span>
          </span>
        );
      case "Trending":
        return (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FFECE5] text-[#D94F00] text-[8px] sm:text-[9px] font-bold shadow-xs">
            <Flame className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-[#D94F00]" />
            <span>Trending</span>
          </span>
        );
      case "Essential":
        return (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#FDF3D6] text-[#9A6F1A] text-[8px] sm:text-[9px] font-bold shadow-xs">
            <Sparkles className="h-2 w-2 sm:h-2.5 sm:w-2.5 fill-[#9A6F1A]" />
            <span>Essential</span>
          </span>
        );
      case "Relax":
        return (
          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md bg-[#F5EFE6] text-[#7A6143] text-[8px] sm:text-[9px] font-bold shadow-xs">
            <Smile className="h-2 w-2 sm:h-2.5 sm:w-2.5" />
            <span>Relax</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <main className="min-h-screen bg-[#FAF8F5] pb-24 text-stone-900 font-sans">
      {/* Top Header & Gender Toggle */}
      <div className="bg-[#FAF8F5] px-3 sm:px-6 pt-3 pb-2 flex items-center justify-between border-b border-[#EAE4D9]/60">
        <div className="flex items-center gap-2">
          <h1 className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-stone-900">
            Services
          </h1>
          <span className="text-xs text-stone-500 font-medium hidden sm:inline">
            Select treatments for your appointment
          </span>
        </div>

        {/* Gender Toggle Pill */}
        <div className="inline-flex rounded-full bg-[#EFE9DF] p-1 shadow-inner">
          <button
            onClick={() => setGender("Women")}
            className={`rounded-full px-3.5 sm:px-4 py-1 text-xs font-bold transition-all ${
              gender === "Women"
                ? "bg-white text-stone-950 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Women
          </button>
          <button
            onClick={() => setGender("Men")}
            className={`rounded-full px-3.5 sm:px-4 py-1 text-xs font-bold transition-all ${
              gender === "Men"
                ? "bg-white text-stone-950 shadow-xs"
                : "text-stone-600 hover:text-stone-900"
            }`}
          >
            Men
          </button>
        </div>
      </div>

      {/* Services List: 4 in a Row per Section */}
      <div className="px-2.5 sm:px-6 py-3 space-y-6 max-w-7xl mx-auto">
        {currentSections.map((sec) => (
          <section key={sec.id} className="space-y-2.5">
            {/* Section Header */}
            <div className="flex items-center justify-between px-1">
              <h2 className="font-serif text-[17px] sm:text-[19px] font-bold text-stone-900 tracking-tight">
                {sec.name}
              </h2>
              <button
                onClick={() => setViewAllSection(sec)}
                className="inline-flex items-center gap-1 text-[12px] sm:text-[13px] font-bold text-[#B38328] hover:text-[#9A6F1A] transition-colors group"
              >
                <span>View All</span>
                <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>

            {/* Exactly 4 in a Row Grid */}
            <div className="grid grid-cols-4 gap-2 sm:gap-3.5">
              {sec.items.map((item) => {
                const selected = isSelected(item.id);
                return (
                  <article
                    key={item.id}
                    className={`group relative flex flex-col justify-between rounded-2xl bg-white border transition-all duration-200 overflow-hidden shadow-2xs hover:shadow-md ${
                      selected
                        ? "border-[#B38328] ring-2 ring-[#B38328]/25 bg-[#FFFDF8]"
                        : "border-[#EDE7DC] hover:border-[#DACFBD]"
                    }`}
                  >
                    {/* Top Image with Badge */}
                    <div className="relative aspect-square sm:aspect-[4/3] w-full overflow-hidden bg-stone-100">
                      <img
                        src={item.img}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />

                      {/* Pill Badge (Popular, Trending, Essential, Relax) */}
                      {item.badge && (
                        <div className="absolute top-1 left-1 z-10 pointer-events-none">
                          {renderBadge(item.badge)}
                        </div>
                      )}
                    </div>

                    {/* Bottom Metadata & Plus Button */}
                    <div className="p-1.5 sm:p-2.5 flex flex-col flex-1 justify-between">
                      <div>
                        {/* Service Title */}
                        <h3 
                          title={item.name}
                          className="font-bold text-[11px] sm:text-[12.5px] text-stone-900 truncate leading-tight tracking-tight"
                        >
                          {item.name}
                        </h3>

                        {/* Price */}
                        <div className="mt-0.5 font-black text-[10px] sm:text-[11.5px] text-stone-950">
                          ₹{item.price.toLocaleString("en-IN")}
                        </div>
                      </div>

                      {/* Duration & Circular Add/Remove Action */}
                      <div className="mt-1.5 pt-1 border-t border-stone-100 flex items-center justify-between">
                        <span className="flex items-center gap-0.5 text-[9px] sm:text-[10px] font-medium text-stone-500">
                          <Clock className="h-2.5 w-2.5 sm:h-3 sm:w-3 text-stone-400" />
                          <span>{item.duration}</span>
                        </span>

                        <button
                          aria-label={selected ? `Remove ${item.name}` : `Add ${item.name}`}
                          onClick={() => toggleSelect(item)}
                          className={`grid h-5 w-5 sm:h-6 sm:w-6 place-items-center rounded-full transition-all active:scale-90 ${
                            selected
                              ? "bg-[#B38328] text-white shadow-xs"
                              : "bg-[#FAF5EB] hover:bg-[#F3E7D3] border border-[#EAE0D0] text-stone-800"
                          }`}
                        >
                          {selected ? (
                            <Check className="h-3 w-3 stroke-[3]" />
                          ) : (
                            <Plus className="h-3 w-3 stroke-[2.5]" />
                          )}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Floating Selected Summary Bar (When 1+ services selected) */}
      {selectedServices.length > 0 && (
        <div className="fixed bottom-18 inset-x-2 sm:inset-x-auto sm:left-1/2 sm:-translate-x-1/2 sm:w-[480px] z-30 pointer-events-auto">
          <div className="flex items-center justify-between gap-3 bg-stone-950 text-white rounded-2xl p-3 shadow-2xl border border-stone-800 backdrop-blur-md">
            <div className="flex items-center gap-2 pl-1">
              <div className="grid h-7 w-7 place-items-center rounded-full bg-[#B38328] text-white text-xs font-bold">
                {selectedServices.length}
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold leading-tight">
                  {selectedServices.length} Service{selectedServices.length > 1 ? "s" : ""} Selected
                </span>
                <span className="text-[11px] text-[#F5D580] font-black">
                  ₹{totalPrice.toLocaleString("en-IN")} Total
                </span>
              </div>
            </div>

            <Link
              to="/account"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-[#C9982E] to-[#E5B558] text-stone-950 text-xs font-black hover:opacity-95 shadow-md active:scale-95 transition-all"
            >
              <Calendar className="h-3.5 w-3.5" />
              <span>Book Appointment</span>
            </Link>
          </div>
        </div>
      )}

      {/* View All Dialog Modal */}
      <Dialog open={!!viewAllSection} onOpenChange={(open) => !open && setViewAllSection(null)}>
        <DialogContent className="max-w-lg rounded-2xl bg-card border-border p-5">
          <DialogHeader>
            <DialogTitle className="font-serif text-lg font-bold flex items-center justify-between">
              <span>{viewAllSection?.name} Services</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-muted-foreground">
              All available treatments in {viewAllSection?.name.toLowerCase()}
            </DialogDescription>
          </DialogHeader>

          {/* Search Filter inside modal */}
          <div className="relative mt-2">
            <Search className="h-4 w-4 absolute left-3 top-2.5 text-muted-foreground" />
            <input
              type="text"
              placeholder="Search treatments..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs rounded-xl border border-border bg-background focus:outline-hidden focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="mt-3 max-h-[60vh] overflow-y-auto space-y-2 pr-1">
            {viewAllSection?.items
              .filter((it) => it.name.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((it) => {
                const selected = isSelected(it.id);
                return (
                  <div
                    key={it.id}
                    className="flex items-center justify-between p-2.5 rounded-xl border border-border/80 bg-background/60 hover:bg-muted/40 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <img
                        src={it.img}
                        alt={it.name}
                        className="h-11 w-11 rounded-lg object-cover shrink-0"
                      />
                      <div>
                        <div className="text-xs font-bold text-foreground flex items-center gap-1.5">
                          <span>{it.name}</span>
                          {it.badge && renderBadge(it.badge)}
                        </div>
                        <div className="text-[11px] text-muted-foreground mt-0.5">
                          ₹{it.price.toLocaleString("en-IN")} · {it.duration}
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => toggleSelect(it)}
                      className={`h-7 px-3 rounded-full text-xs font-bold transition-all ${
                        selected
                          ? "bg-[#B38328] text-white"
                          : "bg-muted hover:bg-muted/80 text-foreground"
                      }`}
                    >
                      {selected ? "Selected" : "Add"}
                    </button>
                  </div>
                );
              })}
          </div>
        </DialogContent>
      </Dialog>
    </main>
  );
}

export default ServicesPage;
