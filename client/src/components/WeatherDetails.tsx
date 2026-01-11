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
    <Card className="backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-2xl shadow-lg p-6 flex flex-col items-center justify-center space-y-3 hover-elevate transition-all duration-300" data-testid={testId}>
      <div className="text-primary">{icon}</div>
      <div className="text-3xl font-bold text-foreground" data-testid={`${testId}-value`}>{value}</div>
      <div className="text-sm uppercase tracking-wide text-muted-foreground font-medium">
        {label}
      </div>
    </Card>
  );
}

export function WeatherDetails({ weather }: WeatherDetailsProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 animate-fade-in" style={{ animationDelay: "0.1s" }}>
      <DetailCard
        icon={<Droplets className="h-8 w-8" />}
        label="Humidity"
        value={`${weather.humidity}%`}
        testId="card-humidity"
      />
      <DetailCard
        icon={<Wind className="h-8 w-8" />}
        label="Wind Speed"
        value={`${Math.round(weather.windSpeed)} km/h`}
        testId="card-wind"
      />
      <DetailCard
        icon={<Thermometer className="h-8 w-8" />}
        label="Feels Like"
        value={`${Math.round(weather.feelsLike)}°`}
        testId="card-feels-like"
      />
      <DetailCard
        icon={<Eye className="h-8 w-8" />}
        label="Visibility"
        value={`${weather.visibility ? Math.round(weather.visibility / 1000) : 'N/A'} km`}
        testId="card-visibility"
      />
    </div>
  );
}
