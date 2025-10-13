import { NextRequest, NextResponse } from "next/server";
import { A2AServer } from "@/lib/a2a-server";
import { AgentCard } from "@/types/a2a";

// Create a sample agent card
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
  },
};

// Create server instance
const server = new A2AServer(agentCard);

// Register custom handlers
server.registerHandler("math", async (request) => {
  const text = request.message.parts.find((p) => p.kind === "text")?.text || "";

  // Simple math expression evaluation (for demo purposes)
  try {
    // Extract numbers and operations
    const mathMatch = text.match(
      /(\d+(?:\.\d+)?)\s*([+\-*/])\s*(\d+(?:\.\d+)?)/
    );
    if (!mathMatch) {
      throw new Error("Invalid math expression");
    }

    const [, num1, op, num2] = mathMatch;
    const a = parseFloat(num1);
    const b = parseFloat(num2);

    let result: number;
    switch (op) {
      case "+":
        result = a + b;
        break;
      case "-":
        result = a - b;
        break;
      case "*":
        result = a * b;
        break;
      case "/":
        result = b !== 0 ? a / b : NaN;
        break;
      default:
        throw new Error("Unsupported operation");
    }

    if (isNaN(result)) {
      throw new Error("Invalid calculation result");
    }

    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random()
          .toString(36)
          .substr(2, 9)}`,
        role: "assistant",
        parts: [{ kind: "text", text: `${a} ${op} ${b} = ${result}` }],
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
            text: `Math error: ${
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
