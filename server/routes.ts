import type { Express } from "express";
import { createServer, type Server } from "http";
import { getWeatherInsights } from "./openai";
import { weatherDataSchema, citySearchResultSchema, weatherInsightSchema } from "@shared/schema";
import { weatherFetchLimiter, searchLimiter, locationLimiter, insightsLimiter, weatherCache } from "./rateLimit";

// Using Open-Meteo API (free, no API key required)
const OPEN_METEO_BASE_URL = "https://api.open-meteo.com/v1";
const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1";

// Map WMO weather codes to conditions
function getWeatherCondition(code: number): { condition: string; description: string; icon: string } {
  if (code === 0) return { condition: "Clear", description: "clear sky", icon: "01d" };
  if (code === 1) return { condition: "Clear", description: "mainly clear", icon: "01d" };
  if (code === 2) return { condition: "Clouds", description: "partly cloudy", icon: "02d" };
  if (code === 3) return { condition: "Clouds", description: "overcast", icon: "04d" };
  if (code >= 45 && code <= 48) return { condition: "Fog", description: "foggy", icon: "50d" };
  if (code >= 51 && code <= 55) return { condition: "Drizzle", description: "light drizzle", icon: "09d" };
  if (code >= 56 && code <= 57) return { condition: "Drizzle", description: "freezing drizzle", icon: "09d" };
  if (code >= 61 && code <= 65) return { condition: "Rain", description: "rain", icon: "10d" };
  if (code >= 66 && code <= 67) return { condition: "Rain", description: "freezing rain", icon: "10d" };
  if (code >= 71 && code <= 77) return { condition: "Snow", description: "snow", icon: "13d" };
  if (code >= 80 && code <= 82) return { condition: "Rain", description: "rain showers", icon: "09d" };
  if (code >= 85 && code <= 86) return { condition: "Snow", description: "snow showers", icon: "13d" };
  if (code >= 95 && code <= 99) return { condition: "Thunderstorm", description: "thunderstorm", icon: "11d" };
  return { condition: "Clear", description: "clear", icon: "01d" };
}

