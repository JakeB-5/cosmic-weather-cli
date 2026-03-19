# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Cosmic Weather CLI — a zero-dependency TypeScript CLI tool that combines NASA space data (APOD, Near-Earth Objects) with Open-Meteo weather data into a single terminal dashboard.

## Build & Run

```bash
npm install          # Install dev dependencies (typescript, tsx, @types/node)
npm run build        # Compile TypeScript → dist/
npm run dev          # Run with tsx (no build needed)
node dist/index.js   # Run compiled version
node dist/index.js --city Tokyo  # Specify city
```

## Architecture

```
src/
├── index.ts          # CLI entrypoint — arg parsing, concurrent API fetching, orchestration
├── types.ts          # Shared TypeScript interfaces (APOD, NeoAsteroid, WeatherData, DashboardData)
├── render.ts         # Terminal UI renderer — ANSI colors, box-drawing, word wrap
└── api/
    ├── nasa.ts       # NASA API client (APOD + NEO/NeoWs endpoints)
    └── weather.ts    # Open-Meteo client (geocoding + current weather) + WMO weather codes
```

**Key design decisions:**
- All three API calls run concurrently via `Promise.allSettled` — partial failures show warnings, not crashes
- Zero runtime dependencies — uses native `fetch` (Node 18+)
- ANSI escape codes used directly (no chalk/ink) to keep the project dependency-free
- NASA API key defaults to `DEMO_KEY`; override via `NASA_API_KEY` env var

## API Endpoints Used

- `GET https://api.nasa.gov/planetary/apod` — Astronomy Picture of the Day
- `GET https://api.nasa.gov/neo/rest/v1/feed` — Near Earth Objects by date range
- `GET https://api.open-meteo.com/v1/forecast` — Current weather (no auth needed)
- `GET https://geocoding-api.open-meteo.com/v1/search` — City name → lat/lon
