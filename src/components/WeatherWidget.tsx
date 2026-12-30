import { useState, useEffect } from 'react';

interface Forecast {
  date: string;
  summary_forecast: string;
  min_temp: number;
  max_temp: number;
}

interface CachedData {
  timestamp: number;
  data: Forecast[];
}

const translations: Record<string, string> = {
  "Tiada hujan": "No rain",
  "Ribut petir": "Thunderstorm",
  "Hujan": "Rain",
  "Hujan lebat": "Heavy rain",
  "Ribut petir di beberapa tempat": "Thunderstorms",
};

const forecastIcons: Record<string, string> = {
  "Tiada hujan": "☀️",
  "Ribut petir": "⛈️",
  "Hujan": "🌧️",
  "Hujan lebat": "🌧️",
  "Ribut petir di beberapa tempat": "⛈️",
};

function getMalaysiaDateISO(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kuala_Lumpur',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

function getMalaysiaDateDisplay(): string {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Kuala_Lumpur',
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date());
}

const WeatherWidget = () => {
  const [forecast, setForecast] = useState<Forecast | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchWeather = async () => {
      const cacheKey = 'weatherCache';
      const cacheDuration = 10 * 60 * 1000;
      const todayISO = getMalaysiaDateISO();

      try {
        const cachedItem = localStorage.getItem(cacheKey);
        if (cachedItem) {
          const { timestamp, data }: CachedData = JSON.parse(cachedItem);
          if (Date.now() - timestamp < cacheDuration) {
            const todayForecast = data.find((f) => f.date === todayISO) ?? data[0] ?? null;
            setForecast(todayForecast);
            setLoading(false);
            return;
          }
        }

        const response = await fetch('https://api.data.gov.my/weather/forecast?contains=St009@location__location_id');
        if (!response.ok) {
          throw new Error('Failed to fetch weather data');
        }
        const data: Forecast[] = await response.json();

        localStorage.setItem(cacheKey, JSON.stringify({ timestamp: Date.now(), data }));
        const todayForecast = data.find((f) => f.date === todayISO) ?? data[0] ?? null;
        setForecast(todayForecast);
      } catch {
        setForecast(null);
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, []);

  const icon = forecast ? forecastIcons[forecast.summary_forecast] || "🌤️" : null;
  const summary = forecast ? translations[forecast.summary_forecast] || forecast.summary_forecast : null;

  return (
    <div className="flex flex-wrap justify-between items-center gap-2 pt-5 text-xs sm:text-base">
      <span>{getMalaysiaDateDisplay()}</span>
      {loading ? (
        <span
          className="inline-block h-4 w-36 rounded bg-base-200 animate-pulse"
          aria-label="Loading Kuala Lumpur weather"
        />
      ) : forecast ? (
        <div className="flex items-center gap-2">
          <span>{icon}</span>
          <span>{summary}</span>
          <span className="tabular-nums">{forecast.min_temp}°C / {forecast.max_temp}°C</span>
        </div>
      ) : (
        <span className="opacity-70 text-xs sm:text-sm">Kuala Lumpur · MYT</span>
      )}
    </div>
  );
};

export default WeatherWidget;
