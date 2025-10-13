import { NextRequest, NextResponse } from "next/server";
import { A2AServer } from "@/lib/a2a-server";
import { WeatherService } from "@/lib/weather-service";
import { ActivityRecommendationService } from "@/lib/activity-service";
import { AgentCard } from "@/types/a2a";

// Create activity agent card
const activityAgentCard: AgentCard = {
  name: "Activity Recommendation Agent",
  description:
    "An intelligent agent that recommends activities based on current weather conditions and location",
  url: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3002",
  version: "1.0.0",
  protocolVersion: "0.3.0",
  capabilities: {
    messaging: true,
    dataProcessing: true,
    realTime: true,
    weatherData: true,
    locationServices: true,
    recommendationEngine: true,
    activityPlanning: true,
  },
  defaultInputModes: ["text/plain", "application/json"],
  defaultOutputModes: ["text/plain", "application/json"],
  skills: [
    {
      id: "activity-recommendations",
      name: "Activity Recommendations",
      description:
        "Get personalized activity recommendations based on weather and location",
      tags: ["activities", "recommendations", "weather", "planning"],
      examples: [
        "What should I do today in New York?",
        "Suggest activities for London",
        "What can I do in this weather?",
        "Recommend outdoor activities for Tokyo",
      ],
      inputSchema: {
        location: "string (required) - City name",
        preferences: "object (optional) - Activity preferences",
        timeOfDay: "string (optional) - Preferred time of day",
      },
      outputSchema: {
        recommendations: "array - List of recommended activities",
        weather: "object - Current weather data",
        safetyAlerts: "array - Weather safety warnings",
        tips: "array - General weather tips",
      },
    },
    {
      id: "weather-activities",
      name: "Weather-Specific Activities",
      description: "Get activities tailored to specific weather conditions",
      tags: ["weather", "activities", "conditions", "outdoor", "indoor"],
      examples: [
        "What to do when it's raining?",
        "Activities for sunny weather",
        "What to do in cold weather?",
        "Indoor activities for bad weather",
      ],
    },
    {
      id: "safety-tips",
      name: "Weather Safety Tips",
      description:
        "Get safety recommendations based on current weather conditions",
      tags: ["safety", "weather", "alerts", "warnings"],
      examples: [
        "Is it safe to go outside?",
        "Weather safety tips for today",
        "What should I avoid in this weather?",
      ],
    },
    {
      id: "activity-planning",
      name: "Activity Planning",
      description: "Plan activities for specific times and weather conditions",
      tags: ["planning", "schedule", "activities", "weather"],
      examples: [
        "Plan my day in Paris",
        "What should I do this weekend?",
        "Plan activities for tomorrow",
      ],
    },
  ],
  metadata: {
    author: "A2A Activity Agent",
    created: new Date().toISOString(),
    dataSource: "OpenWeatherMap API + Activity Database",
    supportedLocations: "Worldwide",
    updateFrequency: "Real-time",
    activityCategories:
      "Outdoor, Indoor, Sports, Cultural, Entertainment, Relaxation",
  },
};

// Create service instances
const weatherService = new WeatherService();
const activityService = new ActivityRecommendationService();

// Create server instance
const server = new A2AServer(activityAgentCard);

// Note: The server will use its default skill detection logic
// The activity skills will be detected based on the message content

// Register activity recommendations handler
server.registerHandler("activity-recommendations", async (request) => {
  try {
    const text =
      request.message.parts.find((p) => p.kind === "text")?.text || "";

    // Extract location from the message
    const locationMatch = text.match(
      /(?:in|for|at)\s+([A-Za-z\s,]+?)(?:\?|$|,|\.|!)/i
    );
    const location = locationMatch
      ? locationMatch[1].trim()
      : text.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/)?.[1] || "your location";

    // Get weather data for the location
    let weatherData;
    let activityResponse;

    try {
      weatherData = await weatherService.getWeatherByCity(location);
      activityResponse = await activityService.getActivityRecommendations(
        weatherData,
        location
      );
    } catch {
      // Fallback to basic recommendations if weather data fails
      console.log("Weather data fetch failed, using fallback recommendations");
      activityResponse = activityService.getBasicRecommendations(location);
    }

    // Ensure we have valid activity response
    if (!activityResponse) {
      activityResponse = activityService.getBasicRecommendations(location);
    }

    const formattedMessage =
      activityService.formatActivityResponse(activityResponse);

    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: formattedMessage }],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "success",
    };
  } catch (error) {
    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [
          {
            kind: "text",
            text: `Activity recommendation error: ${
              error instanceof Error ? error.message : "Unknown error"
            }`,
          },
        ],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
});

