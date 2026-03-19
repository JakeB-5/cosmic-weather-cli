import type { APOD, NeoAsteroid } from "../types.js";

const NASA_BASE = "https://api.nasa.gov";
const API_KEY = process.env.NASA_API_KEY || "DEMO_KEY";
const TIMEOUT = 10_000;

export async function fetchAPOD(): Promise<APOD> {
  const res = await fetch(`${NASA_BASE}/planetary/apod?api_key=${API_KEY}`, {
    signal: AbortSignal.timeout(TIMEOUT),
  });
  if (!res.ok) throw new Error(`NASA APOD API error: ${res.status}`);
  const data = await res.json();
  return {
    title: data.title,
    explanation: data.explanation,
    url: data.url,
    hdurl: data.hdurl,
    media_type: data.media_type,
    date: data.date,
    copyright: data.copyright,
  };
}

export async function fetchNearEarthObjects(): Promise<NeoAsteroid[]> {
  const today = new Date().toISOString().split("T")[0];
  const res = await fetch(
    `${NASA_BASE}/neo/rest/v1/feed?start_date=${today}&end_date=${today}&api_key=${API_KEY}`,
    { signal: AbortSignal.timeout(TIMEOUT) }
  );
  if (!res.ok) throw new Error(`NASA NEO API error: ${res.status}`);
  const data = await res.json();

  const neos: NeoAsteroid[] = [];
  const dateKey = Object.keys(data.near_earth_objects)[0];
  if (!dateKey) return neos;

  for (const neo of data.near_earth_objects[dateKey]) {
    const approach = neo.close_approach_data?.[0];
    neos.push({
      name: neo.name,
      id: neo.id,
      estimated_diameter_km: {
        min: neo.estimated_diameter.kilometers.estimated_diameter_min,
        max: neo.estimated_diameter.kilometers.estimated_diameter_max,
      },
      is_potentially_hazardous: neo.is_potentially_hazardous_asteroid,
      close_approach: {
        date: approach?.close_approach_date_full || today,
        velocity_kmh: approach?.relative_velocity?.kilometers_per_hour || "0",
        miss_distance_km: approach?.miss_distance?.kilometers || "0",
      },
    });
  }

  // Sort by closest approach
  neos.sort(
    (a, b) =>
      parseFloat(a.close_approach.miss_distance_km) -
      parseFloat(b.close_approach.miss_distance_km)
  );

  return neos.slice(0, 5);
}
