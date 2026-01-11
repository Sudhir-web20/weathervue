import { Card } from "@/components/ui/card";
import type { WeatherData } from "@shared/schema";
import { Cloud, CloudRain, Sun, CloudSnow, Wind, CloudLightning, CloudFog } from "lucide-react";

interface WeatherCardProps {
  weather: WeatherData;
}

function getWeatherIcon(condition: string, iconCode: string) {
  const code = iconCode.toLowerCase();
  const size = "h-16 w-16";
  
  if (code.includes("01")) return <Sun className={size} />;
  if (code.includes("02") || code.includes("03")) return <Cloud className={size} />;
  if (code.includes("04")) return <Cloud className={size} />;
  if (code.includes("09") || code.includes("10")) return <CloudRain className={size} />;
  if (code.includes("11")) return <CloudLightning className={size} />;
  if (code.includes("13")) return <CloudSnow className={size} />;
  if (code.includes("50")) return <CloudFog className={size} />;
  
  return <Sun className={size} />;
}

export function WeatherCard({ weather }: WeatherCardProps) {
  const flagUrl = `https://flagcdn.com/48x36/${weather.countryCode.toLowerCase()}.png`;

  return (
    <Card className="backdrop-blur-2xl bg-white/15 dark:bg-white/5 border-white/20 dark:border-white/10 rounded-3xl shadow-2xl overflow-hidden animate-fade-in" data-testid="card-weather">
      <div className="p-8 md:p-10">
        <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-1">
              <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight" data-testid="text-city-name">
                {weather.city}
              </h2>
              <div className="relative">
                <img
                  src={flagUrl}
                  alt={`${weather.country} flag`}
                  className="w-8 h-6 object-cover rounded shadow-lg animate-wave origin-bottom-left"
                  style={{ transformOrigin: "0% 100%" }}
                  data-testid="img-country-flag"
                />
              </div>
            </div>
            
            <div className="text-sm text-white/60 font-medium uppercase tracking-wider mb-6" data-testid="text-country">
              {weather.country}
            </div>

            <div className="flex items-baseline gap-2 mb-2">
              <span className="text-8xl md:text-9xl font-extralight text-white tracking-tighter" data-testid="text-temperature">
                {Math.round(weather.temperature)}
              </span>
              <span className="text-4xl md:text-5xl font-light text-white/70">°C</span>
            </div>

            <div className="text-xl md:text-2xl font-medium text-white/90 capitalize" data-testid="text-condition">
              {weather.description}
            </div>
          </div>

          <div className="flex flex-col items-center md:items-end gap-4">
            <div className="w-24 h-24 md:w-28 md:h-28 rounded-2xl bg-white/10 backdrop-blur-xl flex items-center justify-center shadow-xl" data-testid="icon-weather-condition">
              <div className="text-white/90">
                {getWeatherIcon(weather.condition, weather.icon)}
              </div>
            </div>
            
            <div className="text-center md:text-right">
              <div className="text-sm text-white/50 font-medium uppercase tracking-wider">Feels like</div>
              <div className="text-2xl font-semibold text-white/80" data-testid="text-feels-like">
                {Math.round(weather.feelsLike)}°
              </div>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
