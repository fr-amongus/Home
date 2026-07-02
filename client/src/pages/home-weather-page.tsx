import { useState, useEffect, useRef } from "react";
import { NavigationBar } from "@/components/layout/navigation-bar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Sun, Cloud, CloudRain, Wind, Thermometer, Droplets,
  Eye, MapPin, Clock, Search, Navigation, Gauge,
  Sunrise, Sunset, Umbrella, RefreshCw, CloudSnow
} from "lucide-react";

interface WeatherCurrent {
  temp: number;
  feelsLike: number;
  humidity: number;
  windSpeed: number;
  windDir: number;
  pressure: number;
  visibility: number | null;
  precipitation: number;
  label: string;
  emoji: string;
}

interface WeatherHour {
  time: string;
  temp: number;
  pop: number;
  label: string;
  emoji: string;
}

interface WeatherDay {
  date: string;
  day: string;
  high: number;
  low: number;
  precipitation: number;
  windMax: number;
  uvMax: number;
  sunrise: string;
  sunset: string;
  label: string;
  emoji: string;
}

interface WeatherData {
  location: string;
  lat: number;
  lon: number;
  timezone: string;
  updatedAt: string;
  current: WeatherCurrent;
  hourly: WeatherHour[];
  daily: WeatherDay[];
}

function windDirLabel(deg: number) {
  const dirs = ["N", "NE", "E", "SE", "S", "SO", "O", "NO"];
  return dirs[Math.round(deg / 45) % 8];
}

function uvColor(uv: number) {
  if (uv <= 2) return "text-green-600";
  if (uv <= 5) return "text-yellow-600";
  if (uv <= 7) return "text-orange-600";
  if (uv <= 10) return "text-red-600";
  return "text-purple-700";
}

function BgGradient({ emoji }: { emoji: string }) {
  const isSun = ["☀️", "🌤️"].includes(emoji);
  const isCloud = ["⛅", "☁️"].includes(emoji);
  const isRain = ["🌧️", "🌦️"].includes(emoji);
  const isStorm = emoji.includes("⛈️");
  const isSnow = ["❄️", "🌨️"].includes(emoji);
  const isFog = emoji.includes("🌫️");

  let bg = "from-blue-400 to-sky-300";
  if (isSun) bg = "from-amber-400 to-yellow-300";
  else if (isCloud) bg = "from-slate-400 to-gray-300";
  else if (isRain) bg = "from-blue-600 to-blue-400";
  else if (isStorm) bg = "from-gray-700 to-gray-500";
  else if (isSnow) bg = "from-sky-200 to-blue-100";
  else if (isFog) bg = "from-gray-300 to-gray-200";

  return (
    <div className={`absolute inset-0 bg-gradient-to-br ${bg} opacity-80 rounded-2xl`} />
  );
}

