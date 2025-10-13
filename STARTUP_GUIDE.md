# 🚀 A2A Multi-Agent System Startup Guide

## 📋 Overview

This system consists of **3 interconnected agents** that work together to provide weather information and activity recommendations:

- **Main A2A Agent** (Port 3000): Next.js UI and orchestration
- **Weather Agent** (Port 3001): Express server for weather data
- **Activity Agent** (Port 3002): Express server for activity recommendations

## 🛠️ Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- All dependencies installed (`npm install`)

## 🚀 Quick Start (Recommended)

### Option 1: Start All Services at Once
```bash
npm run start:all
```

This command runs all three services concurrently and is the easiest way to get started.

### Option 2: Start Services Individually

**Terminal 1 - Main Next.js App:**
```bash
npm run dev
```

**Terminal 2 - Weather Agent:**
```bash
npm run start:weather
```

**Terminal 3 - Activity Agent:**
```bash
npm run start:activity
```

## 🧪 Testing the System

### 1. UI Testing
1. Open your browser and navigate to `http://localhost:3000`
2. The UI will automatically connect to the main agent
3. Use the example command buttons or type your own messages
4. Check the agent information panel to see available capabilities

### 2. Command Line Testing

**Test Individual Agents:**
```bash
# Test weather agent
npm run test:weather

# Test activity agent  
npm run test:activity

# Test multi-agent system
npm run test:multi

# Test main agent
npm run test
```

### 3. API Testing

**Test Agent Discovery:**
```bash
curl http://localhost:3000/api/discovery
```

**Test Weather Agent:**
```bash
curl -X POST http://localhost:3001/api/a2a \
  -H "Content-Type: application/json" \
  -d '{"message":{"messageId":"test","role":"user","parts":[{"kind":"text","text":"What is the weather in New York?"}],"kind":"message","timestamp":1234567890}}'
```

**Test Activity Agent:**
```bash
curl -X POST http://localhost:3002/api/a2a \
  -H "Content-Type: application/json" \
  -d '{"message":{"messageId":"test","role":"user","parts":[{"kind":"text","text":"What should I do today in Paris?"}],"kind":"message","timestamp":1234567890}}'
```

## 🎯 Example Commands to Try

### Basic Commands
- "Hello, world!"
- "What can you do?"
- "Show capabilities"

### Math Operations
- "Calculate 2 + 2"
- "What is 10 * 5?"
- "Calculate 100 / 4"

### Weather Information
- "What is the weather in New York?"
- "Temperature in London"
- "Forecast for Tokyo"
- "Weather alerts for Miami"

### Activity Recommendations
- "What should I do today in Paris?"
- "Suggest activities for London"
- "What to do when it's raining?"
- "Plan my day in Tokyo"

### Weather-Specific Activities
- "Activities for sunny weather"
- "What to do in cold weather?"
- "Indoor activities for bad weather"
- "Is it safe to go outside?"

### Multi-Agent Features
- "Get weather and activities for New York"
- "What should I do this weekend in London?"
- "Plan activities for tomorrow in Paris"
- "Weather safety tips for today"

## 🔧 Troubleshooting

### Common Issues

**1. Port Already in Use**
```bash
# Kill processes on specific ports
npx kill-port 3000 3001 3002
```

**2. Agents Not Connecting**
- Check that all services are running
- Verify ports are not blocked
- Check console logs for errors

**3. Weather Data Not Working**
- The system uses mock data by default
- For real weather data, configure OpenWeatherMap API key

**4. Build Errors**
```bash
# Clean and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Health Checks

**Check if services are running:**
```bash
# Main app
curl http://localhost:3000/api/a2a

# Weather agent
curl http://localhost:3001/health

# Activity agent
curl http://localhost:3002/health
```

## 📊 System Architecture

```
┌─────────────────┐    ┌─────────────────┐    ┌─────────────────┐
│   Main Agent    │    │ Weather Agent   │    │ Activity Agent  │
│   (Port 3000)   │◄──►│   (Port 3001)   │◄──►│   (Port 3002)   │
│                 │    │                 │    │                 │
│ • Next.js UI    │    │ • Weather Data  │    │ • Activity Recs │
│ • Orchestration │    │ • Forecasts     │    │ • Planning      │
│ • Discovery     │    │ • Alerts        │    │ • Safety Tips   │
└─────────────────┘    └─────────────────┘    └─────────────────┘
```

## 🔄 Agent Communication Flow

1. **User Input** → Main Agent (UI)
2. **Skill Detection** → Determines which agent can handle the request
3. **Agent Selection** → Routes to appropriate specialized agent
4. **Inter-Agent Communication** → Agents can collaborate on complex requests
5. **Response Aggregation** → Main agent combines responses if needed
6. **UI Display** → User sees formatted response

## 📝 Development Notes

- All agents implement the A2A protocol
- Agents expose their capabilities via `/.well-known/agent.json`
- Inter-agent communication uses HTTP POST to `/api/a2a`
- Discovery service aggregates all available agents
- Weather and Activity agents can collaborate on requests

## 🎉 Success Indicators

You'll know the system is working correctly when:
- All three services start without errors
- UI shows "Connected" status
- Example commands return appropriate responses
- Agent information panel displays capabilities
- Multi-agent features work (weather + activities)

Happy testing! 🚀
