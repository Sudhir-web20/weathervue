import type { Express } from "express";
import { createServer, type Server } from "http";
import { getWeatherInsights } from "./openai";
import { weatherDataSchema, citySearchResultSchema, weatherInsightSchema } from "@shared/schema";
import { weatherFetchLimiter, searchLimiter, locationLimiter, insightsLimiter, weatherCache } from "./rateLimit";

const OPENWEATHER_API_KEY = process.env.OPENWEATHER_API_KEY;
const OPENWEATHER_BASE_URL = "https://api.openweathermap.org/data/2.5";
const OPENWEATHER_GEO_URL = "https://api.openweathermap.org/geo/1.0";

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

      // Try IP-based geolocation using HTTPS ip-api.com (free, no key required)
      const geoResponse = await fetch(`https://ipapi.co/${clientIp}/json/`);
      
      if (!geoResponse.ok) {
        return res.status(500).json({ error: "Failed to detect location" });
      }

      const geoData = await geoResponse.json();

      if (geoData.error) {
        // Fallback to default location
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
      // Return default location on error
      res.json({
        lat: 40.7128,
        lon: -74.0060,
        city: 'New York',
        country: 'United States',
      });
    }
  });

  // Get current weather by coordinates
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

      const apiUrl = `${OPENWEATHER_BASE_URL}/weather?lat=${lat}&lon=${lon}&units=metric&appid=${OPENWEATHER_API_KEY}`;
      console.log("Fetching weather with URL:", apiUrl.replace(OPENWEATHER_API_KEY || '', '***'));
      
      const weatherResponse = await fetch(apiUrl);

      if (!weatherResponse.ok) {
        const errorText = await weatherResponse.text();
        console.error("OpenWeather API error:", weatherResponse.status, errorText);
        throw new Error("Failed to fetch weather data");
      }

      const data = await weatherResponse.json();

      const weatherData = {
        city: data.name,
        country: data.sys.country,
        countryCode: data.sys.country,
        temperature: data.main.temp,
        feelsLike: data.main.feels_like,
        condition: data.weather[0].main,
        description: data.weather[0].description,
        humidity: data.main.humidity,
        windSpeed: data.wind.speed * 3.6, // Convert m/s to km/h
        visibility: data.visibility,
        pressure: data.main.pressure,
        icon: data.weather[0].icon,
        lat: data.coord.lat,
        lon: data.coord.lon,
      };

      const validated = weatherDataSchema.parse(weatherData);
      
      // Cache the result
      weatherCache.set(cacheKey, validated);
      
      res.json(validated);
    } catch (error) {
      console.error("Weather API error:", error);
      res.status(500).json({ error: "Failed to fetch weather data" });
    }
  });

  // Search cities for autocomplete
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

      const apiUrl = `${OPENWEATHER_GEO_URL}/direct?q=${encodeURIComponent(q)}&limit=5&appid=${OPENWEATHER_API_KEY}`;
      console.log("Searching cities with URL:", apiUrl.replace(OPENWEATHER_API_KEY || '', '***'));
      
      const geoResponse = await fetch(apiUrl);

      if (!geoResponse.ok) {
        const errorText = await geoResponse.text();
        console.error("OpenWeather API error:", geoResponse.status, errorText);
        throw new Error("Failed to search cities");
      }

      const data = await geoResponse.json();

      const cities = data.map((city: any) => ({
        name: city.name,
        country: city.country,
        countryCode: city.country,
        state: city.state,
        lat: city.lat,
        lon: city.lon,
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
