import { NextResponse } from "next/server";
import { AgentCard } from "@/types/a2a";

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
    locationServices: true,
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
      inputSchema: {
        city: "string (required) - Name of the city",
        coordinates: "object (optional) - Latitude and longitude",
        units: "string (optional) - Temperature units (metric/imperial)",
      },
      outputSchema: {
        temperature: "number - Temperature in Celsius",
        description: "string - Weather description",
        humidity: "number - Humidity percentage",
        windSpeed: "number - Wind speed in m/s",
        pressure: "number - Atmospheric pressure in hPa",
        visibility: "number - Visibility in kilometers",
      },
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
      inputSchema: {
        city: "string (required) - Name of the city",
        days: "number (optional) - Number of forecast days (1-5)",
      },
      outputSchema: {
        forecast: "array - Array of daily weather predictions",
        summary: "string - Overall forecast summary",
      },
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
      inputSchema: {
        city: "string (required) - Name of the city or region",
      },
      outputSchema: {
        alerts: "array - Array of active weather alerts",
        severity: "string - Alert severity level",
        description: "string - Alert description",
      },
    },
  ],
  metadata: {
    author: "A2A Weather Agent",
    created: new Date().toISOString(),
    dataSource: "OpenWeatherMap API",
    supportedLocations: "Worldwide",
    updateFrequency: "Real-time",
    lastUpdated: new Date().toISOString(),
  },
};

export async function GET() {
  return NextResponse.json(weatherAgentCard, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
