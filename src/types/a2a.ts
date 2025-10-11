// A2A Protocol Types
export interface AgentCard {
  name: string;
  description: string;
  url: string;
  version: string;
  protocolVersion: string;
  capabilities: Record<string, boolean | string | number>;
  defaultInputModes: string[];
  defaultOutputModes: string[];
  skills: AgentSkill[];
  metadata?: Record<string, string | number | boolean>;
}

export interface AgentSkill {
  id: string;
  name: string;
  description: string;
  tags: string[];
  examples: string[];
  inputSchema?: Record<string, string | number | boolean | object>;
  outputSchema?: Record<string, string | number | boolean | object>;
}

export interface A2AMessage {
  messageId: string;
  role: 'user' | 'assistant' | 'system';
  parts: MessagePart[];
  kind: 'message';
  timestamp?: number;
  metadata?: Record<string, string | number | boolean>;
}

export interface MessagePart {
  kind: 'text' | 'image' | 'file' | 'data';
  text?: string;
  imageUrl?: string;
  fileUrl?: string;
  data?: string | number | boolean | object;
  metadata?: Record<string, string | number | boolean>;
}

export interface A2ARequest {
  message: A2AMessage;
  context?: Record<string, string | number | boolean>;
  sessionId?: string;
  agentId?: string;
}

export interface A2AResponse {
  message: A2AMessage;
  status: 'success' | 'error' | 'partial';
  error?: string;
  metadata?: Record<string, string | number | boolean>;
}

export interface AgentDiscovery {
  agents: AgentCard[];
  total: number;
  nextPage?: string;
}

export interface A2AConnection {
  agentId: string;
  status: 'connected' | 'disconnected' | 'connecting';
  lastSeen: number;
  capabilities: string[];
}

export interface A2AEvent {
  type: 'message' | 'connection' | 'disconnection' | 'error';
  data: string | number | boolean | object;
  timestamp: number;
  agentId: string;
}
