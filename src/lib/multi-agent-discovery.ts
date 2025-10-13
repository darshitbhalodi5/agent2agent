import { AgentCard, AgentDiscovery, A2AResponse } from '../types/a2a';

export class MultiAgentDiscovery {
  private agentUrls: string[] = [
    'http://localhost:3000',  // Main A2A agent
    'http://localhost:3001',  // Weather agent
    'http://localhost:3002'   // Activity agent
  ];

  async discoverAllAgents(): Promise<AgentCard[]> {
    const agents: AgentCard[] = [];
    
    for (const url of this.agentUrls) {
      try {
        const agentCard = await this.discoverAgent(url);
        if (agentCard) {
          agents.push(agentCard);
        }
      } catch (error) {
        console.log(`Failed to discover agent at ${url}:`, error);
        // Continue with other agents even if one fails
      }
    }
    
    return agents;
  }

  async discoverAgent(url: string): Promise<AgentCard | null> {
    try {
      const response = await fetch(`${url}/.well-known/agent.json`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
        },
        // Add timeout to prevent hanging
        signal: AbortSignal.timeout(5000)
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

  async getDiscoveryResponse(page: number = 1, limit: number = 10, skill?: string, tag?: string): Promise<AgentDiscovery> {
    const allAgents = await this.discoverAllAgents();
    
    let filteredAgents = [...allAgents];

    // Filter by skill
    if (skill) {
      filteredAgents = filteredAgents.filter(agent =>
        agent.skills.some(s => s.id === skill || s.name.toLowerCase().includes(skill.toLowerCase()))
      );
    }

    // Filter by tag
    if (tag) {
      filteredAgents = filteredAgents.filter(agent =>
        agent.skills.some(s => s.tags.includes(tag))
      );
    }

    // Pagination
    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    const paginatedAgents = filteredAgents.slice(startIndex, endIndex);

    return {
      agents: paginatedAgents,
      total: filteredAgents.length,
      nextPage: endIndex < filteredAgents.length ? `?page=${page + 1}&limit=${limit}` : undefined
    };
  }

  async sendMessageToAgent(agentUrl: string, message: unknown): Promise<A2AResponse> {
    try {
      const response = await fetch(`${agentUrl}/api/a2a`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(message),
        signal: AbortSignal.timeout(10000) // 10 second timeout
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
      if (agent.skills.some(skill => skill.id === skillId)) {
        return agent;
      }
    }
    
    return null;
  }

  async findAgentsByTag(tag: string): Promise<AgentCard[]> {
    const agents = await this.discoverAllAgents();
    
    return agents.filter(agent =>
      agent.skills.some(skill => skill.tags.includes(tag))
    );
  }

  getAgentUrls(): string[] {
    return [...this.agentUrls];
  }

  addAgentUrl(url: string): void {
    if (!this.agentUrls.includes(url)) {
      this.agentUrls.push(url);
    }
  }

  removeAgentUrl(url: string): void {
    const index = this.agentUrls.indexOf(url);
    if (index > -1) {
      this.agentUrls.splice(index, 1);
    }
  }
}
