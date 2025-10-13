import { A2ARequest, A2AResponse, AgentCard } from '../types/a2a';
import { MultiAgentDiscovery } from './multi-agent-discovery';

export interface AgentMessage {
  fromAgent: string;
  toAgent: string;
  message: A2ARequest;
  timestamp: number;
  messageId: string;
}

export interface AgentCollaboration {
  agents: string[];
  task: string;
  status: 'pending' | 'in_progress' | 'completed' | 'failed';
  results: Map<string, A2AResponse>;
  startTime: number;
  endTime?: number;
}

export class InterAgentCommunication {
  private discovery: MultiAgentDiscovery;
  private activeCollaborations: Map<string, AgentCollaboration> = new Map();

  constructor() {
    this.discovery = new MultiAgentDiscovery();
  }

  async sendMessageToAgent(agentUrl: string, message: A2ARequest): Promise<A2AResponse> {
    try {
      const response = await this.discovery.sendMessageToAgent(agentUrl, message);
      return response;
    } catch (error) {
      throw new Error(`Failed to send message to agent at ${agentUrl}: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async broadcastMessage(message: A2ARequest, excludeAgents: string[] = []): Promise<Map<string, A2AResponse>> {
    const results = new Map<string, A2AResponse>();
    const agentUrls = this.discovery.getAgentUrls().filter(url => !excludeAgents.includes(url));

    const promises = agentUrls.map(async (url) => {
      try {
        const response = await this.sendMessageToAgent(url, message);
        results.set(url, response);
      } catch (error) {
        console.error(`Failed to send message to agent at ${url}:`, error);
        // Add error response to results
        results.set(url, {
          message: {
            messageId: `error_${Date.now()}`,
            role: 'assistant',
            parts: [{ 
              kind: 'text', 
              text: `Error communicating with agent: ${error instanceof Error ? error.message : 'Unknown error'}` 
            }],
            kind: 'message',
            timestamp: Date.now()
          },
          status: 'error',
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    });

    await Promise.allSettled(promises);
    return results;
  }

  async findBestAgentForTask(task: string, skillId?: string): Promise<string | null> {
    try {
      const agents = await this.discovery.discoverAllAgents();
      
      if (skillId) {
        // Find agent with specific skill
        const agent = agents.find(agent => 
          agent.skills.some(skill => skill.id === skillId)
        );
        return agent ? agent.url : null;
      }

      // Find best agent based on task keywords
      const taskLower = task.toLowerCase();
      let bestAgent: AgentCard | null = null;
      let bestScore = 0;

      for (const agent of agents) {
        let score = 0;
        
        // Check skills for relevance
        for (const skill of agent.skills) {
          if (taskLower.includes(skill.name.toLowerCase()) || 
              skill.tags.some(tag => taskLower.includes(tag.toLowerCase()))) {
            score += 2;
          }
        }

        // Check capabilities
        if (taskLower.includes('weather') && agent.capabilities.weatherData) {
          score += 3;
        }
        if (taskLower.includes('activity') && agent.capabilities.recommendationEngine) {
          score += 3;
        }
        if (taskLower.includes('plan') && agent.capabilities.activityPlanning) {
          score += 2;
        }

        if (score > bestScore) {
          bestScore = score;
          bestAgent = agent;
        }
      }

      return bestAgent ? bestAgent.url : null;
    } catch (error) {
      console.error('Error finding best agent for task:', error);
      return null;
    }
  }

  async createCollaboration(agents: string[], task: string): Promise<string> {
    const collaborationId = `collab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const collaboration: AgentCollaboration = {
      agents,
      task,
      status: 'pending',
      results: new Map(),
      startTime: Date.now()
    };

    this.activeCollaborations.set(collaborationId, collaboration);
    return collaborationId;
  }

  async executeCollaboration(collaborationId: string, message: A2ARequest): Promise<AgentCollaboration> {
    const collaboration = this.activeCollaborations.get(collaborationId);
    if (!collaboration) {
      throw new Error(`Collaboration ${collaborationId} not found`);
    }

    collaboration.status = 'in_progress';

    try {
      // Send message to all agents in collaboration
      const promises = collaboration.agents.map(async (agentUrl) => {
        try {
          const response = await this.sendMessageToAgent(agentUrl, message);
          collaboration.results.set(agentUrl, response);
        } catch (error) {
          console.error(`Error in collaboration for agent ${agentUrl}:`, error);
          collaboration.results.set(agentUrl, {
            message: {
              messageId: `error_${Date.now()}`,
              role: 'assistant',
              parts: [{ 
                kind: 'text', 
                text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` 
              }],
              kind: 'message',
              timestamp: Date.now()
            },
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error'
          });
        }
      });

      await Promise.allSettled(promises);
      
      collaboration.status = 'completed';
      collaboration.endTime = Date.now();
    } catch (error) {
      collaboration.status = 'failed';
      collaboration.endTime = Date.now();
      throw error;
    }

    return collaboration;
  }

  async getCollaboration(collaborationId: string): Promise<AgentCollaboration | null> {
    return this.activeCollaborations.get(collaborationId) || null;
  }

  async createWeatherActivityWorkflow(location: string): Promise<string> {
    // Create a collaboration between weather and activity agents
    const agents = [
      'http://localhost:3001', // Weather agent
      'http://localhost:3002'  // Activity agent
    ];

    const collaborationId = await this.createCollaboration(agents, `Get weather and activity recommendations for ${location}`);
    return collaborationId;
  }

  async executeWeatherActivityWorkflow(collaborationId: string, location: string): Promise<AgentCollaboration> {
    // First, get weather data
    const weatherMessage: A2ARequest = {
      message: {
        messageId: `weather_${Date.now()}`,
        role: 'user',
        parts: [{ kind: 'text', text: `What is the weather in ${location}?` }],
        kind: 'message',
        timestamp: Date.now()
      }
    };

    const collaboration = await this.executeCollaboration(collaborationId, weatherMessage);
    return collaboration;
  }

  async getActiveCollaborations(): Promise<AgentCollaboration[]> {
    return Array.from(this.activeCollaborations.values());
  }

  async cleanupCompletedCollaborations(): Promise<void> {
    const now = Date.now();
    const maxAge = 30 * 60 * 1000; // 30 minutes

    for (const [id, collaboration] of this.activeCollaborations.entries()) {
      if (collaboration.endTime && (now - collaboration.endTime) > maxAge) {
        this.activeCollaborations.delete(id);
      }
    }
  }
}
