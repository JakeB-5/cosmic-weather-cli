// NASA Astronomy Picture of the Day
export interface APOD {
  title: string;
  explanation: string;
  url: string;
  hdurl?: string;
  media_type: string;
  date: string;
  copyright?: string;
}

// NASA Near Earth Object
export interface NeoAsteroid {
  name: string;
  id: string;
  estimated_diameter_km: { min: number; max: number };
  is_potentially_hazardous: boolean;
  close_approach: {
    date: string;
    velocity_kmh: string;
    miss_distance_km: string;
  };
}

// Open-Meteo current weather
export interface WeatherData {
  temperature: number;
  windspeed: number;
  wind_direction: number;
  weather_code: number;
  is_day: boolean;
  location: string;
}

// Combined dashboard data
export interface DashboardData {
  apod: APOD | null;
  asteroids: NeoAsteroid[];
  weather: WeatherData | null;
  fetchedAt: Date;
}
