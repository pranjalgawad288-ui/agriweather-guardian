import { useEffect, useRef, useState } from "react";
import { Loader2, LocateFixed, Search } from "lucide-react";
import { toast } from "sonner";
import { useCitySearch } from "@/hooks/useWeather";
import { reverseGeocode } from "@/services/weatherApi";
import { useWeatherStore } from "@/store/useWeatherStore";
import type { GeoLocation } from "@/types/weather";

export function SearchBar({ onPicked }: { onPicked?: (l: GeoLocation) => void }) {
  const [term, setTerm] = useState("");
  const [debounced, setDebounced] = useState("");
  const [open, setOpen] = useState(false);
  const [locating, setLocating] = useState(false);
  const setLocation = useWeatherStore((s) => s.setLocation);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = setTimeout(() => setDebounced(term), 300);
    return () => clearTimeout(id);
  }, [term]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const { data: results = [], isFetching } = useCitySearch(debounced);

  function pick(loc: GeoLocation) {
    setLocation(loc);
    onPicked?.(loc);
    setTerm("");
    setOpen(false);
    toast.success(`Showing weather for ${loc.name}`);
  }

  function detect() {
    if (!navigator.geolocation) {
      toast.error("Location is not available in this browser");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const loc = await reverseGeocode(pos.coords.latitude, pos.coords.longitude);
        setLocating(false);
        pick(loc);
      },
      () => {
        setLocating(false);
        toast.error("Could not detect your location. Search for your city instead.");
      },
      { timeout: 8000 },
    );
  }

  return (
    <div ref={boxRef} className="relative w-full">
      <div className="glass flex items-center gap-2 rounded-full px-4 py-2.5">
        <Search className="h-4 w-4 shrink-0 opacity-70" aria-hidden />
        <input
          type="search"
          value={term}
          onChange={(e) => {
            setTerm(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search any city or farm location"
          aria-label="Search for a city"
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:opacity-60"
        />
        {isFetching && <Loader2 className="h-4 w-4 shrink-0 animate-spin opacity-70" aria-hidden />}
        <button
          type="button"
          onClick={detect}
          aria-label="Use my current location"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground transition-transform hover:scale-105 disabled:opacity-60"
          disabled={locating}
        >
          {locating ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            <LocateFixed className="h-4 w-4" aria-hidden />
          )}
        </button>
      </div>

      {open && results.length > 0 && (
        <ul className="glass absolute z-30 mt-2 max-h-72 w-full overflow-auto rounded-2xl p-1.5 text-sm">
          {results.map((r) => (
            <li key={`${r.latitude}-${r.longitude}`}>
              <button
                type="button"
                onClick={() => pick(r)}
                className="w-full truncate rounded-xl px-3 py-2 text-left transition-colors hover:bg-white/35"
              >
                <span className="font-medium">{r.name}</span>
                <span className="opacity-70">
                  {r.admin1 ? `, ${r.admin1}` : ""} · {r.country}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
