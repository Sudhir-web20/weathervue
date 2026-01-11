import { z } from "zod";

// Weather data schemas
export const weatherDataSchema = z.object({
  city: z.string(),
  country: z.string(),
  countryCode: z.string(),
  temperature: z.number(),
  feelsLike: z.number(),
  condition: z.string(),
  description: z.string(),
  humidity: z.number(),
  windSpeed: z.number(),
  visibility: z.number().optional(),
  pressure: z.number().optional(),
  icon: z.string(),
  lat: z.number(),
  lon: z.number(),
});

export const citySearchResultSchema = z.object({
  name: z.string(),
  country: z.string(),
  countryCode: z.string(),
  state: z.string().optional(),
  lat: z.number(),
  lon: z.number(),
});

export const weatherInsightSchema = z.object({
  outfit: z.string(),
  activities: z.array(z.string()),
  tips: z.string(),
});

export type WeatherData = z.infer<typeof weatherDataSchema>;
export type CitySearchResult = z.infer<typeof citySearchResultSchema>;
export type WeatherInsight = z.infer<typeof weatherInsightSchema>;

// Coordinate schema for geolocation
export const coordinatesSchema = z.object({
  lat: z.number(),
  lon: z.number(),
});

export type Coordinates = z.infer<typeof coordinatesSchema>;
