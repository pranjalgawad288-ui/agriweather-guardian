/**
 * Weather domain types shared by the API layer, algorithms and UI.
 * Keeping these decoupled from any provider payload means a future switch
 * (OpenWeatherMap, IoT sensors) only needs a new mapper in services/.
 */

export type WeatherKind = "sunny" | "cloudy" | "rain" | "storm" | "snow" | "fog";

export interface GeoLocation {
  name: string;
  country: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone?: string;
}

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  windGusts: number;
  windDirection: number;
  cloudCover: number;
  pressure: number;
  visibility: number;
  uvIndex: number;
  precipitation: number;
  rainProbability: number;
  isDay: boolean;
  weatherCode: number;
  kind: WeatherKind;
  description: string;
  time: string;
  sunrise: string;
  sunset: string;
  airQuality: number | null;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  humidity: number;
  rainProbability: number;
  precipitation: number;
  windSpeed: number;
  weatherCode: number;
  kind: WeatherKind;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  tempMax: number;
  tempMin: number;
  rainProbability: number;
  precipitation: number;
  windMax: number;
  uvMax: number;
  weatherCode: number;
  kind: WeatherKind;
  description: string;
  sunrise: string;
  sunset: string;
}

export interface WeatherBundle {
  location: GeoLocation;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}
