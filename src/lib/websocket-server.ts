import { WebSocketServer, WebSocket } from 'ws';
import { A2AServer } from './a2a-server';
import { A2ARequest, A2AEvent } from '@/types/a2a';

export class A2AWebSocketServer {
  private wss: WebSocketServer;
  private a2aServer: A2AServer;
  private connections: Map<string, WebSocket> = new Map();

  constructor(port: number, a2aServer: A2AServer) {
    this.a2aServer = a2aServer;
    this.wss = new WebSocketServer({ port });
    this.setupWebSocketHandlers();
  }

  private setupWebSocketHandlers() {
    this.wss.on('connection', (ws) => {
      const agentId = this.generateAgentId();
      this.connections.set(agentId, ws);
      this.a2aServer.addConnection(agentId, ws);

      console.log(`Agent ${agentId} connected`);

      ws.on('message', async (data) => {
        try {
          const request: A2ARequest = JSON.parse(data.toString());
          const response = await this.a2aServer.handleRequest(request);
          
          // Send response back to the same connection
          ws.send(JSON.stringify(response));
        } catch (error) {
          const errorResponse = {
            message: {
              messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
              role: 'assistant',
              parts: [{ kind: 'text', text: 'Error processing message' }],
              kind: 'message',
              timestamp: Date.now()
            },
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error'
          };
          ws.send(JSON.stringify(errorResponse));
        }
      });

      ws.on('close', () => {
        console.log(`Agent ${agentId} disconnected`);
        this.connections.delete(agentId);
        this.a2aServer.removeConnection(agentId);
      });

      ws.on('error', (error) => {
        console.error(`WebSocket error for agent ${agentId}:`, error);
        this.connections.delete(agentId);
        this.a2aServer.removeConnection(agentId);
      });

      // Send welcome message
      const welcomeEvent: A2AEvent = {
        type: 'connection',
        data: { message: 'Connected to A2A WebSocket server' },
        timestamp: Date.now(),
        agentId
      };
      ws.send(JSON.stringify(welcomeEvent));
    });
  }

  private generateAgentId(): string {
    return `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  broadcast(event: A2AEvent) {
    const message = JSON.stringify(event);
    this.connections.forEach((ws) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(message);
      }
    });
  }

  sendToAgent(agentId: string, event: A2AEvent) {
    const ws = this.connections.get(agentId);
    if (ws && ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify(event));
    }
  }

  getConnections(): Map<string, WebSocket> {
    return this.connections;
  }

  close() {
    this.wss.close();
  }
}
