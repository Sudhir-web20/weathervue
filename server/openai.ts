import OpenAI from "openai";

// This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
// Charges are billed to your credits.
const openai = new OpenAI({
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
});

export async function getWeatherInsights(
  temperature: number,
  condition: string,
  city: string
): Promise<{ outfit: string; activities: string[]; tips: string }> {
  try {
    const prompt = `Given the current weather in ${city}:
- Temperature: ${temperature}°C
- Condition: ${condition}

Provide personalized recommendations in JSON format with:
1. "outfit": A single sentence suggesting what to wear
2. "activities": An array of 2-3 outdoor activity suggestions
3. "tips": A helpful weather tip or advice

Keep it concise and friendly. Respond ONLY with valid JSON.`;

    const response = await openai.chat.completions.create({
      model: "gpt-5", // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      messages: [{ role: "user", content: prompt }],
      response_format: { type: "json_object" },
      max_completion_tokens: 500,
    });

    const content = response.choices[0]?.message?.content || "{}";
    return JSON.parse(content);
  } catch (error) {
    console.error("OpenAI error:", error);
    return {
      outfit: "Dress comfortably for the weather conditions.",
      activities: ["Take a walk", "Enjoy the outdoors"],
      tips: "Stay hydrated and check the forecast regularly.",
    };
  }
}
