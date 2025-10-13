import { NextRequest, NextResponse } from "next/server";
import { A2AServer } from "@/lib/a2a-server";
import { WeatherService } from "@/lib/weather-service";
import { AgentCard } from "@/types/a2a";

// Create weather agent card
const weatherAgentCard: AgentCard = {
  name: "Weather Agent",
  description:
    "A specialized agent that provides weather information for any city worldwide",
  url: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3001",
  version: "1.0.0",
  protocolVersion: "0.3.0",
  capabilities: {
    messaging: true,
    dataProcessing: true,
    realTime: true,
    weatherData: true,
  },
  defaultInputModes: ["text/plain", "application/json"],
  defaultOutputModes: ["text/plain", "application/json"],
  skills: [
    {
      id: "weather",
      name: "Weather Information",
      description: "Get current weather conditions for any city",
      tags: ["weather", "data", "location"],
      examples: [
        "What is the weather in New York?",
        "Weather in London",
        "How is the weather in Tokyo?",
        "Temperature in Paris",
      ],
      inputSchema: {
        city: "string (required)",
        coordinates: "object (optional)",
        units: "string (optional)",
      },
      outputSchema: {
        temperature: "number",
        description: "string",
        humidity: "number",
        windSpeed: "number",
      },
    },
    {
      id: "weather-forecast",
      name: "Weather Forecast",
      description: "Get weather forecast for upcoming days",
      tags: ["weather", "forecast", "prediction"],
      examples: [
        "Forecast for London",
        "What will the weather be like tomorrow in Tokyo?",
        "5-day forecast for New York",
      ],
    },
    {
      id: "weather-alerts",
      name: "Weather Alerts",
      description: "Check for weather warnings and alerts",
      tags: ["weather", "alerts", "safety"],
      examples: [
        "Are there any weather alerts for Miami?",
        "Weather warnings in California",
        "Storm alerts for Florida",
      ],
    },
  ],
  metadata: {
    author: "A2A Weather Agent",
    created: new Date().toISOString(),
    dataSource: "OpenWeatherMap API",
    supportedLocations: "Worldwide",
  },
};

// Create weather service instance
const weatherService = new WeatherService();

// Create server instance
const server = new A2AServer(weatherAgentCard);

// Register weather skill handler
server.registerHandler("weather", async (request) => {
  try {
    const text =
      request.message.parts.find((p) => p.kind === "text")?.text || "";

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
    const weatherData = await weatherService.getWeatherByCity(city);
    const formattedMessage = weatherService.formatWeatherMessage(weatherData);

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
});

// Register weather forecast handler
server.registerHandler("weather-forecast", async (request) => {
  try {
    const text =
      request.message.parts.find((p) => p.kind === "text")?.text || "";

    // Extract city name from the message
    const cityMatch = text.match(
      /(?:forecast|prediction|tomorrow|upcoming)\s+(?:for|in|at)?\s*([^?.,!]+)/i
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
              text: 'Please specify a city name for the forecast. For example: "Forecast for London" or "What will the weather be like tomorrow in Tokyo?"',
            },
          ],
          kind: "message",
          timestamp: Date.now(),
        },
        status: "error",
        error: "City name not specified",
      };
    }

    // For demo purposes, return a mock forecast
    const forecastMessage = `🌤️ **5-Day Weather Forecast for ${city}**

**Today**: Partly cloudy, 22°C
**Tomorrow**: Sunny, 25°C  
**Day 3**: Light rain, 18°C
**Day 4**: Cloudy, 20°C
**Day 5**: Clear skies, 24°C

*Note: This is demo data. For real forecasts, please configure the OpenWeatherMap API key.*`;

    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: forecastMessage }],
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
            text: `Forecast error: ${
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

// Register weather alerts handler
server.registerHandler("weather-alerts", async (request) => {
  try {
    const text =
      request.message.parts.find((p) => p.kind === "text")?.text || "";

    // Extract city name from the message
    const cityMatch = text.match(
      /(?:alerts|warnings|alerts)\s+(?:for|in|at)?\s*([^?.,!]+)/i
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
              text: 'Please specify a city name for weather alerts. For example: "Weather alerts for Miami" or "Are there any warnings in California?"',
            },
          ],
          kind: "message",
          timestamp: Date.now(),
        },
        status: "error",
        error: "City name not specified",
      };
    }

    // For demo purposes, return mock alert status
    const alertMessage = `🚨 **Weather Alerts for ${city}**

✅ **No active weather warnings or alerts**

Current conditions are normal with no severe weather expected in the next 24 hours.

*Note: This is demo data. For real alerts, please configure the OpenWeatherMap API key.*`;

    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: alertMessage }],
        kind: "message",
        timestamp: Date.now(),
      },
      status: "success",
    };
  } catch (error) {
    return {
      message: {
        messageId: `msg_${Date.now()}_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [
          {
            kind: "text",
            text: `Alert error: ${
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