// Country code to name mapping (common ones)
const countryNames: Record<string, string> = {
  "US": "United States", "GB": "United Kingdom", "IN": "India", "CA": "Canada",
  "AU": "Australia", "DE": "Germany", "FR": "France", "IT": "Italy", "ES": "Spain",
  "JP": "Japan", "CN": "China", "BR": "Brazil", "MX": "Mexico", "RU": "Russia",
  "ZA": "South Africa", "KR": "South Korea", "NL": "Netherlands", "BE": "Belgium",
  "SE": "Sweden", "NO": "Norway", "DK": "Denmark", "FI": "Finland", "PL": "Poland",
  "AT": "Austria", "CH": "Switzerland", "PT": "Portugal", "GR": "Greece", "IE": "Ireland",
  "NZ": "New Zealand", "SG": "Singapore", "AE": "UAE", "SA": "Saudi Arabia",
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Detect location using IP geolocation (fallback)
  app.get("/api/location/detect", async (req, res) => {
    try {
      const ip = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || '';
      const clientIp = ip.split(',')[0].trim();

      // Check rate limit
      if (!locationLimiter.check(clientIp)) {
        return res.status(429).json({ error: "Too many requests. Please try again later." });
      }

      // Handle localhost/IPv6 gracefully - use default location (New York)
      if (!clientIp || clientIp === '::1' || clientIp === '127.0.0.1' || clientIp.startsWith('::ffff:127')) {
        return res.json({
          lat: 40.7128,
          lon: -74.0060,
          city: 'New York',
          country: 'United States',
        });
      }

      // Try IP-based geolocation using HTTPS ipapi.co (free, no key required)
      const geoResponse = await fetch(`https://ipapi.co/${clientIp}/json/`);
      
      if (!geoResponse.ok) {
        return res.json({
          lat: 40.7128,
          lon: -74.0060,
          city: 'New York',
          country: 'United States',
        });
      }

      const geoData = await geoResponse.json();

      if (geoData.error) {
        return res.json({
          lat: 40.7128,
          lon: -74.0060,
          city: 'New York',
          country: 'United States',
        });
      }

      res.json({
        lat: geoData.latitude,
        lon: geoData.longitude,
        city: geoData.city,
        country: geoData.country_name,
      });
    } catch (error) {
      console.error("Location detection error:", error);
      res.json({
        lat: 40.7128,
        lon: -74.0060,
        city: 'New York',
        country: 'United States',
      });
    }
  });

  // Get current weather by coordinates using Open-Meteo
  app.get("/api/weather/current", async (req, res) => {
    try {
      const { lat, lon } = req.query;

      if (!lat || !lon) {
        return res.status(400).json({ error: "Latitude and longitude are required" });
      }

      // Check rate limit
      const ip = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || 'unknown';
      const clientIp = ip.split(',')[0].trim();
      
      if (!weatherFetchLimiter.check(clientIp)) {
        return res.status(429).json({ error: "Too many requests. Please try again later." });
      }

      // Check cache (scoped to IP for isolation)
      const cacheKey = `weather:${clientIp}:${lat}:${lon}`;
      const cached = weatherCache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      // Get weather data from Open-Meteo
      const weatherUrl = `${OPEN_METEO_BASE_URL}/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m,visibility&timezone=auto`;
      const weatherResponse = await fetch(weatherUrl);

      if (!weatherResponse.ok) {
        throw new Error("Failed to fetch weather data");
      }

      const weatherData = await weatherResponse.json();

      // Get location name using reverse geocoding
      const geoUrl = `${GEOCODING_URL}/search?latitude=${lat}&longitude=${lon}&count=1`;
      let cityName = "Unknown";
      let countryCode = "US";
      let countryName = "United States";

      try {
        // Use Open-Meteo's geocoding to get city name by searching nearby
        const reverseUrl = `${GEOCODING_URL}/search?name=city&latitude=${lat}&longitude=${lon}&count=1`;
        // Since Open-Meteo doesn't have reverse geocoding, we'll try BigDataCloud free API
        const reverseResponse = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`);
        if (reverseResponse.ok) {
          const reverseData = await reverseResponse.json();
          cityName = reverseData.city || reverseData.locality || reverseData.principalSubdivision || "Unknown";
          countryCode = reverseData.countryCode || "US";
          countryName = reverseData.countryName || countryNames[countryCode] || countryCode;
        }
      } catch (e) {
        console.log("Reverse geocoding failed, using defaults");
      }

      const current = weatherData.current;
      const weatherCondition = getWeatherCondition(current.weather_code);

      const result = {
        city: cityName,
        country: countryName,
        countryCode: countryCode,
        temperature: current.temperature_2m,
        feelsLike: current.apparent_temperature,
        condition: weatherCondition.condition,
        description: weatherCondition.description,
        humidity: current.relative_humidity_2m,
        windSpeed: current.wind_speed_10m,
        visibility: current.visibility,
        pressure: 1013, // Open-Meteo doesn't provide pressure in free tier
        icon: weatherCondition.icon,
        lat: parseFloat(lat as string),
        lon: parseFloat(lon as string),
      };

      const validated = weatherDataSchema.parse(result);
      
      // Cache the result
      weatherCache.set(cacheKey, validated);
      
      res.json(validated);
    } catch (error) {
      console.error("Weather API error:", error);
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  // Search cities for autocomplete using Open-Meteo Geocoding
  app.get("/api/weather/search", async (req, res) => {
    try {
      const { q } = req.query;

      if (!q || typeof q !== "string" || q.length < 2) {
        return res.json([]);
      }

      // Check rate limit
      const ip = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || 'unknown';
      const clientIp = ip.split(',')[0].trim();
      
      if (!searchLimiter.check(clientIp)) {
        return res.status(429).json({ error: "Too many requests. Please try again later." });
      }

      // Check cache (scoped to IP for isolation)
      const cacheKey = `search:${clientIp}:${q.toLowerCase()}`;
      const cached = weatherCache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      const geoUrl = `${GEOCODING_URL}/search?name=${encodeURIComponent(q)}&count=5&language=en`;
      const geoResponse = await fetch(geoUrl);

      if (!geoResponse.ok) {
        throw new Error("Failed to search cities");
      }

      const data = await geoResponse.json();
      
      if (!data.results || data.results.length === 0) {
        return res.json([]);
      }

      const cities = data.results.map((city: any) => ({
        name: city.name,
        country: countryNames[city.country_code] || city.country || city.country_code,
        countryCode: city.country_code || "US",
        state: city.admin1,
        lat: city.latitude,
        lon: city.longitude,
      }));

      const validated = cities.map((city: any) => citySearchResultSchema.parse(city));
      
      // Cache the result
      weatherCache.set(cacheKey, validated);
      
      res.json(validated);
    } catch (error) {
      console.error("City search error:", error);
      res.status(500).json({ error: "Failed to search cities" });
    }
  });

  // Get AI-powered weather insights
  app.get("/api/weather/insights", async (req, res) => {
    try {
      const { temp, condition, city } = req.query;

      if (!temp || !condition || !city) {
        return res.status(400).json({ error: "Temperature, condition, and city are required" });
      }

      // Check rate limit
      const ip = req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || 'unknown';
      const clientIp = ip.split(',')[0].trim();
      
      if (!insightsLimiter.check(clientIp)) {
        return res.status(429).json({ error: "Too many requests. Please try again later." });
      }

      // Check cache (scoped to IP for isolation)
      const cacheKey = `insights:${clientIp}:${city}:${temp}:${condition}`;
      const cached = weatherCache.get(cacheKey);
      if (cached) {
        return res.json(cached);
      }

      const insights = await getWeatherInsights(
        parseFloat(temp as string),
        condition as string,
        city as string
      );

      // Validate OpenAI response before caching
      try {
        const validated = weatherInsightSchema.parse(insights);
        // Cache the validated result
        weatherCache.set(cacheKey, validated);
        res.json(validated);
      } catch (validationError) {
        console.error("Invalid AI response:", validationError);
        // Return fallback without caching
        const fallback = {
          outfit: "Dress comfortably for the weather conditions.",
          activities: ["Take a walk", "Enjoy the outdoors"],
          tips: "Stay hydrated and check the forecast regularly.",
        };
        res.json(fallback);
      }
    } catch (error) {
      console.error("Weather insights error:", error);
      res.status(500).json({ error: "Failed to generate weather insights" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
