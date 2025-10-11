# A2A Protocol Implementation

A Next.js implementation of the Agent-to-Agent (A2A) protocol, enabling communication between AI agents.

## Features

- **A2A Protocol Implementation**: Full implementation of the A2A protocol specification
- **Agent Discovery**: RESTful API for discovering and registering agents
- **Real-time Communication**: WebSocket support for real-time agent communication
- **Multiple Message Types**: Support for text, image, file, and data messages
- **Agent Skills**: Extensible skill system for agent capabilities
- **Interactive Demo**: Web interface to test agent communication

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── a2a/route.ts          # Main A2A protocol endpoint
│   │   └── discovery/route.ts    # Agent discovery service
│   ├── .well-known/
│   │   └── agent.json/route.ts   # Agent card endpoint
│   └── page.tsx                  # Demo interface
├── lib/
│   ├── a2a-server.ts            # A2A server implementation
│   ├── a2a-client.ts            # A2A client implementation
│   └── websocket-server.ts      # WebSocket server for real-time communication
└── types/
    └── a2a.ts                   # TypeScript type definitions
```

## Getting Started

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd a2a
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

## Usage

### Agent Card

Each agent exposes its capabilities through an agent card available at `/.well-known/agent.json`:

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
    "realTime": true
  },
  "skills": [
    {
      "id": "echo",
      "name": "Echo",
      "description": "Echoes back the user input",
      "tags": ["utility", "test"],
      "examples": ["Hello, world!", "Echo this message"]
    }
  ]
}
```

### Sending Messages

#### Using the A2A Client

```typescript
import { A2AClient } from '@/lib/a2a-client';

// Create client and discover agent
const client = new A2AClient('http://localhost:3000');
await client.discoverAgent();

// Send a text message
const response = await client.sendTextMessage('Hello, world!');
console.log(response.message.parts[0].text);
```

#### Using HTTP API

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

### Agent Discovery

Discover available agents:

```bash
curl http://localhost:3000/api/discovery
```

Filter by skill or tag:

```bash
curl "http://localhost:3000/api/discovery?skill=math&tag=utility"
```

## Available Skills

The demo agent includes several built-in skills:

1. **Echo**: Echoes back user input
2. **Capabilities**: Shows available agent capabilities  
3. **Math**: Performs basic mathematical operations

## WebSocket Support

For real-time communication, the implementation includes WebSocket support:

```typescript
import { A2AWebSocketServer } from '@/lib/websocket-server';

const wsServer = new A2AWebSocketServer(8080, a2aServer);
```

## Custom Skills

You can register custom skills with the A2A server:

```typescript
server.registerHandler('custom-skill', async (request) => {
  // Your custom skill implementation
  return {
    message: {
      messageId: 'response-id',
      role: 'assistant',
      parts: [{ kind: 'text', text: 'Custom response' }],
      kind: 'message',
      timestamp: Date.now()
    },
    status: 'success'
  };
});
```

## API Endpoints

- `GET /.well-known/agent.json` - Agent card
- `POST /api/a2a` - Send message to agent
- `GET /api/discovery` - Discover available agents
- `POST /api/discovery` - Register new agent

## Development

### Running Tests

```bash
npm run test
```

### Building for Production

```bash
npm run build
npm start
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details

## Resources

- [A2A Protocol Specification](https://a2a.plus/)
- [Next.js Documentation](https://nextjs.org/docs)
- [WebSocket API](https://developer.mozilla.org/en-US/docs/Web/API/WebSocket)