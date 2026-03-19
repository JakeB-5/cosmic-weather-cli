import type { WeatherData } from "../types.js";

const OPEN_METEO_BASE = "https://api.open-meteo.com/v1";
const GEOCODING_BASE = "https://geocoding-api.open-meteo.com/v1";
const TIMEOUT = 10_000;

// WMO Weather interpretation codes
const WEATHER_CODES: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Slight showers",
  81: "Moderate showers",
  82: "Violent showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm w/ slight hail",
  99: "Thunderstorm w/ heavy hail",
};

export function getWeatherDescription(code: number): string {
  return WEATHER_CODES[code] || `Unknown (${code})`;
}

export function getWeatherEmoji(code: number, isDay: boolean): string {
  if (code === 0) return isDay ? "☀️" : "🌙";
  if (code <= 2) return isDay ? "⛅" : "☁️";
  if (code === 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 55) return "🌦️";
  if (code <= 65) return "🌧️";
  if (code <= 77) return "❄️";
  if (code <= 82) return "🌧️";
  if (code <= 86) return "🌨️";
  return "⛈️";
}

interface GeoResult {
  name: string;
  latitude: number;
  longitude: number;
  country: string;
}

export async function geocodeCity(city: string): Promise<GeoResult> {
  const res = await fetch(
    `${GEOCODING_BASE}/search?name=${encodeURIComponent(city)}&count=1&language=en`,
    { signal: AbortSignal.timeout(TIMEOUT) }
  );
  if (!res.ok) throw new Error(`Geocoding API error: ${res.status}`);
  const data = await res.json();
  if (!data.results?.length) throw new Error(`City not found: ${city}`);
  const r = data.results[0];
  return {
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
  };
}

export async function fetchWeather(
  lat: number,
  lon: number,
  locationName: string
): Promise<WeatherData> {
  const res = await fetch(
    `${OPEN_METEO_BASE}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,wind_direction_10m,is_day`,
    { signal: AbortSignal.timeout(TIMEOUT) }
  );
  if (!res.ok) throw new Error(`Open-Meteo API error: ${res.status}`);
  const data = await res.json();
  const current = data.current;

  return {
    temperature: current.temperature_2m,
    windspeed: current.wind_speed_10m,
    wind_direction: current.wind_direction_10m,
    weather_code: current.weather_code,
    is_day: current.is_day === 1,
    location: locationName,
  };
}
