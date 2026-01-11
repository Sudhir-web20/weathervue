import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Shirt, Activity, Lightbulb, Loader2 } from "lucide-react";
import type { WeatherInsight } from "@shared/schema";

interface WeatherInsightsProps {
  temperature: number;
  condition: string;
  city: string;
}

export function WeatherInsights({ temperature, condition, city }: WeatherInsightsProps) {
  const { data: insights, isLoading, error } = useQuery<WeatherInsight>({
    queryKey: ["/api/weather/insights", temperature, condition, city],
    queryFn: async () => {
      const params = new URLSearchParams({
        temp: temperature.toString(),
        condition,
        city,
      });
      const response = await fetch(`/api/weather/insights?${params}`);
      if (!response.ok) {
        throw new Error("Failed to fetch weather insights");
      }
      return response.json();
    },
    retry: 1,
    staleTime: 300000, // 5 minutes
  });

  if (isLoading) {
    return (
      <Card className="backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-2xl shadow-lg p-6 animate-fade-in" style={{ animationDelay: "0.2s" }} data-testid="card-insights-loading">
        <div className="flex items-center justify-center gap-3 text-muted-foreground">
          <Loader2 className="h-5 w-5 animate-spin" />
          <span className="text-sm font-medium">Getting AI-powered insights...</span>
        </div>
      </Card>
    );
  }

  if (error || !insights) {
    return null;
  }

  return (
    <Card className="backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-2xl shadow-lg p-6 md:p-8 space-y-6 animate-fade-in" style={{ animationDelay: "0.2s" }} data-testid="card-insights">
      <div className="flex items-center gap-2 mb-4">
        <Lightbulb className="h-5 w-5 text-primary" />
        <h3 className="text-xl font-semibold text-foreground">AI Weather Insights</h3>
      </div>

      <div className="space-y-4">
        <div className="flex gap-3">
          <div className="flex-shrink-0">
            <Shirt className="h-5 w-5 text-primary mt-0.5" />
          </div>
          <div>
            <div className="text-sm uppercase tracking-wide text-muted-foreground font-medium mb-1">
              What to Wear
            </div>
            <p className="text-foreground" data-testid="text-outfit">{insights.outfit}</p>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex-shrink-0">
            <Activity className="h-5 w-5 text-primary mt-0.5" />
          </div>
          <div className="flex-1">
            <div className="text-sm uppercase tracking-wide text-muted-foreground font-medium mb-2">
              Suggested Activities
            </div>
            <ul className="space-y-1" data-testid="list-activities">
              {insights.activities.map((activity, index) => (
                <li key={index} className="text-foreground flex items-start gap-2">
                  <span className="text-primary mt-1">•</span>
                  <span>{activity}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="flex gap-3">
          <div className="flex-shrink-0">
            <Lightbulb className="h-5 w-5 text-primary mt-0.5" />
          </div>
          <div>
            <div className="text-sm uppercase tracking-wide text-muted-foreground font-medium mb-1">
              Weather Tip
            </div>
            <p className="text-foreground" data-testid="text-tips">{insights.tips}</p>
          </div>
        </div>
      </div>
    </Card>
  );
}
