import { Card } from "@/components/ui/card";
import type { WeatherData } from "@shared/schema";
import { Cloud, CloudRain, Sun, CloudSnow, Wind } from "lucide-react";

interface WeatherCardProps {
  weather: WeatherData;
}

function getWeatherIcon(condition: string, iconCode: string) {
  const code = iconCode.toLowerCase();
  
  if (code.includes("01")) return <Sun className="h-12 w-12" />;
  if (code.includes("02") || code.includes("03") || code.includes("04")) return <Cloud className="h-12 w-12" />;
  if (code.includes("09") || code.includes("10")) return <CloudRain className="h-12 w-12" />;
  if (code.includes("13")) return <CloudSnow className="h-12 w-12" />;
  if (code.includes("50")) return <Wind className="h-12 w-12" />;
  
  return <Sun className="h-12 w-12" />;
}

export function WeatherCard({ weather }: WeatherCardProps) {
  const flagUrl = `https://flagcdn.com/32x24/${weather.countryCode.toLowerCase()}.png`;

  return (
    <Card className="backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-3xl shadow-2xl p-8 md:p-12 animate-fade-in overflow-visible" data-testid="card-weather">
      <div className="flex flex-col items-center text-center space-y-6">
        <div className="flex items-center gap-3">
          <h2 className="text-3xl md:text-4xl font-semibold text-foreground" data-testid="text-city-name">
            {weather.city}
          </h2>
          <div className="relative">
            <img
              src={flagUrl}
              alt={`${weather.country} flag`}
              className="w-8 h-6 object-cover rounded shadow-md animate-wave origin-bottom-left"
              style={{ transformOrigin: "0% 100%" }}
              data-testid="img-country-flag"
            />
          </div>
        </div>
        
        <div className="text-sm uppercase tracking-wide text-muted-foreground font-medium" data-testid="text-country">
          {weather.country}
        </div>

        <div className="flex items-center justify-center gap-6 my-6">
          <div className="text-primary" data-testid="icon-weather-condition">
            {getWeatherIcon(weather.condition, weather.icon)}
          </div>
        </div>

        <div>
          <div className="text-7xl md:text-8xl font-bold text-foreground mb-2" data-testid="text-temperature">
            {Math.round(weather.temperature)}°
          </div>
          <div className="text-2xl md:text-3xl font-medium text-foreground capitalize" data-testid="text-condition">
            {weather.description}
          </div>
        </div>

        <div className="text-lg text-muted-foreground" data-testid="text-feels-like">
          Feels like {Math.round(weather.feelsLike)}°
        </div>
      </div>
    </Card>
  );
}