// Register weather-specific activities handler
server.registerHandler("weather-activities", async (request) => {
  try {
    const text =
      request.message.parts.find((p) => p.kind === "text")?.text || "";

    // Extract weather condition from the message
    let weatherCondition = "general";
    if (text.toLowerCase().includes("rain")) weatherCondition = "rainy";
    else if (
      text.toLowerCase().includes("sunny") ||
      text.toLowerCase().includes("sun")
    )
      weatherCondition = "sunny";
    else if (text.toLowerCase().includes("cold")) weatherCondition = "cold";
    else if (text.toLowerCase().includes("hot")) weatherCondition = "hot";
    else if (text.toLowerCase().includes("indoor")) weatherCondition = "indoor";
    else if (text.toLowerCase().includes("outdoor"))
      weatherCondition = "outdoor";

    let responseMessage = "";

    switch (weatherCondition) {
      case "rainy":
        responseMessage = `🌧️ **Rainy Day Activities:**

**Indoor Options:**
• 🎬 Visit a movie theater or cinema
• 🏛️ Explore museums and art galleries
• 📚 Spend time at the library
• 👨‍🍳 Take a cooking class
• 🛍️ Go shopping at indoor malls
• ☕ Enjoy coffee at a cozy café
• 🧖‍♀️ Pamper yourself at a spa

**Tips for Rainy Days:**
• Carry an umbrella or rain jacket
• Check indoor venue hours
• Book activities in advance
• Dress in layers for temperature changes`;
        break;

      case "sunny":
        responseMessage = `☀️ **Sunny Day Activities:**

**Outdoor Options:**
• 🏖️ Beach day and swimming
• 🥾 Hiking and nature walks
• 🚴‍♂️ Cycling around the city
• 🧺 Picnic in the park
• 🌱 Gardening and outdoor projects
• ⚽ Outdoor sports and games

**Safety Tips:**
• Apply sunscreen regularly
• Wear sunglasses and a hat
• Stay hydrated
• Avoid peak sun hours (11 AM - 3 PM)
• Seek shade when needed`;
        break;

      case "cold":
        responseMessage = `🧥 **Cold Weather Activities:**

**Indoor Options:**
• 🔥 Cozy up by a fireplace
• 📚 Read books or magazines
• 🎮 Play board games or video games
• 👨‍🍳 Cook hearty meals
• 🧘‍♀️ Practice yoga or meditation
• 🎨 Arts and crafts projects

**Outdoor Options (if properly dressed):**
• ⛸️ Ice skating
• 🎿 Winter sports
• ❄️ Build snowmen (if snowing)
• 🚶‍♀️ Winter walks in warm clothing

**Cold Weather Tips:**
• Layer your clothing
• Wear warm, waterproof boots
• Keep extremities covered
• Stay hydrated (cold air is dry)`;
        break;

      case "hot":
        responseMessage = `🌡️ **Hot Weather Activities:**

**Cool Indoor Options:**
• 🏊‍♀️ Indoor swimming pools
• 🛍️ Air-conditioned shopping centers
• 🎬 Movie theaters
• 🏛️ Museums and galleries
• ☕ Iced coffee shops
• 🧘‍♀️ Indoor yoga or fitness

**Water Activities:**
• 🏖️ Beach and swimming
• 💦 Water parks
• 🚣‍♀️ Boating or kayaking
• 🏊‍♀️ Pool parties

**Hot Weather Safety:**
• Stay hydrated with water
• Avoid outdoor activities 11 AM - 4 PM
• Wear light, breathable clothing
• Apply sunscreen frequently
• Take breaks in shade or AC`;
        break;

      default:
        responseMessage = `🌤️ **General Activity Suggestions:**

**Outdoor Activities:**
• 🚶‍♀️ Walking tours
• 🏞️ Park visits
• 🚴‍♂️ Cycling
• 🧺 Picnics
• 🎯 Outdoor games

**Indoor Activities:**
• 🏛️ Museums
• 🎬 Entertainment venues
• 🛍️ Shopping
• ☕ Cafés
• 📚 Libraries

**Ask me for specific weather conditions or locations for personalized recommendations!**`;
    }

    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: responseMessage }],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "success",
    };
  } catch (error) {
    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [
          {
            kind: "text",
            text: `Weather activity error: ${
              error instanceof Error ? error.message : "Unknown error"
            }`,
          },
        ],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
});

