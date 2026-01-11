import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Shirt, Sparkles, Lightbulb, Loader2 } from "lucide-react";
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
    staleTime: 300000,
  });

  if (isLoading) {
    return (
      <Card className="backdrop-blur-2xl bg-white/10 dark:bg-white/5 border-white/15 dark:border-white/10 rounded-2xl shadow-xl p-5 animate-fade-in" style={{ animationDelay: "0.2s" }} data-testid="card-insights-loading">
        <div className="flex items-center justify-center gap-3">
          <Loader2 className="h-4 w-4 animate-spin text-white/60" />
          <span className="text-sm text-white/60 font-medium">Getting AI insights...</span>
        </div>
      </Card>
    );
  }

  if (error || !insights) {
    return null;
  }

  return (
    <Card className="backdrop-blur-2xl bg-white/10 dark:bg-white/5 border-white/15 dark:border-white/10 rounded-2xl shadow-xl overflow-hidden animate-fade-in" style={{ animationDelay: "0.2s" }} data-testid="card-insights">
      <div className="p-5 md:p-6">
        <div className="flex items-center gap-2 mb-5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-500/30 to-pink-500/30 flex items-center justify-center">
            <Sparkles className="h-4 w-4 text-white/90" />
          </div>
          <h3 className="text-lg font-semibold text-white">AI Insights</h3>
        </div>

        <div className="space-y-4">
          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
              <Shirt className="h-4 w-4 text-white/70" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-white/50 font-medium uppercase tracking-wider mb-1">Outfit</div>
              <p className="text-sm text-white/90 leading-relaxed" data-testid="text-outfit">{insights.outfit}</p>
            </div>
          </div>

          <div className="flex gap-3">
            <div className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
              <Lightbulb className="h-4 w-4 text-white/70" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-xs text-white/50 font-medium uppercase tracking-wider mb-1">Tip</div>
              <p className="text-sm text-white/90 leading-relaxed" data-testid="text-tips">{insights.tips}</p>
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
