import { NextRequest, NextResponse } from 'next/server';
import { AgentDiscovery } from '@/types/a2a';

// Mock agent registry - in a real implementation, this would be a database
const registeredAgents = [
  {
    name: 'A2A Protocol Agent',
    description: 'A sample agent implementing the A2A protocol',
    url: process.env.NEXT_PUBLIC_BASE_URL || 'http://localhost:3000',
    version: '1.0.0',
    protocolVersion: '0.3.0',
    capabilities: {
      messaging: true,
      fileHandling: true,
      realTime: true
    },
    defaultInputModes: ['text/plain', 'application/json'],
    defaultOutputModes: ['text/plain', 'application/json'],
    skills: [
      {
        id: 'echo',
        name: 'Echo',
        description: 'Echoes back the user input',
        tags: ['utility', 'test'],
        examples: ['Hello, world!', 'Echo this message']
      },
      {
        id: 'capabilities',
        name: 'Capabilities',
        description: 'Shows available agent capabilities',
        tags: ['utility', 'info'],
        examples: ['What can you do?', 'Show capabilities']
      },
      {
        id: 'math',
        name: 'Math Calculator',
        description: 'Performs basic mathematical operations',
        tags: ['utility', 'math'],
        examples: ['Calculate 2 + 2', 'What is 10 * 5?']
      }
    ],
    metadata: {
      author: 'A2A Protocol Implementation',
      created: new Date().toISOString()
    }
  }
];

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = parseInt(searchParams.get('page') || '1');
  const limit = parseInt(searchParams.get('limit') || '10');
  const skill = searchParams.get('skill');
  const tag = searchParams.get('tag');

  let filteredAgents = [...registeredAgents];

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

  const response: AgentDiscovery = {
    agents: paginatedAgents,
    total: filteredAgents.length,
    nextPage: endIndex < filteredAgents.length ? `?page=${page + 1}&limit=${limit}` : undefined
  };

  return NextResponse.json(response, {
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  });
}

export async function POST(request: NextRequest) {
  try {
    await request.json();
    
    // In a real implementation, you would validate and store the agent data
    // For now, we'll just return a success response
    return NextResponse.json({
      success: true,
      message: 'Agent registered successfully',
      agentId: `agent_${Date.now()}`
    });
  } catch {
    return NextResponse.json(
      { success: false, error: 'Invalid agent data' },
      { status: 400 }
    );
  }
}
