import { NextRequest, NextResponse } from "next/server";
import { AgentDiscovery } from "@/types/a2a";
import { MultiAgentDiscovery } from "@/lib/multi-agent-discovery";
import { VercelMultiAgentDiscovery } from "@/lib/vercel-multi-agent-discovery";

// Mock agent registry - in a real implementation, this would be a database
const registeredAgents = [
  {
    name: "A2A Protocol Agent",
    description: "A sample agent implementing the A2A protocol",
    url: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
    version: "1.0.0",
    protocolVersion: "0.3.0",
    capabilities: {
      messaging: true,
      fileHandling: true,
      realTime: true,
      dataProcessing: true,
      weatherData: true,
      locationServices: true,
      recommendationEngine: true,
      activityPlanning: true,
    },
    defaultInputModes: ["text/plain", "application/json"],
    defaultOutputModes: ["text/plain", "application/json"],
    skills: [
      {
        id: "echo",
        name: "Echo",
        description: "Echoes back the user input",
        tags: ["utility", "test"],
        examples: ["Hello, world!", "Echo this message"],
      },
      {
        id: "capabilities",
        name: "Capabilities",
        description: "Shows available agent capabilities",
        tags: ["utility", "info"],
        examples: ["What can you do?", "Show capabilities"],
      },
      {
        id: "math",
        name: "Math Calculator",
        description: "Performs basic mathematical operations",
        tags: ["utility", "math"],
        examples: ["Calculate 2 + 2", "What is 10 * 5?"],
      },
      {
        id: "weather",
        name: "Weather Information",
        description: "Get current weather conditions for any city",
        tags: ["weather", "data", "location"],
        examples: [
          "What is the weather in New York?",
          "Weather in London",
          "Temperature in Paris",
        ],
      },
    ],
    metadata: {
      author: "A2A Protocol Implementation",
      created: new Date().toISOString(),
      dataSource: "Built-in",
      supportedLocations: "Worldwide",
      updateFrequency: "Real-time",
      activityCategories: "General",
    },
  },
  {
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
  },
  {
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
        ],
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
        description:
          "Plan activities for specific times and weather conditions",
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
  },
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "10");
  const skill = searchParams.get("skill");
  const tag = searchParams.get("tag");

  try {
    // Use Vercel-compatible discovery for production, fallback to local discovery
    const isVercel = process.env.VERCEL_URL;
    const discovery = isVercel
      ? new VercelMultiAgentDiscovery()
      : new MultiAgentDiscovery();
    const response = await discovery.getDiscoveryResponse(
      page,
      limit,
      skill || undefined,
      tag || undefined
    );

    return NextResponse.json(response, {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  } catch (error) {
    // Fallback to static agents if discovery fails
    console.error("Multi-agent discovery failed, using fallback:", error);

    let filteredAgents = [...registeredAgents];

    // Filter by skill
    if (skill) {
      filteredAgents = filteredAgents.filter((agent) =>
        agent.skills.some(
          (s) =>
            s.id === skill || s.name.toLowerCase().includes(skill.toLowerCase())
        )
      );
    }

    // Filter by tag
    if (tag) {
      filteredAgents = filteredAgents.filter((agent) =>
        agent.skills.some((s) => s.tags.includes(tag))
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedAgents = filteredAgents.slice(startIndex, endIndex);

    const response: AgentDiscovery = {
      agents: paginatedAgents,
      total: filteredAgents.length,
      nextPage:
        endIndex < filteredAgents.length
          ? `?page=${page + 1}&limit=${limit}`
          : undefined,
    };

    return NextResponse.json(response, {
      headers: {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
      },
    });
  }
}

export async function POST(request: NextRequest) {
  try {
    await request.json();

    // In a real implementation, you would validate and store the agent data
    // For now, we'll just return a success response
    return NextResponse.json({
      success: true,
      message: "Agent registered successfully",
      agentId: `agent_${Date.now()}`,
    });
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid agent data" },
      { status: 400 }
    );
  }
}
