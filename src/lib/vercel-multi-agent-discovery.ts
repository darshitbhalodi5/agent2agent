import { AgentCard, AgentDiscovery, A2AResponse } from "../types/a2a";

export class VercelMultiAgentDiscovery {
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.VERCEL_URL
      ? `https://${process.env.VERCEL_URL}`
      : "http://localhost:3000";
  }

  async discoverAllAgents(): Promise<AgentCard[]> {
    const agents: AgentCard[] = [];

    // Main A2A agent
    try {
      const mainAgent = await this.discoverAgent(
        `${this.baseUrl}/.well-known/agent.json`
      );
      if (mainAgent) {
        agents.push(mainAgent);
      }
    } catch (error) {
      console.log("Failed to discover main agent:", error);
    }

    // Weather agent (serverless)
    try {
      const weatherAgent = await this.discoverAgent(
        `${this.baseUrl}/api/weather-agent-serverless`
      );
      if (weatherAgent) {
        agents.push(weatherAgent);
      }
    } catch (error) {
      console.log("Failed to discover weather agent:", error);
    }

    // Activity agent (serverless)
    try {
      const activityAgent = await this.discoverAgent(
        `${this.baseUrl}/api/activity-agent-serverless`
      );
      if (activityAgent) {
        agents.push(activityAgent);
      }
    } catch (error) {
      console.log("Failed to discover activity agent:", error);
    }

    return agents;
  }

  async discoverAgent(url: string): Promise<AgentCard | null> {
    try {
      const response = await fetch(url, {
        method: "GET",
        headers: {
          Accept: "application/json",
        },
        signal: AbortSignal.timeout(5000),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const agentCard = await response.json();
      return agentCard;
    } catch (error) {
      console.error(`Error discovering agent at ${url}:`, error);
      return null;
    }
  }

  async getDiscoveryResponse(
    page: number = 1,
    limit: number = 10,
    skill?: string,
    tag?: string
  ): Promise<AgentDiscovery> {
    const allAgents = await this.discoverAllAgents();

    let filteredAgents = [...allAgents];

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

    return {
      agents: paginatedAgents,
      total: filteredAgents.length,
      nextPage:
        endIndex < filteredAgents.length
          ? `?page=${page + 1}&limit=${limit}`
          : undefined,
    };
  }

  async sendMessageToAgent(
    agentUrl: string,
    message: unknown
  ): Promise<A2AResponse> {
    try {
      const response = await fetch(agentUrl, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(10000), // 10 second timeout
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`Error sending message to agent at ${agentUrl}:`, error);
      throw error;
    }
  }

  async findAgentBySkill(skillId: string): Promise<AgentCard | null> {
    const agents = await this.discoverAllAgents();

    for (const agent of agents) {
      if (agent.skills.some((skill) => skill.id === skillId)) {
        return agent;
      }
    }

    return null;
  }

  async findAgentsByTag(tag: string): Promise<AgentCard[]> {
    const agents = await this.discoverAllAgents();

    return agents.filter((agent) =>
      agent.skills.some((skill) => skill.tags.includes(tag))
    );
  }

  getAgentUrls(): string[] {
    return [
      `${this.baseUrl}/.well-known/agent.json`,
      `${this.baseUrl}/api/weather-agent-serverless`,
      `${this.baseUrl}/api/activity-agent-serverless`,
    ];
  }
}
