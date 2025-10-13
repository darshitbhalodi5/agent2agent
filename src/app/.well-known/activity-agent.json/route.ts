import { NextResponse } from "next/server";
import { AgentCard } from "@/types/a2a";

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
    fileHandling: false,
  },
  defaultInputModes: ["text/plain", "application/json"],
  defaultOutputModes: ["text/plain", "application/json"],
  skills: [
    {
      id: "activity-recommendations",
      name: "Activity Recommendations",
      description:
        "Get personalized activity recommendations based on weather and location",
      tags: [
        "activities",
        "recommendations",
        "weather",
        "planning",
        "personalized",
      ],
      examples: [
        "What should I do today in New York?",
        "Suggest activities for London",
        "What can I do in this weather?",
        "Recommend outdoor activities for Tokyo",
        "What's fun to do in Paris today?",
      ],
      inputSchema: {
        location: "string (required) - City name or location",
        preferences: "object (optional) - Activity preferences and constraints",
        timeOfDay:
          "string (optional) - Preferred time of day (morning/afternoon/evening)",
        budget: "string (optional) - Budget level (free/low/medium/high)",
      },
      outputSchema: {
        recommendations: "array - List of recommended activities with ratings",
        weather: "object - Current weather data for the location",
        safetyAlerts: "array - Weather safety warnings and alerts",
        tips: "array - General weather and activity tips",
        bestTimeOfDay: "string - Recommended time of day for activities",
      },
    },
    {
      id: "weather-activities",
      name: "Weather-Specific Activities",
      description: "Get activities tailored to specific weather conditions",
      tags: [
        "weather",
        "activities",
        "conditions",
        "outdoor",
        "indoor",
        "safety",
      ],
      examples: [
        "What to do when it's raining?",
        "Activities for sunny weather",
        "What to do in cold weather?",
        "Indoor activities for bad weather",
        "Outdoor activities for nice weather",
      ],
      inputSchema: {
        weatherCondition:
          "string (required) - Weather condition (sunny/rainy/cold/hot/indoor/outdoor)",
        location: "string (optional) - Specific location for context",
      },
      outputSchema: {
        activities: "array - Activities suitable for the weather condition",
        safetyTips: "array - Safety tips for the weather condition",
        generalAdvice: "string - General advice for the weather condition",
      },
    },
    {
      id: "safety-tips",
      name: "Weather Safety Tips",
      description:
        "Get safety recommendations based on current weather conditions",
      tags: ["safety", "weather", "alerts", "warnings", "health"],
      examples: [
        "Is it safe to go outside?",
        "Weather safety tips for today",
        "What should I avoid in this weather?",
        "Safety advice for extreme weather",
      ],
      inputSchema: {
        location:
          "string (optional) - Location for weather-specific safety advice",
        activity: "string (optional) - Specific activity for safety assessment",
      },
      outputSchema: {
        safetyAlerts: "array - Active weather safety alerts",
        generalGuidelines: "array - General safety guidelines",
        activitySpecificTips: "array - Tips for specific activities",
        emergencyAdvice: "string - Emergency preparedness advice",
      },
    },
    {
      id: "activity-planning",
      name: "Activity Planning",
      description: "Plan activities for specific times and weather conditions",
      tags: [
        "planning",
        "schedule",
        "activities",
        "weather",
        "time-management",
      ],
      examples: [
        "Plan my day in Paris",
        "What should I do this weekend?",
        "Plan activities for tomorrow",
        "Create a schedule for today",
      ],
      inputSchema: {
        location: "string (required) - Location for activity planning",
        timeFrame:
          "string (optional) - Time frame (today/tomorrow/weekend/this week)",
        preferences: "object (optional) - Activity preferences and constraints",
      },
      outputSchema: {
        schedule: "object - Detailed activity schedule with times",
        weatherForecast: "object - Weather forecast for planning",
        alternativePlans: "array - Backup plans for weather changes",
        preparationTips: "array - Tips for preparing for planned activities",
      },
    },
  ],
  metadata: {
    author: "A2A Activity Agent",
    created: new Date().toISOString(),
    dataSource: "OpenWeatherMap API + Local Activity Database",
    supportedLocations: "Worldwide",
    updateFrequency: "Real-time",
    activityCategories:
      "Outdoor, Indoor, Sports, Cultural, Entertainment, Relaxation, Adventure, Family",
    supportedWeatherConditions:
      "Sunny, Rainy, Cloudy, Cold, Hot, Stormy, Windy, Foggy",
    recommendationAlgorithm:
      "Weather-based suitability scoring with safety considerations",
    lastUpdated: new Date().toISOString(),
  },
};

export async function GET() {
  return NextResponse.json(activityAgentCard, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
