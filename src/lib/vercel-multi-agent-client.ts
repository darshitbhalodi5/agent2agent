import { AgentCard, A2AResponse, A2AMessage } from "@/types/a2a";
import { VercelMultiAgentDiscovery } from "./vercel-multi-agent-discovery";

export class VercelMultiAgentClient {
  private baseUrl: string;
  private discovery: VercelMultiAgentDiscovery;
  private agents: AgentCard[] = [];

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    this.discovery = new VercelMultiAgentDiscovery();
  }

  async initialize(): Promise<void> {
    try {
      this.agents = await this.discovery.discoverAllAgents();
      console.log(
        `Initialized with ${this.agents.length} agents:`,
        this.agents.map((a) => a.name)
      );
    } catch (error) {
      console.error("Failed to initialize agents:", error);
      throw error;
    }
  }

  async sendMessage(text: string): Promise<A2AResponse> {
    if (this.agents.length === 0) {
      await this.initialize();
    }

    // Find the best agent for the task
    const bestAgent = this.findBestAgentForMessage(text);

    if (!bestAgent) {
      // Fallback to main agent
      return this.sendToMainAgent(text);
    }

    return this.sendToAgent(bestAgent, text);
  }

  private findBestAgentForMessage(text: string): AgentCard | null {
    const textLower = text.toLowerCase();

    // Check for weather-related keywords
    if (
      textLower.includes("weather") ||
      textLower.includes("temperature") ||
      textLower.includes("forecast") ||
      textLower.includes("climate")
    ) {
      return (
        this.agents.find((agent) =>
          agent.name.toLowerCase().includes("weather")
        ) || null
      );
    }

    // Check for activity-related keywords
    if (
      textLower.includes("activity") ||
      textLower.includes("recommend") ||
      textLower.includes("what should i do") ||
      textLower.includes("plan")
    ) {
      return (
        this.agents.find((agent) =>
          agent.name.toLowerCase().includes("activity")
        ) || null
      );
    }

    // Check for math-related keywords
    if (
      textLower.includes("calculate") ||
      textLower.includes("math") ||
      textLower.includes("+") ||
      textLower.includes("-") ||
      textLower.includes("*") ||
      textLower.includes("/")
    ) {
      return (
        this.agents.find((agent) =>
          agent.skills.some((skill) =>
            skill.name.toLowerCase().includes("math")
          )
        ) || null
      );
    }

    // Default to main agent
    return (
      this.agents.find((agent) =>
        agent.name.toLowerCase().includes("protocol")
      ) || null
    );
  }

  private async sendToMainAgent(text: string): Promise<A2AResponse> {
    const message: A2AMessage = {
      messageId: this.generateMessageId(),
      role: "user",
      parts: [{ kind: "text", text }],
      kind: "message",
      timestamp: Date.now(),
    };

    const response = await fetch(`${this.baseUrl}/api/a2a`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.statusText}`);
    }

    return await response.json();
  }

  private async sendToAgent(
    agent: AgentCard,
    text: string
  ): Promise<A2AResponse> {
    const message: A2AMessage = {
      messageId: this.generateMessageId(),
      role: "user",
      parts: [{ kind: "text", text }],
      kind: "message",
      timestamp: Date.now(),
    };

    // Determine the correct endpoint based on agent type
    let endpoint = `${this.baseUrl}/api/a2a`; // Default to main agent

    if (agent.name.toLowerCase().includes("weather")) {
      endpoint = `${this.baseUrl}/api/weather-agent-serverless`;
    } else if (agent.name.toLowerCase().includes("activity")) {
      endpoint = `${this.baseUrl}/api/activity-agent-serverless`;
    }

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ message }),
    });

    if (!response.ok) {
      throw new Error(`Request failed: ${response.statusText}`);
    }

    return await response.json();
  }

  getAgents(): AgentCard[] {
    return this.agents;
  }

  getMainAgent(): AgentCard | null {
    return (
      this.agents.find((agent) =>
        agent.name.toLowerCase().includes("protocol")
      ) || null
    );
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
