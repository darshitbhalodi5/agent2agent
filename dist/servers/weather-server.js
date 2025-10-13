"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.weatherAgentCard = exports.weatherServer = void 0;
const a2a_server_1 = require("../lib/a2a-server");
const weather_service_1 = require("../lib/weather-service");
// Weather Agent Card
const weatherAgentCard = {
    name: 'Weather Agent',
    description: 'A specialized agent that provides weather information for any city worldwide',
    url: 'http://localhost:3001',
    version: '1.0.0',
    protocolVersion: '0.3.0',
    capabilities: {
        messaging: true,
        dataProcessing: true,
        realTime: true,
        weatherData: true,
        locationServices: true,
        fileHandling: false,
        recommendationEngine: false,
        activityPlanning: false
    },
    defaultInputModes: ['text/plain', 'application/json'],
    defaultOutputModes: ['text/plain', 'application/json'],
    skills: [
        {
            id: 'weather',
            name: 'Weather Information',
            description: 'Get current weather conditions for any city',
            tags: ['weather', 'data', 'location', 'temperature'],
            examples: [
                'What is the weather in New York?',
                'Weather in London',
                'How is the weather in Tokyo?',
                'Temperature in Paris',
                'Current conditions in Miami'
            ]
        },
        {
            id: 'weather-forecast',
            name: 'Weather Forecast',
            description: 'Get weather forecast for upcoming days',
            tags: ['weather', 'forecast', 'prediction', 'planning'],
            examples: [
                'Forecast for London',
                'What will the weather be like tomorrow in Tokyo?',
                '5-day forecast for New York',
                'Weekend weather in Paris'
            ]
        },
        {
            id: 'weather-alerts',
            name: 'Weather Alerts',
            description: 'Check for weather warnings and alerts',
            tags: ['weather', 'alerts', 'safety', 'warnings'],
            examples: [
                'Are there any weather alerts for Miami?',
                'Weather warnings in California',
                'Storm alerts for Florida',
                'Severe weather in Texas'
            ]
        }
    ],
    metadata: {
        author: 'A2A Weather Agent',
        created: new Date().toISOString(),
        dataSource: 'OpenWeatherMap API',
        supportedLocations: 'Worldwide',
        updateFrequency: 'Real-time',
        activityCategories: 'Weather'
    }
};
exports.weatherAgentCard = weatherAgentCard;
// Create weather server instance
const weatherServer = new a2a_server_1.A2AServer(weatherAgentCard);
exports.weatherServer = weatherServer;
// Register weather-specific handlers
weatherServer.registerHandler('weather', async (request) => {
    try {
        const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
        // Extract city name from the message
        const cityMatch = text.match(/(?:weather|temperature|forecast|climate)\s+(?:in|for|at)?\s*([^?.,!]+)/i);
        const city = cityMatch ? cityMatch[1].trim() : text.replace(/[?!.,]/g, '').trim();
        if (!city) {
            return {
                message: {
                    messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    role: 'assistant',
                    parts: [{
                            kind: 'text',
                            text: 'Please specify a city name. For example: "What is the weather in New York?" or "Weather in London"'
                        }],
                    kind: 'message',
                    timestamp: Date.now()
                },
                status: 'error',
                error: 'City name not specified'
            };
        }
        // Get weather data
        const weatherService = new weather_service_1.WeatherService();
        const weatherData = await weatherService.getWeatherByCity(city);
        const formattedMessage = weatherService.formatWeatherMessage(weatherData);
        return {
            message: {
                messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                parts: [{ kind: 'text', text: formattedMessage }],
                kind: 'message',
                timestamp: Date.now()
            },
            status: 'success'
        };
    }
    catch (error) {
        return {
            message: {
                messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                parts: [{
                        kind: 'text',
                        text: `Weather error: ${error instanceof Error ? error.message : 'Unknown error'}`
                    }],
                kind: 'message',
                timestamp: Date.now()
            },
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
});
// Register weather forecast handler
weatherServer.registerHandler('weather-forecast', async (request) => {
    try {
        const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
        // Extract city name from the message
        const cityMatch = text.match(/(?:forecast|prediction|tomorrow|upcoming)\s+(?:for|in|at)?\s*([^?.,!]+)/i);
        const city = cityMatch ? cityMatch[1].trim() : text.replace(/[?!.,]/g, '').trim();
        if (!city) {
            return {
                message: {
                    messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    role: 'assistant',
                    parts: [{
                            kind: 'text',
                            text: 'Please specify a city name for the forecast. For example: "Forecast for London" or "What will the weather be like tomorrow in Tokyo?"'
                        }],
                    kind: 'message',
                    timestamp: Date.now()
                },
                status: 'error',
                error: 'City name not specified'
            };
        }
        // For demo purposes, return a mock forecast
        const forecastMessage = `🌤️ **5-Day Weather Forecast for ${city}**

**Today**: Partly cloudy, 22°C
**Tomorrow**: Sunny, 25°C  
**Day 3**: Light rain, 18°C
**Day 4**: Cloudy, 20°C
**Day 5**: Clear skies, 24°C

*Note: This is demo data. For real forecasts, please configure the OpenWeatherMap API key.*`;
        return {
            message: {
                messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                parts: [{ kind: 'text', text: forecastMessage }],
                kind: 'message',
                timestamp: Date.now()
            },
            status: 'success'
        };
    }
    catch (error) {
        return {
            message: {
                messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                parts: [{
                        kind: 'text',
                        text: `Forecast error: ${error instanceof Error ? error.message : 'Unknown error'}`
                    }],
                kind: 'message',
                timestamp: Date.now()
            },
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
});
// Register weather alerts handler
weatherServer.registerHandler('weather-alerts', async (request) => {
    try {
        const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
        // Extract city name from the message
        const cityMatch = text.match(/(?:alerts|warnings|alerts)\s+(?:for|in|at)?\s*([^?.,!]+)/i);
        const city = cityMatch ? cityMatch[1].trim() : text.replace(/[?!.,]/g, '').trim();
        if (!city) {
            return {
                message: {
                    messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                    role: 'assistant',
                    parts: [{
                            kind: 'text',
                            text: 'Please specify a city name for weather alerts. For example: "Weather alerts for Miami" or "Are there any warnings in California?"'
                        }],
                    kind: 'message',
                    timestamp: Date.now()
                },
                status: 'error',
                error: 'City name not specified'
            };
        }
        // For demo purposes, return mock alert status
        const alertMessage = `🚨 **Weather Alerts for ${city}**

✅ **No active weather warnings or alerts**

Current conditions are normal with no severe weather expected in the next 24 hours.

*Note: This is demo data. For real alerts, please configure the OpenWeatherMap API key.*`;
        return {
            message: {
                messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                parts: [{ kind: 'text', text: alertMessage }],
                kind: 'message',
                timestamp: Date.now()
            },
            status: 'success'
        };
    }
    catch (error) {
        return {
            message: {
                messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                role: 'assistant',
                parts: [{
                        kind: 'text',
                        text: `Alert error: ${error instanceof Error ? error.message : 'Unknown error'}`
                    }],
                kind: 'message',
                timestamp: Date.now()
            },
            status: 'error',
            error: error instanceof Error ? error.message : 'Unknown error'
        };
    }
});
