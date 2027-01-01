"use client";

import { useState } from "react";

type Forecast = { date: string; high: number; low: number; rain: number; code: number };

export function WeatherClient() {
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState<{ name: string; latitude: number; longitude: number } | null>(null);
  const [forecast, setForecast] = useState<Forecast[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function loadForecast(latitude: number, longitude: number, name: string) {
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weather_code&timezone=auto&forecast_days=7`);
      if (!response.ok) throw new Error("Weather request failed.");
      const data = await response.json();
      setLocation({ name, latitude, longitude });
      setForecast(data.daily.time.map((date: string, index: number) => ({
        date,
        high: data.daily.temperature_2m_max[index],
        low: data.daily.temperature_2m_min[index],
        rain: data.daily.precipitation_sum[index],
        code: data.daily.weather_code[index],
      })));
    } catch {
      setError("Unable to load the forecast.");
    } finally {
      setLoading(false);
    }
  }

  async function searchTown() {
    if (!query.trim()) return;
    setLoading(true);
    setError("");
    try {
      const response = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query.trim())}&count=5&language=en&format=json`);
      const data = await response.json();
      const place = data.results?.[0];
      if (!place) throw new Error("Town not found.");
      await loadForecast(place.latitude, place.longitude, [place.name, place.admin1, place.country].filter(Boolean).join(", "));
    } catch {
      setError("Town not found.");
      setLoading(false);
    }
  }

  function useCurrentLocation() {
    setError("");
    navigator.geolocation.getCurrentPosition(
      (position) => loadForecast(position.coords.latitude, position.coords.longitude, "Current location"),
      () => setError("Location permission was denied.")
    );
  }

  return (
    <section className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
      <h1 className="text-3xl font-bold">Weather</h1>
      <p className="mt-2 text-muted-foreground">Seven-day forecast from Open-Meteo.</p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Town or village" aria-label="Town or village" className="min-h-12 flex-1 rounded-[var(--radius-input)] border border-input bg-background px-4" />
        <button onClick={searchTown} disabled={loading} className="min-h-12 rounded-[var(--radius-button)] bg-primary px-5 font-bold text-primary-foreground">Search</button>
        <button onClick={useCurrentLocation} disabled={loading} className="min-h-12 rounded-[var(--radius-button)] border border-input px-5 font-bold">Use my current location</button>
      </div>
      {location && <p className="mt-5 font-bold">Forecast for {location.name}</p>}
      {error && <p className="mt-5 font-bold text-destructive">{error}</p>}
      {loading && <p className="mt-5 text-muted-foreground">Loading forecast...</p>}
      {forecast.length > 0 && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {forecast.map((day) => <div key={day.date} className="rounded-[var(--radius-card)] border border-border bg-card p-4"><p className="font-bold">{day.date}</p><p className="mt-2">High {day.high}°C</p><p>Low {day.low}°C</p><p>Rain {day.rain} mm</p></div>)}
        </div>
      )}
    </section>
  );
}
