import { AgentCard, A2ARequest, A2AResponse, A2AMessage } from '@/types/a2a';

export class A2AServer {
  private agentCard: AgentCard;
  private connections: Map<string, unknown> = new Map();
  private messageHandlers: Map<string, (request: A2ARequest) => Promise<A2AResponse>> = new Map();

  constructor(agentCard: AgentCard) {
    this.agentCard = agentCard;
    this.setupDefaultHandlers();
  }

  private setupDefaultHandlers() {
    // Default echo handler
    this.registerHandler('echo', async (request: A2ARequest) => {
      const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
      return {
        message: {
          messageId: this.generateMessageId(),
          role: 'assistant',
          parts: [{ kind: 'text', text: `Echo: ${text}` }],
          kind: 'message',
          timestamp: Date.now()
        },
        status: 'success'
      };
    });

    // Default capabilities handler
    this.registerHandler('capabilities', async () => {
      return {
        message: {
          messageId: this.generateMessageId(),
          role: 'assistant',
          parts: [{ 
            kind: 'text', 
            text: `Available capabilities: ${this.agentCard.skills.map(s => s.name).join(', ')}` 
          }],
          kind: 'message',
          timestamp: Date.now()
        },
        status: 'success'
      };
    });
  }

  registerHandler(skillId: string, handler: (request: A2ARequest) => Promise<A2AResponse>) {
    this.messageHandlers.set(skillId, handler);
  }

  async handleRequest(request: A2ARequest): Promise<A2AResponse> {
    try {
      // Extract skill from message or context
      const skillId = (typeof request.context?.skillId === 'string' ? request.context.skillId : null) || this.extractSkillFromMessage(request.message);
      
      const handler = this.messageHandlers.get(skillId);
      if (!handler) {
        return {
          message: {
            messageId: this.generateMessageId(),
            role: 'assistant',
            parts: [{ kind: 'text', text: `Unknown skill: ${skillId}` }],
            kind: 'message',
            timestamp: Date.now()
          },
          status: 'error',
          error: `Skill '${skillId}' not found`
        };
      }

      return await handler(request);
    } catch (error) {
      return {
        message: {
          messageId: this.generateMessageId(),
          role: 'assistant',
          parts: [{ kind: 'text', text: 'An error occurred processing your request' }],
          kind: 'message',
          timestamp: Date.now()
        },
        status: 'error',
        error: error instanceof Error ? error.message : 'Unknown error'
      };
    }
  }

  private extractSkillFromMessage(message: A2AMessage): string {
    const text = message.parts.find(p => p.kind === 'text')?.text?.toLowerCase() || '';
    
    // Enhanced keyword matching for skill detection
    if (text.includes('echo') || text.includes('repeat')) return 'echo';
    if (text.includes('capabilities') || text.includes('skills') || text.includes('help') || 
        text.includes('what can you do') || text.includes('show capabilities') || 
        text.includes('what do you do') || text.includes('abilities')) return 'capabilities';
    if (text.includes('calculate') || text.includes('math') || text.includes('+') || 
        text.includes('-') || text.includes('*') || text.includes('/') || 
        text.includes('=') || /\d+\s*[+\-*/]\s*\d+/.test(text)) return 'math';
    
    return 'echo'; // default fallback
  }

  private generateMessageId(): string {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  getAgentCard(): AgentCard {
    return this.agentCard;
  }

  getConnections(): Map<string, unknown> {
    return this.connections;
  }

  addConnection(agentId: string, connection: unknown) {
    this.connections.set(agentId, connection);
  }

  removeConnection(agentId: string) {
    this.connections.delete(agentId);
  }
}
