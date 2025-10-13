const express = require('express');
const cors = require('cors');

// Simple activity server implementation
const activityAgentCard = {
  name: 'Activity Recommendation Agent',
  description: 'An intelligent agent that recommends activities based on current weather conditions and location',
  url: 'http://localhost:3002',
  version: '1.0.0',
  protocolVersion: '0.3.0',
  capabilities: {
    messaging: true,
    dataProcessing: true,
    realTime: true,
    weatherData: true,
    locationServices: true,
    recommendationEngine: true,
    activityPlanning: true,
    fileHandling: false
  },
  defaultInputModes: ['text/plain', 'application/json'],
  defaultOutputModes: ['text/plain', 'application/json'],
  skills: [
    {
      id: 'activity-recommendations',
      name: 'Activity Recommendations',
      description: 'Get personalized activity recommendations based on weather and location',
      tags: ['activities', 'recommendations', 'weather', 'planning', 'personalized'],
      examples: [
        'What should I do today in New York?',
        'Suggest activities for London',
        'What can I do in this weather?',
        'Recommend outdoor activities for Tokyo',
        'What\'s fun to do in Paris today?'
      ]
    },
    {
      id: 'weather-activities',
      name: 'Weather-Specific Activities',
      description: 'Get activities tailored to specific weather conditions',
      tags: ['weather', 'activities', 'conditions', 'outdoor', 'indoor'],
      examples: [
        'What to do when it\'s raining?',
        'Activities for sunny weather',
        'What to do in cold weather?',
        'Indoor activities for bad weather'
      ]
    },
    {
      id: 'safety-tips',
      name: 'Weather Safety Tips',
      description: 'Get safety recommendations based on current weather conditions',
      tags: ['safety', 'weather', 'alerts', 'warnings'],
      examples: [
        'Is it safe to go outside?',
        'Weather safety tips for today',
        'What should I avoid in this weather?'
      ]
    },
    {
      id: 'activity-planning',
      name: 'Activity Planning',
      description: 'Plan activities for specific times and weather conditions',
      tags: ['planning', 'schedule', 'activities', 'weather'],
      examples: [
        'Plan my day in Paris',
        'What should I do this weekend?',
        'Plan activities for tomorrow'
      ]
    }
  ],
  metadata: {
    author: 'A2A Activity Agent',
    created: new Date().toISOString(),
    dataSource: 'OpenWeatherMap API + Activity Database',
    supportedLocations: 'Worldwide',
    updateFrequency: 'Real-time',
    activityCategories: 'Outdoor, Indoor, Sports, Cultural, Entertainment, Relaxation'
  }
};

// Mock activity recommendations
const getActivityRecommendations = (weatherData, location) => {
  const activities = {
    sunny: [
      { name: 'Beach day and swimming', emoji: '🏖️', duration: '4-6 hours', timeOfDay: 'morning, afternoon', weatherSuitability: 10 },
      { name: 'Hiking and nature walks', emoji: '🥾', duration: '2-4 hours', timeOfDay: 'morning, afternoon', weatherSuitability: 9 },
      { name: 'Cycling around the city', emoji: '🚴‍♂️', duration: '1-3 hours', timeOfDay: 'morning, afternoon, evening', weatherSuitability: 8 },
      { name: 'Picnic in the park', emoji: '🧺', duration: '2-3 hours', timeOfDay: 'afternoon', weatherSuitability: 9 }
    ],
    rainy: [
      { name: 'Visit a movie theater', emoji: '🎬', duration: '2-3 hours', timeOfDay: 'afternoon, evening', weatherSuitability: 10 },
      { name: 'Explore museums and galleries', emoji: '🏛️', duration: '2-4 hours', timeOfDay: 'morning, afternoon', weatherSuitability: 10 },
      { name: 'Spend time at the library', emoji: '📚', duration: '1-3 hours', timeOfDay: 'morning, afternoon', weatherSuitability: 10 },
      { name: 'Take a cooking class', emoji: '👨‍🍳', duration: '2-4 hours', timeOfDay: 'afternoon, evening', weatherSuitability: 9 }
    ],
    cold: [
      { name: 'Cozy up by a fireplace', emoji: '🔥', duration: '1-2 hours', timeOfDay: 'evening', weatherSuitability: 10 },
      { name: 'Read books or magazines', emoji: '📚', duration: '1-3 hours', timeOfDay: 'morning, afternoon, evening', weatherSuitability: 10 },
      { name: 'Play board games', emoji: '🎮', duration: '1-2 hours', timeOfDay: 'afternoon, evening', weatherSuitability: 9 },
      { name: 'Cook hearty meals', emoji: '👨‍🍳', duration: '1-2 hours', timeOfDay: 'afternoon, evening', weatherSuitability: 8 }
    ],
    general: [
      { name: 'Walking tours', emoji: '🚶‍♀️', duration: '1-3 hours', timeOfDay: 'morning, afternoon', weatherSuitability: 7 },
      { name: 'Park visits', emoji: '🏞️', duration: '1-2 hours', timeOfDay: 'morning, afternoon', weatherSuitability: 7 },
      { name: 'Shopping', emoji: '🛍️', duration: '2-4 hours', timeOfDay: 'afternoon, evening', weatherSuitability: 6 },
      { name: 'Café visits', emoji: '☕', duration: '1-2 hours', timeOfDay: 'morning, afternoon', weatherSuitability: 6 }
    ]
  };

  // Determine weather type
  let weatherType = 'general';
  if (weatherData.description.toLowerCase().includes('rain')) weatherType = 'rainy';
  else if (weatherData.description.toLowerCase().includes('sun') || weatherData.description.toLowerCase().includes('clear')) weatherType = 'sunny';
  else if (weatherData.temperature < 10) weatherType = 'cold';

  return {
    recommendations: activities[weatherType] || activities.general,
    overallMood: weatherType === 'sunny' ? 'Great for outdoor activities!' : weatherType === 'rainy' ? 'Perfect for indoor activities!' : 'Good for various activities',
    bestTimeOfDay: weatherType === 'sunny' ? 'Morning and afternoon' : 'Any time',
    safetyAlerts: weatherType === 'rainy' ? ['Carry an umbrella', 'Check indoor venue hours'] : [],
    generalTips: weatherType === 'sunny' ? ['Apply sunscreen', 'Stay hydrated'] : weatherType === 'cold' ? ['Dress warmly', 'Layer clothing'] : []
  };
};

