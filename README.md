# A2A Multi-Agent System

A Next.js implementation of the Agent-to-Agent (A2A) protocol with a complete multi-agent system featuring weather intelligence, activity recommendations, and intelligent message routing.

## Features

- **🤖 Multi-Agent Architecture**: Weather, Activity, and Main agents working together
- **🌐 Vercel Production Ready**: Full serverless deployment with intelligent routing
- **🌤️ Weather Intelligence**: Real-time weather data for any city worldwide
- **🎯 Activity Recommendations**: Weather-based activity suggestions and planning
- **🧠 Smart Message Routing**: Automatic routing to appropriate specialized agents
- **🔍 Agent Discovery**: RESTful API for discovering and registering agents
- **💬 Interactive Chat UI**: Modern web interface with comprehensive example commands
- **⚡ Real-time Communication**: WebSocket support for real-time agent communication
- **🔧 Extensible Skills**: Customizable skill system for agent capabilities

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── a2a/route.ts                    # Main A2A protocol endpoint
│   │   ├── discovery/route.ts              # Agent discovery service
│   │   ├── weather-agent/route.ts          # Weather agent (local)
│   │   ├── activity-agent/route.ts         # Activity agent (local)
│   │   ├── weather-agent-serverless/route.ts    # Weather agent (Vercel)
│   │   └── activity-agent-serverless/route.ts   # Activity agent (Vercel)
│   ├── .well-known/
│   │   ├── agent.json/route.ts             # Main agent card
│   │   ├── weather-agent.json/route.ts     # Weather agent card
│   │   └── activity-agent.json/route.ts    # Activity agent card
│   └── page.tsx                            # Multi-agent chat interface
├── lib/
│   ├── a2a-server.ts                       # A2A server implementation
│   ├── a2a-client.ts                       # A2A client implementation
│   ├── vercel-a2a-client.ts                # Vercel-compatible client
│   ├── vercel-multi-agent-client.ts        # Multi-agent client for Vercel
│   ├── vercel-multi-agent-discovery.ts     # Vercel agent discovery
│   ├── multi-agent-discovery.ts            # Local agent discovery
│   ├── weather-service.ts                  # Weather data service
│   ├── activity-service.ts                 # Activity recommendation service
├── servers/
│   ├── weather-server.ts                   # Weather agent server
│   └── activity-server.ts                  # Activity agent server
└── types/
    └── a2a.ts                              # TypeScript type definitions
```

## Getting Started

### Prerequisites

- Node.js 18+
- npm or yarn
- Vercel CLI (for production deployment)

### Local Development

1. Clone the repository:

```bash
git clone <repository-url>
cd a2a
```

2. Install dependencies:

```bash
npm install
```

3. **Option A: Start All Services (Recommended)**

```bash
npm run start:all
```

4. **Option B: Start Services Individually**

```bash
# Terminal 1 - Main Next.js app
npm run dev

# Terminal 2 - Weather agent
npm run start:weather

# Terminal 3 - Activity agent
npm run start:activity
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

### Production Deployment (Vercel)

1. **One-Click Deployment:**

```bash
./deploy.sh
```

2. **Manual Deployment:**

```bash
# Install Vercel CLI
npm install -g vercel

# Deploy to Vercel
vercel --prod
```

3. **Set Environment Variable:**

   - Go to Vercel Dashboard → Settings → Environment Variables

## Usage

### Multi-Agent System

The system consists of three specialized agents:

1. **Main A2A Agent** (`localhost:3000` / Vercel)

   - Handles general queries, math, echo, capabilities
   - Orchestrates multi-agent communication
   - Provides fallback for unknown queries

2. **Weather Agent** (`localhost:3001` / `/api/weather-agent-serverless`)

   - Weather information for any city worldwide
   - Weather forecasts and alerts
   - Real-time weather data

3. **Activity Agent** (`localhost:3002` / `/api/activity-agent-serverless`)
   - Activity recommendations based on weather and location
   - Weather-specific activity suggestions
   - Safety tips and planning