// Register safety tips handler
server.registerHandler("safety-tips", async (request) => {
  try {
    const text =
      request.message.parts.find((p) => p.kind === "text")?.text || "";

    // Extract location if mentioned
    const locationMatch = text.match(
      /(?:in|for|at)\s+([A-Za-z\s,]+?)(?:\?|$|,|\.|!)/i
    );
    const location = locationMatch ? locationMatch[1].trim() : "your area";

    // Get weather data for safety assessment
    const weatherData = await weatherService.getWeatherByCity(location);
    const activityResponse = await activityService.getActivityRecommendations(
      weatherData,
      location
    );

    let safetyMessage = `🛡️ **Weather Safety Tips for ${location}**\n\n`;
    safetyMessage += `🌤️ **Current Conditions**: ${weatherData.temperature}°C, ${weatherData.description}\n\n`;

    if (activityResponse.safetyAlerts.length > 0) {
      safetyMessage += `**⚠️ Safety Alerts:**\n`;
      activityResponse.safetyAlerts.forEach((alert) => {
        safetyMessage += `${alert}\n`;
      });
      safetyMessage += `\n`;
    }

    safetyMessage += `**🛡️ General Safety Guidelines:**\n`;
    safetyMessage += `• Check weather updates regularly\n`;
    safetyMessage += `• Dress appropriately for conditions\n`;
    safetyMessage += `• Stay hydrated in all weather\n`;
    safetyMessage += `• Have emergency contacts ready\n`;
    safetyMessage += `• Avoid outdoor activities during severe weather\n`;
    safetyMessage += `• Plan indoor alternatives for bad weather\n\n`;

    if (activityResponse.generalTips.length > 0) {
      safetyMessage += `**💡 Weather-Specific Tips:**\n`;
      activityResponse.generalTips.forEach((tip) => {
        safetyMessage += `${tip}\n`;
      });
    }

    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: safetyMessage }],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "success",
    };
  } catch (error) {
    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [
          {
            kind: "text",
            text: `Safety tips error: ${
              error instanceof Error ? error.message : "Unknown error"
            }`,
          },
        ],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
});

// Register activity planning handler
server.registerHandler("activity-planning", async (request) => {
  try {
    const text =
      request.message.parts.find((p) => p.kind === "text")?.text || "";

    // Extract location and time from the message
    const locationMatch = text.match(
      /(?:in|for|at)\s+([A-Za-z\s,]+?)(?:\?|$|,|\.|!)/i
    );
    const location = locationMatch ? locationMatch[1].trim() : "your location";

    const timeMatch = text.match(
      /(today|tomorrow|weekend|this week|next week)/i
    );
    const timeFrame = timeMatch ? timeMatch[1].toLowerCase() : "today";

    // Get weather data
    const weatherData = await weatherService.getWeatherByCity(location);
    const activityResponse = await activityService.getActivityRecommendations(
      weatherData,
      location
    );

    let planningMessage = `📅 **Activity Planning for ${timeFrame} in ${location}**\n\n`;
    planningMessage += `🌤️ **Weather Forecast**: ${weatherData.temperature}°C, ${weatherData.description}\n`;
    planningMessage += `💭 **Mood**: ${activityResponse.overallMood}\n`;
    planningMessage += `⏰ **Best Time**: ${activityResponse.bestTimeOfDay}\n\n`;

    planningMessage += `**📋 Suggested Schedule:**\n\n`;

    // Create a sample schedule based on weather
    const morningActivities = activityResponse.recommendations
      .filter(
        (a) => a.timeOfDay.includes("morning") && a.weatherSuitability >= 7
      )
      .slice(0, 2);

    const afternoonActivities = activityResponse.recommendations
      .filter(
        (a) => a.timeOfDay.includes("afternoon") && a.weatherSuitability >= 7
      )
      .slice(0, 2);

    const eveningActivities = activityResponse.recommendations
      .filter(
        (a) => a.timeOfDay.includes("evening") && a.weatherSuitability >= 6
      )
      .slice(0, 1);

    if (morningActivities.length > 0) {
      planningMessage += `**🌅 Morning (9 AM - 12 PM):**\n`;
      morningActivities.forEach((activity) => {
        planningMessage += `• ${activity.emoji} ${activity.name} (${activity.duration})\n`;
      });
      planningMessage += `\n`;
    }

    if (afternoonActivities.length > 0) {
      planningMessage += `**☀️ Afternoon (12 PM - 5 PM):**\n`;
      afternoonActivities.forEach((activity) => {
        planningMessage += `• ${activity.emoji} ${activity.name} (${activity.duration})\n`;
      });
      planningMessage += `\n`;
    }

    if (eveningActivities.length > 0) {
      planningMessage += `**🌆 Evening (5 PM - 9 PM):**\n`;
      eveningActivities.forEach((activity) => {
        planningMessage += `• ${activity.emoji} ${activity.name} (${activity.duration})\n`;
      });
      planningMessage += `\n`;
    }

    if (activityResponse.safetyAlerts.length > 0) {
      planningMessage += `**⚠️ Important Notes:**\n`;
      activityResponse.safetyAlerts.forEach((alert) => {
        planningMessage += `${alert}\n`;
      });
    }

    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: planningMessage }],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "success",
    };
  } catch (error) {
    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [
          {
            kind: "text",
            text: `Activity planning error: ${
              error instanceof Error ? error.message : "Unknown error"
            }`,
          },
        ],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "error",
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await server.handleRequest(body);
    return NextResponse.json(response);
  } catch (error) {
    return NextResponse.json(
      {
        message: {
          messageId: `msg_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          role: "assistant",
          parts: [{ kind: "text", text: "Invalid request format" }],
          kind: "message",
          timestamp: Date.now(),
        },
        status: "error",
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 400 }
    );
  }
}

export async function GET() {
  return NextResponse.json(server.getAgentCard());
}
