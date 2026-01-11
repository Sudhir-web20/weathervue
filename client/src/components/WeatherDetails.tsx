import { Card } from "@/components/ui/card";
import { Droplets, Wind, Thermometer, Eye } from "lucide-react";
import type { WeatherData } from "@shared/schema";

interface WeatherDetailsProps {
  weather: WeatherData;
}

interface DetailCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
  testId: string;
}

function DetailCard({ icon, label, value, testId }: DetailCardProps) {
  return (
    <Card className="backdrop-blur-2xl bg-white/10 dark:bg-white/5 border-white/15 dark:border-white/10 rounded-2xl shadow-xl p-5 flex items-center gap-4 hover:bg-white/15 dark:hover:bg-white/10 transition-all duration-300 group" data-testid={testId}>
      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center group-hover:bg-white/20 transition-all duration-300">
        <div className="text-white/80">{icon}</div>
      </div>
      <div className="flex-1">
        <div className="text-xs text-white/50 font-medium uppercase tracking-wider mb-0.5">
          {label}
        </div>
        <div className="text-xl font-semibold text-white" data-testid={`${testId}-value`}>{value}</div>
      </div>
    </Card>
  );
}

export function WeatherDetails({ weather }: WeatherDetailsProps) {
  return (
    <div className="grid grid-cols-2 gap-3 md:gap-4 animate-fade-in" style={{ animationDelay: "0.1s" }}>
      <DetailCard
        icon={<Droplets className="h-5 w-5" />}
        label="Humidity"
        value={`${weather.humidity}%`}
        testId="card-humidity"
      />
      <DetailCard
        icon={<Wind className="h-5 w-5" />}
        label="Wind"
        value={`${Math.round(weather.windSpeed)} km/h`}
        testId="card-wind"
      />
      <DetailCard
        icon={<Thermometer className="h-5 w-5" />}
        label="Feels Like"
        value={`${Math.round(weather.feelsLike)}°`}
        testId="card-feels-like"
      />
      <DetailCard
        icon={<Eye className="h-5 w-5" />}
        label="Visibility"
        value={`${weather.visibility ? Math.round(weather.visibility / 1000) : 'N/A'} km`}
        testId="card-visibility"
      />
    </div>
  );
}
