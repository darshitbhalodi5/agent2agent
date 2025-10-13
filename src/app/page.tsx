'use client';

import { useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { A2AClient } from '@/lib/a2a-client';
import { VercelA2AClient } from '@/lib/vercel-a2a-client';
import { VercelMultiAgentClient } from '@/lib/vercel-multi-agent-client';
import { A2AMessage, AgentCard } from '@/types/a2a';

export default function Home() {
  const [messages, setMessages] = useState<A2AMessage[]>([]);
  const [inputMessage, setInputMessage] = useState('');
  const [agentCard, setAgentCard] = useState<AgentCard | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [client, setClient] = useState<A2AClient | VercelA2AClient | VercelMultiAgentClient | null>(null);

  useEffect(() => {
    // Initialize connection to multi-agent system
    const initClient = async () => {
      try {
        // Check if we're in production (Vercel) or local development
        const isProduction = process.env.NODE_ENV === 'production' || window.location.hostname.includes('vercel.app');

        let a2aClient: A2AClient | VercelA2AClient | VercelMultiAgentClient;

        if (isProduction) {
          // Use multi-agent client for production (Vercel)
          a2aClient = new VercelMultiAgentClient();
          await a2aClient.initialize();
          setAgentCard(a2aClient.getMainAgent() || null);
        } else {
          // Use regular client for local development
          a2aClient = new A2AClient('http://localhost:3000');
          await a2aClient.discoverAgent();
          setAgentCard(a2aClient.getAgentCard() || null);
        }

        setClient(a2aClient);
        setIsConnected(true);

        // Add welcome message
        setMessages([{
          messageId: 'welcome',
          role: 'assistant',
          parts: [{ kind: 'text', text: 'Welcome to A2A Protocol Demo! Try sending a message.' }],
          kind: 'message',
          timestamp: Date.now()
        }]);
      } catch (error) {
        console.error('Failed to connect to agent:', error);
        setIsConnected(false);
      }
    };

    initClient();
  }, []);

  const sendMessage = async () => {
    if (!client || !inputMessage.trim()) return;

    const userMessage: A2AMessage = {
      messageId: `msg_${Date.now()}`,
      role: 'user',
      parts: [{ kind: 'text', text: inputMessage }],
      kind: 'message',
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');

    try {
      let response;

      // Check if it's the multi-agent client
      if (client instanceof VercelMultiAgentClient) {
        // Multi-agent client
        response = await client.sendMessage(inputMessage);
      } else {
        // Regular client
        response = await client.sendTextMessage(inputMessage);
      }

      setMessages(prev => [...prev, response.message]);
    } catch (error) {
      const errorMessage: A2AMessage = {
        messageId: `error_${Date.now()}`,
        role: 'assistant',
        parts: [{ kind: 'text', text: `Error: ${error instanceof Error ? error.message : 'Unknown error'}` }],
        kind: 'message',
        timestamp: Date.now()
      };
      setMessages(prev => [...prev, errorMessage]);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
            A2A Protocol Demo
          </h1>

          {/* Agent Card Display */}
          {agentCard && (
            <div className="bg-white rounded-lg shadow-md p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">Agent Information</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p><strong>Name:</strong> {agentCard.name}</p>
                  <p><strong>Version:</strong> {agentCard.version}</p>
                  <p><strong>Protocol:</strong> {agentCard.protocolVersion}</p>
                </div>
                <div>
                  <p><strong>Description:</strong> {agentCard.description}</p>
                  <p><strong>Status:</strong>
                    <span className={`ml-2 px-2 py-1 rounded text-sm ${isConnected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {isConnected ? 'Connected' : 'Disconnected'}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <h3 className="font-semibold mb-2">Available Skills:</h3>
                <div className="flex flex-wrap gap-2">
                  {agentCard.skills.map((skill) => (
                    <span key={skill.id} className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                      {skill.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Chat Interface */}
          <div className="bg-white rounded-lg shadow-md">
            <div className="p-4 border-b">
              <h2 className="text-lg font-semibold">Chat with Agent</h2>
            </div>

            {/* Messages */}
            <div className="h-96 overflow-y-auto p-4 space-y-4">
              {messages.map((message) => (
                <div
                  key={message.messageId}
                  className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${message.role === 'user'
                      ? 'bg-blue-500 text-white'
                      : 'bg-gray-200 text-gray-800'
                      }`}
                  >
                    {message.role === 'assistant' ? (
                      <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {message.parts.find(p => p.kind === 'text')?.text || ''}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <p>{message.parts.find(p => p.kind === 'text')?.text}</p>
                    )}
                    <p className="text-xs opacity-70 mt-1">
                      {new Date(message.timestamp || 0).toLocaleTimeString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Input */}
            <div className="p-4 border-t">
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Type your message here..."
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  disabled={!isConnected}
                />
                <button
                  onClick={sendMessage}
                  disabled={!isConnected || !inputMessage.trim()}
                  className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:bg-gray-300 disabled:cursor-not-allowed"
                >
                  Send
                </button>
              </div>
            </div>
          </div>

          {/* Example Commands */}
          <div className="mt-6 bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold mb-4">Try these example commands:</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Basic Commands */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700 border-b pb-2">🔧 Basic Commands</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setInputMessage('Hello, world!')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Hello, world!&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Echo this message')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Echo this message&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('What can you do?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;What can you do?&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Show capabilities')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Show capabilities&rdquo;
                  </button>
                </div>
              </div>

              {/* Math Commands */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700 border-b pb-2">🧮 Math Operations</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setInputMessage('Calculate 2 + 2')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Calculate 2 + 2&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('What is 10 * 5?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;What is 10 * 5?&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Calculate 100 / 4')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Calculate 100 / 4&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('What is 15 - 7?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;What is 15 - 7?&rdquo;
                  </button>
                </div>
              </div>

              {/* Weather Commands */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700 border-b pb-2">🌤️ Weather Information</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setInputMessage('What is the weather in New York?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Weather in New York&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Temperature in London')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Temperature in London&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Forecast for Tokyo')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Forecast for Tokyo&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Weather alerts for Miami')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Weather alerts for Miami&rdquo;
                  </button>
                </div>
              </div>

              {/* Activity Commands */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700 border-b pb-2">🎯 Activity Recommendations</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setInputMessage('What should I do today in Paris?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Activities in Paris&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Suggest activities for London')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Activities for London&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('What to do when it\'s raining?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Rainy day activities&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Plan my day in Tokyo')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Plan my day in Tokyo&rdquo;
                  </button>
                </div>
              </div>

              {/* Weather-Specific Activities */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700 border-b pb-2">🌦️ Weather-Specific Activities</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setInputMessage('Activities for sunny weather')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Sunny weather activities&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('What to do in cold weather?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Cold weather activities&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Indoor activities for bad weather')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Indoor activities&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Is it safe to go outside?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Weather safety tips&rdquo;
                  </button>
                </div>
              </div>

              {/* Multi-Agent Commands */}
              <div className="space-y-3">
                <h4 className="font-medium text-gray-700 border-b pb-2">🤝 Multi-Agent Features</h4>
                <div className="space-y-2">
                  <button
                    onClick={() => setInputMessage('Get weather and activities for New York')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Weather + Activities for NYC&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('What should I do this weekend in London?')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Weekend planning for London&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Plan activities for tomorrow in Paris')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Tomorrow&apos;s plan for Paris&rdquo;
                  </button>
                  <button
                    onClick={() => setInputMessage('Weather safety tips for today')}
                    className="text-sm text-blue-600 hover:text-blue-800 block w-full text-left"
                  >
                    &ldquo;Today&apos;s safety tips&rdquo;
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}