### Smart Message Routing

The system automatically routes messages to the appropriate agent:

- **Weather queries** → Weather Agent
- **Activity requests** → Activity Agent
- **Math/echo** → Main Agent
- **Unknown queries** → Main Agent (fallback)

### Agent Cards

Each agent exposes its capabilities through agent cards:

**Main Agent** (`/.well-known/agent.json`):

```json
{
  "name": "A2A Protocol Agent",
  "description": "A sample agent implementing the A2A protocol",
  "url": "http://localhost:3000",
  "version": "1.0.0",
  "protocolVersion": "0.3.0",
  "capabilities": {
    "messaging": true,
    "fileHandling": true,
    "realTime": true,
    "weatherData": true,
    "locationServices": true,
    "recommendationEngine": true,
    "activityPlanning": true
  },
  "skills": [
    {
      "id": "echo",
      "name": "Echo",
      "description": "Echoes back the user input",
      "tags": ["utility", "test"],
      "examples": ["Hello, world!", "Echo this message"]
    },
    {
      "id": "math",
      "name": "Math Calculator",
      "description": "Performs basic mathematical operations",
      "tags": ["utility", "math"],
      "examples": ["Calculate 2 + 2", "What is 10 * 5?"]
    }
  ]
}
```

**Weather Agent** (`/api/weather-agent-serverless`):

```json
{
  "name": "Weather Agent (Serverless)",
  "description": "A specialized agent that provides weather information for any city worldwide",
  "url": "https://your-project.vercel.app",
  "skills": [
    {
      "id": "weather",
      "name": "Weather Information",
      "description": "Get current weather conditions for any city",
      "tags": ["weather", "data", "location", "temperature"],
      "examples": [
        "What is the weather in New York?",
        "Weather in London",
        "Temperature in Paris"
      ]
    }
  ]
}
```

### Sending Messages

#### Using the Multi-Agent Client (Production)

```typescript
import { VercelMultiAgentClient } from "@/lib/vercel-multi-agent-client";

// Initialize multi-agent client
const client = new VercelMultiAgentClient();
await client.initialize();

// Send messages - automatically routed to appropriate agent
const weatherResponse = await client.sendMessage(
  "What is the weather in Tokyo?"
);
const activityResponse = await client.sendMessage("What should I do in Paris?");
const mathResponse = await client.sendMessage("Calculate 2 + 2");
```

#### Using Individual A2A Clients

```typescript
import { A2AClient } from "@/lib/a2a-client";

// Main agent
const mainClient = new A2AClient("http://localhost:3000");
await mainClient.discoverAgent();
const response = await mainClient.sendTextMessage("Hello, world!");

// Weather agent (local)
const weatherClient = new A2AClient("http://localhost:3001");
await weatherClient.discoverAgent();
const weatherResponse = await weatherClient.sendTextMessage(
  "Weather in New York"
);
```

#### Using HTTP API

**Main Agent:**

```bash
curl -X POST http://localhost:3000/api/a2a \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "messageId": "msg_123",
      "role": "user",
      "parts": [{"kind": "text", "text": "Hello, world!"}],
      "kind": "message",
      "timestamp": 1234567890
    }
  }'
```

**Weather Agent (Vercel):**

```bash
curl -X POST https://your-project.vercel.app/api/weather-agent-serverless \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "messageId": "msg_123",
      "role": "user",
      "parts": [{"kind": "text", "text": "What is the weather in Tokyo?"}],
      "kind": "message",
      "timestamp": 1234567890
    }
  }'
```

**Activity Agent (Vercel):**

```bash
curl -X POST https://your-project.vercel.app/api/activity-agent-serverless \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "messageId": "msg_123",
      "role": "user",
      "parts": [{"kind": "text", "text": "What should I do in London?"}],
      "kind": "message",
      "timestamp": 1234567890
    }
  }'
```

### Agent Discovery

**Local Development:**

```bash
curl http://localhost:3000/api/discovery
```

**Production (Vercel):**

```bash
curl https://your-project.vercel.app/api/discovery
```

