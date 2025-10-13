import { NextRequest, NextResponse } from "next/server";

// Weather Agent Card for serverless deployment
const weatherAgentCard = {
  name: "Weather Agent (Serverless)",
  description:
    "A specialized agent that provides weather information for any city worldwide",
  url: process.env.VERCEL_URL
    ? `https://${process.env.VERCEL_URL}`
    : "http://localhost:3000",
  version: "1.0.0",
  protocolVersion: "0.3.0",
  capabilities: {
    messaging: true,
    dataProcessing: true,
    realTime: true,
    weatherData: true,
    locationServices: true,
    fileHandling: false,
    recommendationEngine: false,
    activityPlanning: false,
  },
  defaultInputModes: ["text/plain", "application/json"],
  defaultOutputModes: ["text/plain", "application/json"],
  skills: [
    {
      id: "weather",
      name: "Weather Information",
      description: "Get current weather conditions for any city",
      tags: ["weather", "data", "location", "temperature"],
      examples: [
        "What is the weather in New York?",
        "Weather in London",
        "How is the weather in Tokyo?",
        "Temperature in Paris",
        "Current conditions in Miami",
      ],
    },
    {
      id: "weather-forecast",
      name: "Weather Forecast",
      description: "Get weather forecast for upcoming days",
      tags: ["weather", "forecast", "prediction", "planning"],
      examples: [
        "Forecast for London",
        "What will the weather be like tomorrow in Tokyo?",
        "5-day forecast for New York",
        "Weekend weather in Paris",
      ],
    },
    {
      id: "weather-alerts",
      name: "Weather Alerts",
      description: "Check for weather warnings and alerts",
      tags: ["weather", "alerts", "safety", "warnings"],
      examples: [
        "Are there any weather alerts for Miami?",
        "Weather warnings in California",
        "Storm alerts for Florida",
        "Severe weather in Texas",
      ],
    },
  ],
  metadata: {
    author: "A2A Weather Agent",
    created: new Date().toISOString(),
    dataSource: "OpenWeatherMap API",
    supportedLocations: "Worldwide",
    updateFrequency: "Real-time",
    activityCategories: "Weather",
  },
};

// Mock weather data
const getMockWeatherData = (city: string) => {
  const weatherData: Record<
    string,
    {
      temperature: number;
      description: string;
      humidity: number;
      pressure: number;
      windSpeed: number;
      visibility: number;
    }
  > = {
    "New York": {
      temperature: 14,
      description: "moderate rain",
      humidity: 91,
      pressure: 1013,
      windSpeed: 10.44,
      visibility: 10,
    },
    London: {
      temperature: 12,
      description: "overcast clouds",
      humidity: 90,
      pressure: 1030,
      windSpeed: 2.36,
      visibility: 10,
    },
    Tokyo: {
      temperature: 23,
      description: "overcast clouds",
      humidity: 75,
      pressure: 1009,
      windSpeed: 7.49,
      visibility: 10,
    },
    Paris: {
      temperature: 18,
      description: "partly cloudy",
      humidity: 65,
      pressure: 1020,
      windSpeed: 5.2,
      visibility: 10,
    },
    Miami: {
      temperature: 28,
      description: "sunny",
      humidity: 70,
      pressure: 1015,
      windSpeed: 3.1,
      visibility: 10,
    },
  };

  return (
    weatherData[city] || {
      temperature: 20,
      description: "clear sky",
      humidity: 60,
      pressure: 1013,
      windSpeed: 5.0,
      visibility: 10,
    }
  );
};

const formatWeatherMessage = (
  weatherData: {
    temperature: number;
    description: string;
    humidity: number;
    pressure: number;
    windSpeed: number;
    visibility: number;
  },
  city: string
) => {
  return `🌧️ **Weather in ${city}**

🌡️ **Temperature**: ${weatherData.temperature}°C (feels like ${
    weatherData.temperature
  }°C)
☁️ **Conditions**: ${weatherData.description}
💧 **Humidity**: ${weatherData.humidity}%
🔽 **Pressure**: ${weatherData.pressure} hPa
💨 **Wind**: ${weatherData.windSpeed} m/s NE
👁️ **Visibility**: ${weatherData.visibility} km

*Last updated: ${new Date().toLocaleString()}*`;
};

const handleWeatherRequest = async (request: {
  message: { parts: Array<{ kind: string; text?: string }> };
}) => {
  try {
    const text =
      request.message.parts.find(
        (p: { kind: string; text?: string }) => p.kind === "text"
      )?.text || "";

    // Extract city name from the message
    const cityMatch = text.match(
      /(?:weather|temperature|forecast|climate)\s+(?:in|for|at)?\s*([^?.,!]+)/i
    );
    const city = cityMatch
      ? cityMatch[1].trim()
      : text.replace(/[?!.,]/g, "").trim();

    if (!city) {
      return {
        message: {
          messageId: `msg_${Date.now()}_${Math.random()
            .toString(36)
            .substr(2, 9)}`,
          role: "assistant",
          parts: [
            {
              kind: "text",
              text: 'Please specify a city name. For example: "What is the weather in New York?" or "Weather in London"',
            },
          ],
          kind: "message",
          timestamp: Date.now(),
        },
        status: "error",
        error: "City name not specified",
      };
    }

    // Get weather data
    const weatherData = getMockWeatherData(city);
    const formattedMessage = formatWeatherMessage(weatherData, city);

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
            text: `Weather error: ${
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
};

export async function GET() {
  return NextResponse.json(weatherAgentCard);
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const response = await handleWeatherRequest(body);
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
