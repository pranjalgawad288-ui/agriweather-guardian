import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { GeoLocation } from "@/types/weather";
import type { CropKey } from "@/algorithms/recommendationEngine";

const DEFAULT_LOCATION: GeoLocation = {
  name: "Nashik",
  country: "India",
  admin1: "Maharashtra",
  latitude: 19.9975,
  longitude: 73.7898,
};

export type ThemeMode = "light" | "dark";

interface WeatherState {
  location: GeoLocation;
  crop: CropKey;
  theme: ThemeMode;
  setLocation: (l: GeoLocation) => void;
  setCrop: (c: CropKey) => void;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
}

export const useWeatherStore = create<WeatherState>()(
  persist(
    (set, get) => ({
      location: DEFAULT_LOCATION,
      crop: "tomato",
      theme: "light",
      setLocation: (location) => set({ location }),
      setCrop: (crop) => set({ crop }),
      setTheme: (theme) => set({ theme }),
      toggleTheme: () => set({ theme: get().theme === "dark" ? "light" : "dark" }),
    }),
    { name: "agriweather-preferences" },
  ),
);

export { DEFAULT_LOCATION };
