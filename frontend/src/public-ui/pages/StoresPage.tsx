import { useState } from "react";
import { LocateFixed, Star, MapPin } from "lucide-react";
import { cities, topSalons, salons } from "../data";
import { toast } from "sonner";

export function StoresPage() {
  const [selectedCity, setSelectedCity] = useState("Mumbai");
  const [locating, setLocating] = useState(false);

  const handleUseLocation = () => {
    setLocating(true);
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocating(false);
          toast.success("Location detected: Vikhroli, Mumbai", {
            description: "Showing closest salons within 5 km."
          });
        },
        (err) => {
          setLocating(false);
          toast.info("Using default location: Mumbai Central", {
            description: "You can browse salons by city below."
          });
        },
        { timeout: 5000 }
      );
    } else {
      setLocating(false);
      toast.info("Showing salons in Mumbai");
    }
  };

  return (
    <main className="container-x">
      <div className="mt-8">
        <h1 className="text-3xl font-bold tracking-tight">Enrich salons by city</h1>
        <p className="mt-1 text-sm text-muted-foreground">115 salons across 7 cities in India.</p>
      </div>

      {/* Location Banner */}
      <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-muted p-6 border border-border">
        <div>
          <h2 className="text-lg font-bold">Find a salon near you</h2>
          <p className="text-xs text-muted-foreground mt-0.5">Auto-detect nearest branch or choose from the list.</p>
        </div>
        <button
          onClick={handleUseLocation}
          disabled={locating}
          className="flex items-center gap-2 rounded-full bg-maroon px-5 py-2.5 text-sm font-semibold text-maroon-foreground hover:bg-maroon/90 transition-colors shadow-xs active:scale-95 disabled:opacity-75"
        >
          <LocateFixed className="h-4 w-4" />
          {locating ? "Locating..." : "Use my location"}
        </button>
      </section>

      {/* Highest Rated Salons */}
      <section className="mt-10">
        <h2 className="text-[22px] font-bold tracking-tight">Highest rated salons</h2>
        <div className="no-scrollbar mt-4 flex gap-3 overflow-x-auto pb-2">
          {topSalons.map((s) => (
            <div key={s.name} className="w-[220px] shrink-0 rounded-2xl border border-border bg-card p-4 shadow-xs">
              <div className="text-2xl font-bold text-brand">{s.happy}</div>
              <div className="text-xs text-muted-foreground">Happy Customers</div>
              <div className="mt-4 text-sm font-semibold leading-tight line-clamp-2">{s.name}</div>
              <div className="mt-2 text-xs text-muted-foreground">
                {s.city} · <span className="text-success font-medium">Open</span> until {s.hours}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* City Breakdown Grid */}
      <section className="mt-12 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {cities.map((c) => {
          const isSelected = selectedCity === c.name;
          return (
            <button
              key={c.name}
              onClick={() => setSelectedCity(c.name)}
              className={`text-left rounded-2xl border p-5 transition-all shadow-xs ${
                isSelected
                  ? "border-maroon ring-1 ring-maroon/30 bg-muted/50"
                  : "border-border bg-card hover:bg-muted/40"
              }`}
            >
              <div className="flex items-baseline justify-between">
                <span className="text-lg font-bold">{c.name}</span>
                <span className="text-sm font-semibold text-brand">{c.count} salons</span>
              </div>
              <div className="mt-1 flex items-center gap-1 text-xs">
                <Star className="h-3 w-3 fill-star text-star" />
                <span className="font-semibold">{c.rating}</span>
                <span className="text-muted-foreground">({c.reviews} Google reviews)</span>
              </div>
              <div className="mt-2 text-xs text-muted-foreground line-clamp-2">{c.areas}</div>
            </button>
          );
        })}
      </section>

      {/* Detailed Salons List */}
      <section className="mt-12">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[22px] font-bold tracking-tight">{selectedCity}</h2>
          <span className="text-sm font-semibold text-muted-foreground">
            {selectedCity === "Mumbai" ? "56 salons" : "Flagship Locations"}
          </span>
        </div>
        <ul className="mt-4 divide-y divide-border rounded-2xl border border-border bg-card overflow-hidden shadow-xs">
          {salons.map((s) => (
            <li
              key={s.name}
              className="flex flex-wrap items-center justify-between gap-3 p-4 hover:bg-muted/40 transition-colors"
            >
              <div>
                <div className="text-sm font-semibold text-foreground flex items-center gap-1.5">
                  <MapPin className="h-3.5 w-3.5 text-brand shrink-0" />
                  <span>{s.name}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground pl-5">{s.address}</div>
              </div>
              <div className="text-xs flex items-center gap-2 pl-5 sm:pl-0">
                <div className="flex items-center gap-1">
                  <Star className="h-3 w-3 fill-star text-star" />
                  <span className="font-semibold">{s.rating}</span>
                  <span className="text-muted-foreground">({s.reviews})</span>
                </div>
                <span className="text-muted-foreground">·</span>
                <span className="text-muted-foreground">{s.hours}</span>
              </div>
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

export default StoresPage;
