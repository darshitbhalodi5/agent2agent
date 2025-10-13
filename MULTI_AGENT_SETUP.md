# Multi-Agent A2A System Setup

This document explains how to run the A2A agents on separate ports with inter-agent communication.

## 🏗️ Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Main A2A      │    │  Weather Agent  │    │ Activity Agent  │
│   Agent         │    │                 │    │                 │
│   Port: 3000    │    │   Port: 3001    │    │   Port: 3002    │
└─────────────────┘    └─────────────────┘    └─────────────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                    ┌─────────────────┐
                    │ Discovery       │
                    │ Service         │
                    │ (Port 3000)     │
                    └─────────────────┘
```

## 🚀 Quick Start

### 1. Install Dependencies

```bash
npm install
```

### 2. Build the Project

```bash
npm run build
```

### 3. Start All Agents

```bash
npm run start:all
```

This will start:
- Main A2A Agent on port 3000
- Weather Agent on port 3001  
- Activity Agent on port 3002

### 4. Start Individual Agents

```bash
# Start only the main A2A agent
npm run dev

# Start only the weather agent
npm run start:weather

# Start only the activity agent
npm run start:activity
```

## 🧪 Testing

### Test Individual Agents

```bash
# Test main A2A agent
npm run test

# Test weather agent
npm run test:weather

# Test activity agent
npm run test:activity

# Test multi-agent system
npm run test:multi
```

### Test Inter-Agent Communication

```bash
# Test discovery across all agents
curl http://localhost:3000/api/discovery

# Test weather agent directly
curl -X POST http://localhost:3001/api/a2a \
  -H "Content-Type: application/json" \
  -d '{"message": {"messageId": "test", "role": "user", "parts": [{"kind": "text", "text": "What is the weather in London?"}], "kind": "message", "timestamp": 1234567890}}'

# Test activity agent directly
curl -X POST http://localhost:3002/api/a2a \
  -H "Content-Type: application/json" \
  -d '{"message": {"messageId": "test", "role": "user", "parts": [{"kind": "text", "text": "What should I do today in Paris?"}], "kind": "message", "timestamp": 1234567890}}'
```

## 🔗 Agent Endpoints

### Main A2A Agent (Port 3000)
- **Agent Card**: `http://localhost:3000/.well-known/agent.json`
- **A2A Endpoint**: `http://localhost:3000/api/a2a`
- **Discovery**: `http://localhost:3000/api/discovery`
- **Web Interface**: `http://localhost:3000`

### Weather Agent (Port 3001)
- **Agent Card**: `http://localhost:3001/.well-known/agent.json`
- **A2A Endpoint**: `http://localhost:3001/api/a2a`
- **Health Check**: `http://localhost:3001/health`

### Activity Agent (Port 3002)
- **Agent Card**: `http://localhost:3002/.well-known/agent.json`
- **A2A Endpoint**: `http://localhost:3002/api/a2a`
- **Health Check**: `http://localhost:3002/health`

## 🤖 Agent Capabilities

### Main A2A Agent
- **Skills**: Echo, Capabilities, Math, Weather, Activity Recommendations
- **Capabilities**: Full A2A protocol support, weather data, activity planning
- **Purpose**: Central hub for all A2A communications

### Weather Agent
- **Skills**: Weather Information, Weather Forecast, Weather Alerts
- **Capabilities**: Weather data processing, location services
- **Purpose**: Specialized weather information and forecasts

### Activity Agent
- **Skills**: Activity Recommendations, Weather-Specific Activities, Safety Tips, Activity Planning
- **Capabilities**: Recommendation engine, activity planning, weather integration
- **Purpose**: Intelligent activity suggestions based on weather

## 🔄 Inter-Agent Communication

### Discovery Service
The discovery service automatically finds agents across all ports:

```typescript
import { MultiAgentDiscovery } from './src/lib/multi-agent-discovery';

const discovery = new MultiAgentDiscovery();
const agents = await discovery.discoverAllAgents();
```

### Agent-to-Agent Communication
Agents can communicate with each other:

```typescript
import { InterAgentCommunication } from './src/lib/inter-agent-communication';

const comm = new InterAgentCommunication();

// Find best agent for a task
const agentUrl = await comm.findBestAgentForTask('weather information');

// Send message to specific agent
const response = await comm.sendMessageToAgent(agentUrl, message);

// Broadcast message to all agents
const results = await comm.broadcastMessage(message);
```

### Collaboration Workflows
Create multi-agent workflows:

```typescript
// Create weather-activity collaboration
const collaborationId = await comm.createWeatherActivityWorkflow('Paris');

// Execute the collaboration
const collaboration = await comm.executeWeatherActivityWorkflow(collaborationId, 'Paris');
```

## 📊 Monitoring

### Health Checks
Each agent provides health check endpoints:
- Main Agent: `http://localhost:3000/api/health`
- Weather Agent: `http://localhost:3001/health`
- Activity Agent: `http://localhost:3002/health`

### Agent Status
Check agent status and capabilities:
```bash
curl http://localhost:3000/api/discovery
```

## 🛠️ Development

### Adding New Agents
1. Create agent server file in `src/servers/`
2. Add agent URL to `MultiAgentDiscovery`
3. Update discovery service
4. Add startup script to `package.json`

### Customizing Agent Behavior
- Modify agent cards in `src/servers/`
- Update skill handlers in server files
- Extend inter-agent communication in `src/lib/inter-agent-communication.ts`

## 🐛 Troubleshooting

### Common Issues

1. **Port Already in Use**
   ```bash
   # Kill processes on specific ports
   lsof -ti:3000 | xargs kill -9
   lsof -ti:3001 | xargs kill -9
   lsof -ti:3002 | xargs kill -9
   ```

2. **Agent Not Responding**
   - Check if agent is running: `curl http://localhost:PORT/health`
   - Check logs for errors
   - Verify agent card endpoint

3. **Discovery Failing**
   - Ensure all agents are running
   - Check network connectivity
   - Verify agent URLs in discovery service

### Debug Mode
Enable debug logging by setting environment variable:
```bash
DEBUG=a2a:* npm run start:all
```

## 📝 API Examples

### Get Weather Information
```bash
curl -X POST http://localhost:3001/api/a2a \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "messageId": "weather_123",
      "role": "user",
      "parts": [{"kind": "text", "text": "What is the weather in Tokyo?"}],
      "kind": "message",
      "timestamp": 1234567890
    }
  }'
```

### Get Activity Recommendations
```bash
curl -X POST http://localhost:3002/api/a2a \
  -H "Content-Type: application/json" \
  -d '{
    "message": {
      "messageId": "activity_123",
      "role": "user",
      "parts": [{"kind": "text", "text": "What should I do today in New York?"}],
      "kind": "message",
      "timestamp": 1234567890
    }
  }'
```

### Discover All Agents
```bash
curl http://localhost:3000/api/discovery
```

## 🎯 Use Cases

1. **Weather-Activity Workflow**: Get weather data and activity recommendations
2. **Multi-Agent Planning**: Coordinate multiple agents for complex tasks
3. **Distributed Processing**: Spread workload across specialized agents
4. **Agent Collaboration**: Enable agents to work together on tasks

This multi-agent setup provides a robust, scalable foundation for A2A protocol implementations with real inter-agent communication capabilities.
