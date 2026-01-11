import { useState, useEffect, useRef } from "react";
import { Search, MapPin, Loader2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import type { CitySearchResult } from "@shared/schema";

interface SearchBarProps {
  onCitySelect: (city: CitySearchResult) => void;
  onLocationDetect: () => void;
  isDetectingLocation: boolean;
}

export function SearchBar({ onCitySelect, onLocationDetect, isDetectingLocation }: SearchBarProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  const { data: cities = [], isLoading } = useQuery<CitySearchResult[]>({
    queryKey: ["/api/weather/search", searchTerm],
    queryFn: async () => {
      const response = await fetch(`/api/weather/search?q=${encodeURIComponent(searchTerm)}`);
      if (!response.ok) {
        throw new Error("Failed to search cities");
      }
      return response.json();
    },
    enabled: searchTerm.length >= 2,
  });

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowResults(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (searchTerm.length >= 2) {
      setShowResults(true);
    } else {
      setShowResults(false);
    }
  }, [searchTerm, cities]);

  const handleCityClick = (city: CitySearchResult) => {
    onCitySelect(city);
    setSearchTerm("");
    setShowResults(false);
  };

  return (
    <div ref={searchRef} className="relative w-full max-w-xl mx-auto">
      <div className="relative group">
        <div className="absolute inset-0 bg-white/10 rounded-2xl blur-xl group-focus-within:bg-white/20 transition-all duration-300" />
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-white/50 group-focus-within:text-white/70 transition-colors" />
          <Input
            type="search"
            placeholder="Search city..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-14 pl-14 pr-14 text-base text-white placeholder:text-white/40 backdrop-blur-2xl bg-white/10 hover:bg-white/15 focus:bg-white/20 border-white/10 focus:border-white/30 rounded-2xl shadow-xl focus-visible:ring-1 focus-visible:ring-white/30 transition-all duration-300"
            data-testid="input-city-search"
          />
          <button
            onClick={onLocationDetect}
            disabled={isDetectingLocation}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-xl bg-white/10 hover:bg-white/20 transition-all duration-300 group/btn"
            data-testid="button-detect-location"
            aria-label="Detect my location"
          >
            {isDetectingLocation ? (
              <Loader2 className="h-5 w-5 animate-spin text-white/70" />
            ) : (
              <MapPin className="h-5 w-5 text-white/70 group-hover/btn:text-white transition-colors" />
            )}
          </button>
        </div>
      </div>

      {showResults && searchTerm.length >= 2 && (
        <Card className="absolute top-full mt-3 w-full backdrop-blur-2xl bg-white/95 dark:bg-slate-900/95 border-white/20 dark:border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in">
          {isLoading ? (
            <div className="p-6 flex items-center justify-center gap-3">
              <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
              <span className="text-sm text-muted-foreground">Searching...</span>
            </div>
          ) : cities.length > 0 ? (
            <div className="max-h-72 overflow-y-auto py-2" data-testid="list-search-results">
              {cities.map((city, index) => (
                <button
                  key={`${city.name}-${city.country}-${index}`}
                  onClick={() => handleCityClick(city)}
                  className="w-full px-5 py-3 flex items-center gap-4 hover:bg-muted/50 active:bg-muted transition-colors text-left"
                  data-testid={`button-city-${index}`}
                >
                  <img
                    src={`https://flagcdn.com/24x18/${city.countryCode.toLowerCase()}.png`}
                    alt={`${city.country} flag`}
                    className="w-6 h-4 object-cover rounded shadow"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="font-medium text-foreground truncate">{city.name}</div>
                    <div className="text-sm text-muted-foreground truncate">
                      {city.state ? `${city.state}, ` : ""}{city.country}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No cities found
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
