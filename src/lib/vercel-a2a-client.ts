import { AgentCard, A2ARequest, A2AResponse, A2AMessage } from "@/types/a2a";

export class VercelA2AClient {
  private agentUrl: string;
  private agentCard?: AgentCard;
  private baseUrl: string;

  constructor(agentUrl: string) {
    this.baseUrl = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";
    this.agentUrl = agentUrl;
  }

  async discoverAgent(): Promise<AgentCard> {
    try {
      // Map agent URLs to their serverless endpoints
      let discoveryUrl = this.agentUrl;

      if (this.agentUrl.includes("weather-agent")) {
        discoveryUrl = `${this.baseUrl}/api/weather-agent-serverless`;
      } else if (this.agentUrl.includes("activity-agent")) {
        discoveryUrl = `${this.baseUrl}/api/activity-agent-serverless`;
      } else if (
        this.agentUrl.includes("localhost:3000") ||
        this.agentUrl.includes("vercel.app")
      ) {
        discoveryUrl = `${this.baseUrl}/.well-known/agent.json`;
      }

      const response = await fetch(discoveryUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch agent card: ${response.statusText}`);
      }
      this.agentCard = await response.json();
      return this.agentCard!;
    } catch (error) {
      throw new Error(
        `Agent discovery failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async sendMessage(request: A2ARequest): Promise<A2AResponse> {
    try {
      // Map agent URLs to their serverless endpoints
      let endpoint = this.agentUrl;

      if (this.agentUrl.includes("weather-agent")) {
        endpoint = `${this.baseUrl}/api/weather-agent-serverless`;
      } else if (this.agentUrl.includes("activity-agent")) {
        endpoint = `${this.baseUrl}/api/activity-agent-serverless`;
      } else if (
        this.agentUrl.includes("localhost:3000") ||
        this.agentUrl.includes("vercel.app")
      ) {
        endpoint = `${this.baseUrl}/api/a2a`;
      }

      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(request),
      });

      if (!response.ok) {
        throw new Error(`Request failed: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      throw new Error(
        `Message sending failed: ${
          error instanceof Error ? error.message : "Unknown error"
        }`
      );
    }
  }

  async sendTextMessage(
    text: string,
    context?: Record<string, string | number | boolean>
  ): Promise<A2AResponse> {
    const message: A2AMessage = {
      messageId: this.generateMessageId(),
      role: "user",
      parts: [{ kind: "text", text }],
      kind: "message",
      timestamp: Date.now(),
    };

    return this.sendMessage({
      message,
      context,
    });
  }

  async sendDataMessage(
    data: string | number | boolean | object,
    kind: "image" | "file" | "data" = "data",
    context?: Record<string, string | number | boolean>
  ): Promise<A2AResponse> {
    const message: A2AMessage = {
      messageId: this.generateMessageId(),
      role: "user",
      parts: [{ kind, data, metadata: { timestamp: Date.now() } }],
      kind: "message",
      timestamp: Date.now(),
    };

    return this.sendMessage({
      message,
      context,
    });
  }

  getAgentCard(): AgentCard | undefined {
    return this.agentCard;
  }

  getAgentUrl(): string {
    return this.agentUrl;
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  static async fromAgentUrl(agentUrl: string): Promise<VercelA2AClient> {
    const client = new VercelA2AClient(agentUrl);
    await client.discoverAgent();
    return client;
  }
}