**Filter by skill or tag:**

```bash
curl "https://your-project.vercel.app/api/discovery?skill=weather&tag=location"
```

## Available Skills

### Main A2A Agent

1. **Echo**: Echoes back user input
2. **Capabilities**: Shows available agent capabilities
3. **Math**: Performs basic mathematical operations
4. **Agent Discovery**: Lists all available agents
5. **Multi-Agent Coordination**: Orchestrates communication between agents

### Weather Agent

1. **Weather Information**: Current weather for any city
2. **Weather Forecasts**: Extended weather predictions
3. **Weather Alerts**: Safety warnings and advisories
4. **Location Services**: City-based weather queries

### Activity Agent

1. **Activity Recommendations**: Weather-based activity suggestions
2. **Location Planning**: City-specific activity recommendations
3. **Weather Adaptation**: Activities suited to current conditions
4. **Safety Tips**: Weather-appropriate safety advice

## Custom Skills

You can register custom skills with the A2A server:

```typescript
server.registerHandler("custom-skill", async (request) => {
  // Your custom skill implementation
  return {
    message: {
      messageId: "response-id",
      role: "assistant",
      parts: [{ kind: "text", text: "Custom response" }],
      kind: "message",
      timestamp: Date.now(),
    },
    status: "success",
  };
});
```

## API Endpoints

### Main A2A Agent

- `GET /.well-known/agent.json` - Main agent card
- `POST /api/a2a` - Send message to main agent
- `GET /api/discovery` - Discover available agents
- `POST /api/discovery` - Register new agent

### Weather Agent

- `GET /api/weather-agent-serverless` - Weather agent card (Vercel)
- `POST /api/weather-agent-serverless` - Send weather queries (Vercel)
- `GET /.well-known/weather-agent.json` - Weather agent card (local)

### Activity Agent

- `GET /api/activity-agent-serverless` - Activity agent card (Vercel)
- `POST /api/activity-agent-serverless` - Send activity queries (Vercel)
- `GET /.well-known/activity-agent.json` - Activity agent card (local)

### Local Development Endpoints

- `GET http://localhost:3001/.well-known/agent.json` - Weather agent (local)
- `POST http://localhost:3001/api/a2a` - Weather agent communication (local)
- `GET http://localhost:3002/.well-known/agent.json` - Activity agent (local)
- `POST http://localhost:3002/api/a2a` - Activity agent communication (local)

## Development

### Available Scripts

```bash
# Development
npm run dev                    # Start Next.js development server
npm run start:weather          # Start weather agent (local)
npm run start:activity         # Start activity agent (local)
npm run start:all              # Start all services concurrently

# Production
npm run build                  # Build for production
npm run start                  # Start production server
```

## Demo Examples

### Weather Queries

- "What is the weather in New York?"
- "Weather forecast for London"
- "Temperature in Tokyo"
- "Is it raining in Paris?"

### Activity Recommendations

- "What should I do in London today?"
- "Activities for a sunny day in Tokyo"
- "What to do in Paris when it's raining?"
- "Plan activities for New York"

### Multi-Agent Collaboration

- "Get weather and activities for London"
- "What's the weather in Tokyo and what should I do there?"
- "Plan my day in Paris"

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Multi-Agent System                       │
├─────────────────────────────────────────────────────────────┤
│  Main A2A Agent (Orchestrator)                              │
│  ├── Message Routing                                        │
│  ├── Agent Discovery                                        │
│  ├── Fallback Handling                                      │
│  └── Multi-Agent Coordination                               │
├─────────────────────────────────────────────────────────────┤
│  Specialized Agents                                         │
│  ├── Weather Agent                                          │
│  │   ├── Weather Data                                       │
│  │   ├── Location Services                                  │
│  │   └── Weather Alerts                                     │
│  └── Activity Agent                                         │
│      ├── Activity Recommendations                           │
│      ├── Weather Adaptation                                 │
│      └── Safety Tips                                        │
└─────────────────────────────────────────────────────────────┘
```
