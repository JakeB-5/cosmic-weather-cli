import type { DashboardData, NeoAsteroid } from "./types.js";
import { getWeatherDescription, getWeatherEmoji } from "./api/weather.js";

// ANSI color helpers
const c = {
  reset: "\x1b[0m",
  bold: "\x1b[1m",
  dim: "\x1b[2m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  bgBlue: "\x1b[44m",
  bgMagenta: "\x1b[45m",
};

function box(title: string, content: string, width: number, color: string): string {
  const lines: string[] = [];
  const innerWidth = width - 4;
  const titleStr = ` ${title} `;
  const topPadding = Math.max(0, innerWidth - titleStr.length - 2);

  lines.push(`${color}╭─${c.bold}${titleStr}${c.reset}${color}${"─".repeat(topPadding)}──╮${c.reset}`);

  for (const line of content.split("\n")) {
    const stripped = line.replace(/\x1b\[[0-9;]*m/g, "");
    const padding = Math.max(0, innerWidth - stripped.length);
    lines.push(`${color}│${c.reset} ${line}${" ".repeat(padding)} ${color}│${c.reset}`);
  }

  lines.push(`${color}╰${"─".repeat(innerWidth + 2)}╯${c.reset}`);
  return lines.join("\n");
}

function truncate(str: string, max: number): string {
  return str.length > max ? str.slice(0, max - 1) + "…" : str;
}

function formatDistance(km: string): string {
  const val = parseFloat(km);
  if (val > 1_000_000) return `${(val / 1_000_000).toFixed(1)}M km`;
  if (val > 1_000) return `${(val / 1_000).toFixed(0)}K km`;
  return `${val.toFixed(0)} km`;
}

function formatSpeed(kmh: string): string {
  return `${(parseFloat(kmh) / 1000).toFixed(1)}K km/h`;
}

function renderAsteroid(neo: NeoAsteroid, idx: number): string {
  const hazard = neo.is_potentially_hazardous
    ? `${c.red}${c.bold}⚠ HAZARDOUS${c.reset}`
    : `${c.green}● Safe${c.reset}`;
  const name = truncate(neo.name.replace(/[()]/g, ""), 28);
  const dist = formatDistance(neo.close_approach.miss_distance_km);
  const speed = formatSpeed(neo.close_approach.velocity_kmh);
  const size = `${(neo.estimated_diameter_km.min * 1000).toFixed(0)}-${(neo.estimated_diameter_km.max * 1000).toFixed(0)}m`;

  return [
    `${c.yellow}${idx + 1}.${c.reset} ${c.bold}${name}${c.reset}  ${hazard}`,
    `   ${c.dim}Distance:${c.reset} ${dist}  ${c.dim}Speed:${c.reset} ${speed}  ${c.dim}Size:${c.reset} ${size}`,
  ].join("\n");
}

function windDirection(deg: number): string {
  const dirs = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"];
  return dirs[Math.round(deg / 45) % 8];
}

export function renderDashboard(data: DashboardData, termWidth: number): string {
  const width = Math.min(termWidth, 80);
  const sections: string[] = [];

  // Header
  const header = `${c.bgBlue}${c.white}${c.bold}  🌌 COSMIC WEATHER DASHBOARD  ${c.reset}`;
  const dateStr = `${c.dim}${data.fetchedAt.toLocaleString()}${c.reset}`;
  sections.push(`\n${header}  ${dateStr}\n`);

  // Weather section
  if (data.weather) {
    const w = data.weather;
    const emoji = getWeatherEmoji(w.weather_code, w.is_day);
    const desc = getWeatherDescription(w.weather_code);
    const weatherContent = [
      `${emoji}  ${c.bold}${w.temperature}°C${c.reset} — ${desc}`,
      `${c.dim}Wind:${c.reset} ${w.windspeed} km/h ${windDirection(w.wind_direction)}  ${c.dim}Time:${c.reset} ${w.is_day ? "☀️ Day" : "🌙 Night"}`,
    ].join("\n");
    sections.push(box(`🌍 ${w.location} Weather`, weatherContent, width, c.cyan));
  }

  // APOD section
  if (data.apod) {
    const explanation = truncate(data.apod.explanation, width * 3);
    const wrapped = wordWrap(explanation, width - 6);
    const apodContent = [
      `${c.bold}${data.apod.title}${c.reset}`,
      `${c.dim}${data.apod.date}${data.apod.copyright ? ` © ${data.apod.copyright}` : ""}${c.reset}`,
      "",
      wrapped,
      "",
      `${c.blue}${data.apod.url}${c.reset}`,
    ].join("\n");
    sections.push(box("🔭 Astronomy Picture of the Day", apodContent, width, c.magenta));
  }

  // Asteroids section
  if (data.asteroids.length > 0) {
    const hazardCount = data.asteroids.filter((a) => a.is_potentially_hazardous).length;
    const summary = hazardCount > 0
      ? `${c.red}${hazardCount} potentially hazardous${c.reset} of ${data.asteroids.length} near-Earth objects today`
      : `${c.green}${data.asteroids.length} near-Earth objects today — all safe${c.reset}`;

    const asteroidContent = [
      summary,
      "",
      ...data.asteroids.map((a, i) => renderAsteroid(a, i)),
    ].join("\n");
    sections.push(box("☄️  Near-Earth Asteroids", asteroidContent, width, c.yellow));
  }

  // Footer
  sections.push(
    `${c.dim}Data: NASA API + Open-Meteo | Run with --city <name> to change location${c.reset}\n`
  );

  return sections.join("\n");
}

function wordWrap(text: string, maxWidth: number): string {
  const words = text.split(" ");
  const lines: string[] = [];
  let current = "";

  for (const word of words) {
    if (current.length + word.length + 1 > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = current ? `${current} ${word}` : word;
    }
  }
  if (current) lines.push(current);
  return lines.join("\n");
}
