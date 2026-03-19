#!/usr/bin/env node

import { fetchAPOD, fetchNearEarthObjects } from "./api/nasa.js";
import { fetchWeather, geocodeCity } from "./api/weather.js";
import { renderDashboard } from "./render.js";
import type { DashboardData } from "./types.js";

function parseArgs(args: string[]): { city: string } {
  const cityIdx = args.indexOf("--city");
  const city = cityIdx !== -1 && args[cityIdx + 1] ? args[cityIdx + 1] : "Seoul";
  return { city };
}

async function main() {
  const { city } = parseArgs(process.argv.slice(2));
  const termWidth = process.stdout.columns || 80;

  console.log("\x1b[2m⏳ Fetching cosmic and weather data...\x1b[0m\n");

  const data: DashboardData = {
    apod: null,
    asteroids: [],
    weather: null,
    fetchedAt: new Date(),
  };

  // Fetch all data concurrently with graceful error handling
  const results = await Promise.allSettled([
    fetchAPOD(),
    fetchNearEarthObjects(),
    (async () => {
      const geo = await geocodeCity(city);
      return fetchWeather(geo.latitude, geo.longitude, `${geo.name}, ${geo.country}`);
    })(),
  ]);

  if (results[0].status === "fulfilled") {
    data.apod = results[0].value;
  } else {
    console.error(`\x1b[33m⚠ APOD unavailable: ${results[0].reason}\x1b[0m`);
  }

  if (results[1].status === "fulfilled") {
    data.asteroids = results[1].value;
  } else {
    console.error(`\x1b[33m⚠ Asteroid data unavailable: ${results[1].reason}\x1b[0m`);
  }

  if (results[2].status === "fulfilled") {
    data.weather = results[2].value;
  } else {
    console.error(`\x1b[33m⚠ Weather unavailable: ${results[2].reason}\x1b[0m`);
  }

  console.log(renderDashboard(data, termWidth));
}

main().catch((err) => {
  console.error(`\x1b[31mFatal error: ${err.message}\x1b[0m`);
  process.exit(1);
});