export default function HomeWeatherPage() {
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [locating, setLocating] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function fetchWeather(params: string) {
    setIsLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/weather?${params}`);
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Erreur météo");
      }
      const data: WeatherData = await res.json();
      setWeather(data);
      setLastUpdated(new Date());
    } catch (e: any) {
      setError(e.message || "Impossible de charger la météo");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!search.trim()) return;
    fetchWeather(`city=${encodeURIComponent(search.trim())}`);
  }

  function handleGeolocate() {
    if (!navigator.geolocation) {
      fetchWeather("city=Paris");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        fetchWeather(`lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
      },
      () => {
        setLocating(false);
        // Fallback to Paris if geolocation denied
        fetchWeather("city=Paris");
      },
      { timeout: 8000 }
    );
  }

  function handleRefresh() {
    if (!weather) return;
    fetchWeather(`lat=${weather.lat}&lon=${weather.lon}`);
  }

  useEffect(() => {
    // Always load Paris immediately so the page is never blank
    fetchWeather("city=Paris").then(() => {
      // Then silently try to get the actual user location
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            fetchWeather(`lat=${pos.coords.latitude}&lon=${pos.coords.longitude}`);
          },
          () => {}, // Silently ignore geolocation errors — Paris is already shown
          { timeout: 6000 }
        );
      }
    });
  }, []);

  const emoji = weather?.current.emoji ?? "🌤️";

  return (
    <div className="bg-[#F0F0F0] min-h-screen">
      <NavigationBar />

      <main className="container mx-auto py-8 px-4 max-w-5xl">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="w-14 h-14 rounded-xl bg-yellow-500 flex items-center justify-center shrink-0">
            <Sun className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Home Weather</h1>
            <p className="text-gray-600 text-sm">Météo en temps réel • Données Open-Meteo</p>
          </div>
        </div>

        {/* Search bar */}
        <form onSubmit={handleSearch} className="flex gap-2 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              ref={inputRef}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher une ville… (ex: Lyon, Tokyo, New York)"
              className="pl-9 bg-white"
            />
          </div>
          <Button type="submit" disabled={isLoading || !search.trim()}>
            Rechercher
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={handleGeolocate}
            disabled={locating || isLoading}
            title="Utiliser ma position"
          >
            <Navigation className={`w-4 h-4 ${locating ? "animate-pulse text-blue-600" : ""}`} />
          </Button>
          {weather && (
            <Button type="button" variant="outline" onClick={handleRefresh} disabled={isLoading} title="Actualiser">
              <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
            </Button>
          )}
        </form>

        {/* Error */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
            {error}
          </div>
        )}

        {/* Loading skeleton */}
        {isLoading && !weather && (
          <div className="space-y-4">
            <Skeleton className="h-48 w-full rounded-2xl" />
            <div className="grid grid-cols-7 gap-2">
              {Array.from({ length: 7 }).map((_, i) => (
                <Skeleton key={i} className="h-32 rounded-xl" />
              ))}
            </div>
          </div>
        )}

        {/* Weather data */}
        {weather && (
          <div className="space-y-6">
            {/* ── Current weather hero ── */}
            <div className="relative overflow-hidden rounded-2xl shadow-lg">
              <BgGradient emoji={emoji} />
              <div className="relative p-6 text-white">
                <div className="flex items-start justify-between flex-wrap gap-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <MapPin className="w-4 h-4 opacity-80" />
                      <span className="text-lg font-semibold">{weather.location}</span>
                    </div>
                    <div className="flex items-end gap-3">
                      <span className="text-8xl font-extralight leading-none">{weather.current.temp}°</span>
                      <div className="mb-3">
                        <div className="text-4xl">{emoji}</div>
                        <div className="text-white/90 font-medium">{weather.current.label}</div>
                        <div className="text-white/70 text-sm">Ressenti {weather.current.feelsLike}°C</div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div className="bg-white/20 rounded-xl p-3 flex items-center gap-2 min-w-[110px]">
                      <Droplets className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="opacity-80 text-xs">Humidité</div>
                        <div className="font-semibold">{weather.current.humidity}%</div>
                      </div>
                    </div>
                    <div className="bg-white/20 rounded-xl p-3 flex items-center gap-2">
                      <Wind className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="opacity-80 text-xs">Vent</div>
                        <div className="font-semibold">{weather.current.windSpeed} km/h {windDirLabel(weather.current.windDir)}</div>
                      </div>
                    </div>
                    <div className="bg-white/20 rounded-xl p-3 flex items-center gap-2">
                      <Gauge className="w-4 h-4 shrink-0" />
                      <div>
                        <div className="opacity-80 text-xs">Pression</div>
                        <div className="font-semibold">{weather.current.pressure} hPa</div>
                      </div>
                    </div>
                    {weather.current.visibility != null && (
                      <div className="bg-white/20 rounded-xl p-3 flex items-center gap-2">
                        <Eye className="w-4 h-4 shrink-0" />
                        <div>
                          <div className="opacity-80 text-xs">Visibilité</div>
                          <div className="font-semibold">{weather.current.visibility} km</div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {lastUpdated && (
                  <div className="mt-4 flex items-center gap-1 text-white/60 text-xs">
                    <Clock className="w-3 h-3" />
                    Mis à jour à {lastUpdated.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}
                  </div>
                )}
              </div>
            </div>

            {/* ── Hourly forecast next 24h ── */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-gray-700">Prochaines 24 heures</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-hide">
                  {weather.hourly.map((h, i) => (
                    <div
                      key={i}
                      className="flex flex-col items-center gap-1 min-w-[60px] p-3 bg-gray-50 rounded-xl"
                    >
                      <span className="text-xs text-gray-500 font-medium">{h.time}</span>
                      <span className="text-xl">{h.emoji}</span>
                      <span className="font-bold text-sm">{h.temp}°</span>
                      {h.pop > 0 && (
                        <span className="text-xs text-blue-600 font-medium">{h.pop}%</span>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* ── 7-day forecast ── */}
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-gray-700">Prévisions 7 jours</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {weather.daily.map((day, i) => (
                    <div
                      key={i}
                      className={`grid grid-cols-[100px_1fr_auto] items-center gap-4 p-3 rounded-xl ${i === 0 ? "bg-blue-50 border border-blue-100" : "hover:bg-gray-50"}`}
                    >
                      <div>
                        <div className="font-semibold text-sm">{day.day}</div>
                        <div className="text-xs text-gray-500">{new Date(day.date + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "short" })}</div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{day.emoji}</span>
                        <div>
                          <div className="text-sm text-gray-700">{day.label}</div>
                          <div className="flex items-center gap-3 text-xs text-gray-500 mt-0.5">
                            {day.precipitation > 0 && (
                              <span className="flex items-center gap-0.5">
                                <Umbrella className="w-3 h-3 text-blue-500" /> {day.precipitation} mm
                              </span>
                            )}
                            <span className="flex items-center gap-0.5">
                              <Wind className="w-3 h-3 text-green-500" /> {day.windMax} km/h
                            </span>
                            <span className={`flex items-center gap-0.5 ${uvColor(day.uvMax)}`}>
                              <Sun className="w-3 h-3" /> UV {day.uvMax}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-gray-900">{day.high}°</span>
                        <span className="text-gray-400 mx-1">/</span>
                        <span className="text-gray-500">{day.low}°</span>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* ── Sunrise / Sunset + extra info ── */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold text-gray-700">Lever & Coucher du soleil</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-around py-4">
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center">
                        <Sunrise className="w-6 h-6 text-orange-500" />
                      </div>
                      <span className="text-xs text-gray-500">Lever</span>
                      <span className="text-xl font-bold text-gray-800">{weather.daily[0]?.sunrise}</span>
                    </div>
                    <div className="h-px flex-1 bg-gradient-to-r from-orange-300 via-yellow-400 to-orange-500 mx-4" />
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center">
                        <Sunset className="w-6 h-6 text-indigo-500" />
                      </div>
                      <span className="text-xs text-gray-500">Coucher</span>
                      <span className="text-xl font-bold text-gray-800">{weather.daily[0]?.sunset}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold text-gray-700">Indicateurs du jour</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4 py-2">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center shrink-0">
                        <Droplets className="w-5 h-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Humidité</div>
                        <div className="font-bold">{weather.current.humidity}%</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center shrink-0">
                        <Wind className="w-5 h-5 text-green-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Vent max.</div>
                        <div className="font-bold">{weather.daily[0]?.windMax} km/h</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center shrink-0">
                        <Sun className="w-5 h-5 text-yellow-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">UV maximum</div>
                        <div className={`font-bold ${uvColor(weather.daily[0]?.uvMax ?? 0)}`}>{weather.daily[0]?.uvMax}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center shrink-0">
                        <Gauge className="w-5 h-5 text-purple-600" />
                      </div>
                      <div>
                        <div className="text-xs text-gray-500">Pression</div>
                        <div className="font-bold">{weather.current.pressure} hPa</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Footer info */}
            <p className="text-center text-xs text-gray-400 pb-2">
              Données météo fournies par <a href="https://open-meteo.com" target="_blank" rel="noreferrer" className="underline">Open-Meteo</a> •
              Géocodage par <a href="https://nominatim.openstreetmap.org" target="_blank" rel="noreferrer" className="underline">Nominatim / OpenStreetMap</a>
            </p>
          </div>
        )}

        {/* Initial state (no data, not loading) */}
        {!weather && !isLoading && !error && (
          <div className="text-center py-16 text-gray-500">
            <Navigation className="w-16 h-16 mx-auto mb-4 text-blue-400 animate-pulse" />
            <p className="text-lg font-medium">Détection de votre position…</p>
            <p className="text-sm mt-1">Ou entrez une ville dans la barre de recherche</p>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
