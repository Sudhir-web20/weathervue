import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SearchBar } from "@/components/SearchBar";
import { WeatherCard } from "@/components/WeatherCard";
import { WeatherDetails } from "@/components/WeatherDetails";
import { WeatherInsights } from "@/components/WeatherInsights";
import { LoadingSkeleton } from "@/components/LoadingSkeleton";
import { ThemeToggle } from "@/components/ThemeToggle";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { WeatherData, CitySearchResult, Coordinates } from "@shared/schema";
import { CloudOff, Cloud } from "lucide-react";
import { Card } from "@/components/ui/card";

function getWeatherGradient(condition: string, icon: string, isDark: boolean): string {
  const code = icon.toLowerCase();
  const isNight = code.includes("n");

  if (isNight) {
    return isDark
      ? "from-slate-950 via-indigo-950 to-purple-950"
      : "from-indigo-900 via-purple-800 to-slate-900";
  }

  if (code.includes("01")) {
    return isDark
      ? "from-orange-950 via-amber-900 to-yellow-950"
      : "from-sky-400 via-orange-300 to-amber-400";
  }

  if (code.includes("02") || code.includes("03")) {
    return isDark
      ? "from-slate-900 via-blue-950 to-slate-800"
      : "from-sky-400 via-cyan-400 to-blue-400";
  }

  if (code.includes("04")) {
    return isDark
      ? "from-slate-900 via-slate-800 to-gray-900"
      : "from-slate-500 via-gray-400 to-slate-400";
  }

  if (code.includes("09") || code.includes("10")) {
    return isDark
      ? "from-slate-950 via-blue-950 to-slate-900"
      : "from-blue-500 via-slate-400 to-gray-500";
  }

  if (code.includes("13")) {
    return isDark
      ? "from-slate-800 via-blue-900 to-slate-900"
      : "from-slate-200 via-blue-200 to-cyan-100";
  }

  return isDark
    ? "from-slate-950 via-sky-950 to-indigo-950"
    : "from-sky-400 via-cyan-400 to-blue-500";
}

export default function Home() {
  const { toast } = useToast();
  const [coordinates, setCoordinates] = useState<Coordinates | null>(null);
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains("dark"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    setIsDark(document.documentElement.classList.contains("dark"));
    return () => observer.disconnect();
  }, []);

  const { data: weather, isLoading, error } = useQuery<WeatherData>({
    queryKey: ["/api/weather/current", coordinates?.lat, coordinates?.lon],
    queryFn: async () => {
      if (!coordinates) throw new Error("No coordinates");
      const response = await fetch(`/api/weather/current?lat=${coordinates.lat}&lon=${coordinates.lon}`);
      if (!response.ok) {
        throw new Error("Failed to fetch weather");
      }
      return response.json();
    },
    enabled: !!coordinates,
  });

  const detectLocationMutation = useMutation({
    mutationFn: async () => {
      return new Promise<GeolocationPosition>((resolve, reject) => {
        if (!navigator.geolocation) {
          reject(new Error("Geolocation is not supported by your browser"));
          return;
        }
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          timeout: 5000,
          maximumAge: 60000,
        });
      });
    },
    onSuccess: (position) => {
      setCoordinates({
        lat: position.coords.latitude,
        lon: position.coords.longitude,
      });
    },
    onError: async (error: Error) => {
      // Fallback to IP-based location detection
      try {
        const response = await fetch("/api/location/detect");
        if (response.ok) {
          const data = await response.json();
          setCoordinates({ lat: data.lat, lon: data.lon });
          toast({
            title: "Location Detected",
            description: `Using approximate location: ${data.city}, ${data.country}`,
          });
        } else {
          throw new Error("IP-based location detection failed");
        }
      } catch (fallbackError) {
        toast({
          title: "Location Error",
          description: "Could not detect your location. Please search for a city instead.",
          variant: "destructive",
        });
      }
    },
  });

  const handleCitySelect = (city: CitySearchResult) => {
    setCoordinates({ lat: city.lat, lon: city.lon });
  };

  useEffect(() => {
    if (error) {
      toast({
        title: "Weather Error",
        description: "Could not fetch weather data. Please try again.",
        variant: "destructive",
      });
    }
  }, [error, toast]);

  const gradientClass = weather
    ? getWeatherGradient(weather.condition, weather.icon, isDark)
    : isDark
    ? "from-slate-900 via-slate-800 to-slate-900"
    : "from-sky-400 via-blue-400 to-cyan-400";

  return (
    <div className={`min-h-screen bg-gradient-to-br ${gradientClass} transition-all duration-700 ease-out`}>
      <div className="min-h-screen">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-10 max-w-5xl">
          <header className="flex items-center justify-between mb-10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center shadow-lg">
                <Cloud className="h-5 w-5 text-white" />
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
                Weather
              </h1>
            </div>
            <ThemeToggle />
          </header>

          <div className="space-y-8">
            <SearchBar
              onCitySelect={handleCitySelect}
              onLocationDetect={() => detectLocationMutation.mutate()}
              isDetectingLocation={detectLocationMutation.isPending}
            />

            {isLoading ? (
              <LoadingSkeleton />
            ) : weather ? (
              <div className="space-y-5">
                <WeatherCard weather={weather} />
                <WeatherDetails weather={weather} />
                <WeatherInsights 
                  temperature={weather.temperature}
                  condition={weather.condition}
                  city={weather.city}
                />
              </div>
            ) : (
              <div className="mt-16 text-center animate-fade-in">
                <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-white/10 backdrop-blur-xl mb-8 shadow-2xl">
                  <CloudOff className="h-12 w-12 text-white/80" />
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white mb-4 tracking-tight">
                  Discover Your Weather
                </h2>
                <p className="text-lg text-white/70 mb-10 max-w-md mx-auto leading-relaxed">
                  Get real-time weather updates with beautiful visuals and AI-powered insights
                </p>
                <button
                  onClick={() => detectLocationMutation.mutate()}
                  disabled={detectLocationMutation.isPending}
                  className="px-10 py-4 bg-white/20 hover:bg-white/30 backdrop-blur-xl text-white font-semibold rounded-2xl transition-all duration-300 shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98] border border-white/20"
                  data-testid="button-get-started"
                >
                  {detectLocationMutation.isPending ? "Detecting..." : "Use My Location"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