const formatActivityResponse = (activityResponse, location) => {
  let message = `🎯 **Activity Recommendations for ${location}**\n\n`;
  message += `💭 **Mood**: ${activityResponse.overallMood}\n`;
  message += `⏰ **Best Time**: ${activityResponse.bestTimeOfDay}\n\n`;
  
  message += `**🌟 Recommended Activities:**\n`;
  activityResponse.recommendations.slice(0, 4).forEach(activity => {
    message += `• ${activity.emoji} ${activity.name} (${activity.duration})\n`;
  });
  
  if (activityResponse.safetyAlerts.length > 0) {
    message += `\n**⚠️ Safety Tips:**\n`;
    activityResponse.safetyAlerts.forEach(tip => {
      message += `• ${tip}\n`;
    });
  }
  
  if (activityResponse.generalTips.length > 0) {
    message += `\n**💡 General Tips:**\n`;
    activityResponse.generalTips.forEach(tip => {
      message += `• ${tip}\n`;
    });
  }

  return message;
};

const handleActivityRequest = async (request) => {
  try {
    const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
    
    // Extract location from the message
    const locationMatch = text.match(/(?:in|for|at)\s+([A-Za-z\s,]+?)(?:\?|$|,|\.|!)/i);
    const location = locationMatch ? locationMatch[1].trim() : 
                    text.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/)?.[1] || 'your location';
    
    // Mock weather data for the location
    const weatherData = {
      temperature: 20,
      description: 'partly cloudy',
      humidity: 60,
      pressure: 1013,
      windSpeed: 5.0,
      visibility: 10
    };
    
    const activityResponse = getActivityRecommendations(weatherData, location);
    const formattedMessage = formatActivityResponse(activityResponse, location);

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
  } catch (error) {
    return {
      message: {
        messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        role: 'assistant',
        parts: [{ 
          kind: 'text', 
          text: `Activity recommendation error: ${error instanceof Error ? error.message : 'Unknown error'}` 
        }],
        kind: 'message',
        timestamp: Date.now()
      },
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
};

const app = express();
const PORT = 3002;

// Middleware
app.use(cors());
app.use(express.json());

// Agent card endpoint
app.get('/.well-known/agent.json', (req, res) => {
  res.json(activityAgentCard);
});

// Main A2A endpoint
app.post('/api/a2a', async (req, res) => {
  try {
    const response = await handleActivityRequest(req.body);
    res.json(response);
  } catch (error) {
    res.status(400).json({
      message: {
        messageId: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        role: 'assistant',
        parts: [{ kind: 'text', text: 'Invalid request format' }],
        kind: 'message',
        timestamp: Date.now()
      },
      status: 'error',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy', 
    agent: 'Activity Agent',
    port: PORT,
    timestamp: new Date().toISOString()
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎯 Activity Agent running on http://localhost:${PORT}`);
  console.log(`📋 Agent Card: http://localhost:${PORT}/.well-known/agent.json`);
  console.log(`🔗 A2A Endpoint: http://localhost:${PORT}/api/a2a`);
  console.log(`❤️  Health Check: http://localhost:${PORT}/health`);
});
