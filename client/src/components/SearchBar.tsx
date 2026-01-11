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
    <div ref={searchRef} className="relative w-full max-w-2xl mx-auto">
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search for a city..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="h-14 pl-12 pr-12 text-base backdrop-blur-lg bg-white/20 dark:bg-slate-900/30 border-white/30 dark:border-slate-700/30 rounded-2xl shadow-lg focus-visible:ring-2 focus-visible:ring-primary"
          data-testid="input-city-search"
        />
        <button
          onClick={onLocationDetect}
          disabled={isDetectingLocation}
          className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full hover-elevate active-elevate-2 transition-all duration-300"
          data-testid="button-detect-location"
          aria-label="Detect my location"
        >
          {isDetectingLocation ? (
            <Loader2 className="h-5 w-5 animate-spin text-primary" />
          ) : (
            <MapPin className="h-5 w-5 text-primary" />
          )}
        </button>
      </div>

      {showResults && searchTerm.length >= 2 && (
        <Card className="absolute top-full mt-2 w-full backdrop-blur-lg bg-white/90 dark:bg-slate-900/90 border-white/30 dark:border-slate-700/30 rounded-2xl shadow-2xl overflow-hidden z-50 animate-fade-in">
          {isLoading ? (
            <div className="p-6 flex items-center justify-center gap-3 text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span className="text-sm">Searching cities...</span>
            </div>
          ) : cities.length > 0 ? (
            <div className="max-h-64 overflow-y-auto" data-testid="list-search-results">
              {cities.map((city, index) => (
                <button
                  key={`${city.name}-${city.country}-${index}`}
                  onClick={() => handleCityClick(city)}
                  className="w-full px-6 py-3 flex items-center gap-3 hover-elevate active-elevate-2 transition-all duration-200 text-left"
                  data-testid={`button-city-${index}`}
                >
                  <img
                    src={`https://flagcdn.com/24x18/${city.countryCode.toLowerCase()}.png`}
                    alt={`${city.country} flag`}
                    className="w-6 h-4 object-cover rounded-sm shadow-sm"
                  />
                  <div className="flex-1">
                    <div className="font-medium text-foreground">{city.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {city.state ? `${city.state}, ` : ""}{city.country}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="p-6 text-center text-sm text-muted-foreground">
              No cities found. Try a different search term.
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
