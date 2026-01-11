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
import { CloudOff } from "lucide-react";
import { Card } from "@/components/ui/card";

function getWeatherGradient(condition: string, icon: string, isDark: boolean): string {
  const code = icon.toLowerCase();
  const isNight = code.includes("n");

  if (isNight) {
    return isDark
      ? "from-indigo-950 via-slate-900 to-slate-950"
      : "from-indigo-900 via-purple-900 to-slate-900";
  }

  if (code.includes("01")) {
    return isDark
      ? "from-orange-900 via-amber-900 to-yellow-900"
      : "from-orange-400 via-amber-400 to-yellow-300";
  }

  if (code.includes("02") || code.includes("03")) {
    return isDark
      ? "from-slate-800 via-slate-700 to-slate-600"
      : "from-sky-400 via-blue-300 to-cyan-300";
  }

  if (code.includes("04")) {
    return isDark
      ? "from-slate-900 via-slate-800 to-slate-700"
      : "from-slate-400 via-gray-400 to-slate-500";
  }

  if (code.includes("09") || code.includes("10")) {
    return isDark
      ? "from-blue-950 via-slate-900 to-slate-800"
      : "from-blue-600 via-slate-500 to-gray-600";
  }

  if (code.includes("13")) {
    return isDark
      ? "from-slate-700 via-slate-600 to-blue-900"
      : "from-slate-300 via-blue-200 to-cyan-200";
  }

  return isDark
    ? "from-sky-900 via-blue-900 to-indigo-950"
    : "from-sky-400 via-blue-400 to-cyan-400";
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
    <div className={`min-h-screen bg-gradient-to-br ${gradientClass} transition-all duration-1000`}>
      <div className="min-h-screen backdrop-blur-sm">
        <div className="container mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12 max-w-6xl">
          <div className="flex items-center justify-between mb-8">
            <h1 className="text-3xl md:text-4xl font-bold text-white drop-shadow-lg">
              Weather App
            </h1>
            <ThemeToggle />
          </div>

          <div className="space-y-8">
            <SearchBar
              onCitySelect={handleCitySelect}
              onLocationDetect={() => detectLocationMutation.mutate()}
              isDetectingLocation={detectLocationMutation.isPending}
            />

            {isLoading ? (
              <LoadingSkeleton />
            ) : weather ? (
              <div className="space-y-6 md:space-y-8">
                <WeatherCard weather={weather} />
                <WeatherDetails weather={weather} />
                <WeatherInsights 
                  temperature={weather.temperature}
                  condition={weather.condition}
                  city={weather.city}
                />
              </div>
            ) : (
              <Card className="backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-3xl shadow-2xl p-12 md:p-16 text-center animate-fade-in">
                <CloudOff className="h-16 w-16 mx-auto mb-6 text-white/70" />
                <h2 className="text-2xl md:text-3xl font-semibold text-white mb-3">
                  Welcome to Weather App
                </h2>
                <p className="text-lg text-white/80 mb-6">
                  Search for a city or use your current location to get started
                </p>
                <button
                  onClick={() => detectLocationMutation.mutate()}
                  disabled={detectLocationMutation.isPending}
                  className="px-8 py-3 bg-white/30 hover:bg-white/40 backdrop-blur-md text-white font-medium rounded-full transition-all duration-300 hover-elevate active-elevate-2"
                  data-testid="button-get-started"
                >
                  {detectLocationMutation.isPending ? "Detecting..." : "Use My Location"}
                </button>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
