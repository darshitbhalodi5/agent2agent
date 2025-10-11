import { NextResponse } from "next/server";
import { AgentCard } from "@/types/a2a";

const agentCard: AgentCard = {
  name: "A2A Protocol Agent",
  description: "A sample agent implementing the A2A protocol",
  url: process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000",
  version: "1.0.0",
  protocolVersion: "0.3.0",
  capabilities: {
    messaging: true,
    fileHandling: true,
    realTime: true,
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
  ],
  metadata: {
    author: "A2A Protocol Implementation",
    created: new Date().toISOString(),
  },
};

export async function GET() {
  return NextResponse.json(agentCard, {
    headers: {
      "Content-Type": "application/json",
      "Access-Control-Allow-Origin": "*",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    },
  });
}
