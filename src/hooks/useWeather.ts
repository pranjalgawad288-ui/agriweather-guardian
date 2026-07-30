import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWeather, searchCities } from "@/services/weatherApi";
import { useWeatherStore } from "@/store/useWeatherStore";
import { calculateRiskScore } from "@/algorithms/riskScore";
import { generateRecommendations } from "@/algorithms/recommendationEngine";
import { analyseForecast } from "@/algorithms/forecastTrend";
import type { GeoLocation } from "@/types/weather";

export function weatherQueryOptions(location: GeoLocation) {
  return {
    queryKey: ["weather", location.latitude.toFixed(3), location.longitude.toFixed(3)],
    queryFn: () => fetchWeather(location),
    staleTime: 10 * 60 * 1000,
    refetchOnWindowFocus: false,
  };
}

/**
 * Single source of truth for the dashboard: fetches weather for the active
 * location and derives risk, recommendations and trend insights from it.
 * Derived values are memoised so the algorithms don't rerun on every render.
 */
export function useWeather() {
  const location = useWeatherStore((s) => s.location);
  const crop = useWeatherStore((s) => s.crop);
  const query = useQuery(weatherQueryOptions(location));

  const derived = useMemo(() => {
    if (!query.data) return null;
    const { current, hourly, daily } = query.data;
    const risk = calculateRiskScore(current, hourly, daily[0]);
    return {
      risk,
      recommendations: generateRecommendations(current, risk, crop, hourly, daily[0]),
      insight: analyseForecast(hourly, daily),
    };
  }, [query.data, crop]);

  return { ...query, data: query.data, derived, location, crop };
}

export function useCitySearch(term: string) {
  return useQuery({
    queryKey: ["city-search", term],
    queryFn: () => searchCities(term),
    enabled: term.trim().length >= 2,
    staleTime: 60 * 60 * 1000,
  });
}
