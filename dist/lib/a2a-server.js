"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.A2AServer = void 0;
const weather_service_1 = require("./weather-service");
const activity_service_1 = require("./activity-service");
class A2AServer {
    constructor(agentCard) {
        this.connections = new Map();
        this.messageHandlers = new Map();
        this.agentCard = agentCard;
        this.weatherService = new weather_service_1.WeatherService();
        this.activityService = new activity_service_1.ActivityRecommendationService();
        this.setupDefaultHandlers();
    }
    setupDefaultHandlers() {
        // Default echo handler
        this.registerHandler('echo', async (request) => {
            const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
            return {
                message: {
                    messageId: this.generateMessageId(),
                    role: 'assistant',
                    parts: [{ kind: 'text', text: `Echo: ${text}` }],
                    kind: 'message',
                    timestamp: Date.now()
                },
                status: 'success'
            };
        });
        // Default capabilities handler
        this.registerHandler('capabilities', async () => {
            return {
                message: {
                    messageId: this.generateMessageId(),
                    role: 'assistant',
                    parts: [{
                            kind: 'text',
                            text: `Available capabilities: ${this.agentCard.skills.map(s => s.name).join(', ')}`
                        }],
                    kind: 'message',
                    timestamp: Date.now()
                },
                status: 'success'
            };
        });
        // Weather handler
        this.registerHandler('weather', async (request) => {
            try {
                const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
                // Extract city name from the message
                const cityMatch = text.match(/(?:weather|temperature|forecast|climate)\s+(?:in|for|at)?\s*([^?.,!]+)/i);
                const city = cityMatch ? cityMatch[1].trim() : text.replace(/[?!.,]/g, '').trim();
                if (!city) {
                    return {
                        message: {
                            messageId: this.generateMessageId(),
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
                const weatherData = await this.weatherService.getWeatherByCity(city);
                const formattedMessage = this.weatherService.formatWeatherMessage(weatherData);
                return {
                    message: {
                        messageId: this.generateMessageId(),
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
                        messageId: this.generateMessageId(),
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
        // Activity recommendations handler
        this.registerHandler('activity-recommendations', async (request) => {
            try {
                const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
                // Extract location from the message
                const locationMatch = text.match(/(?:in|for|at)\s+([A-Za-z\s,]+?)(?:\?|$|,|\.|!)/i);
                const location = locationMatch ? locationMatch[1].trim() :
                    text.match(/([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/)?.[1] || 'your location';
                // Get weather data for the location
                let weatherData;
                let activityResponse;
                try {
                    weatherData = await this.weatherService.getWeatherByCity(location);
                    activityResponse = await this.activityService.getActivityRecommendations(weatherData, location);
                }
                catch {
                    // Fallback to basic recommendations if weather data fails
                    activityResponse = this.activityService.getBasicRecommendations(location);
                }
                // Ensure we have valid activity response
                if (!activityResponse) {
                    activityResponse = this.activityService.getBasicRecommendations(location);
                }
                const formattedMessage = this.activityService.formatActivityResponse(activityResponse);
                return {
                    message: {
                        messageId: this.generateMessageId(),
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
                        messageId: this.generateMessageId(),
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
        });
        // Weather-specific activities handler
        this.registerHandler('weather-activities', async (request) => {
            try {
                const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
                // Extract weather condition from the message
                let weatherCondition = 'general';
                if (text.toLowerCase().includes('rain'))
                    weatherCondition = 'rainy';
                else if (text.toLowerCase().includes('sunny') || text.toLowerCase().includes('sun'))
                    weatherCondition = 'sunny';
                else if (text.toLowerCase().includes('cold'))
                    weatherCondition = 'cold';
                else if (text.toLowerCase().includes('hot'))
                    weatherCondition = 'hot';
                else if (text.toLowerCase().includes('indoor'))
                    weatherCondition = 'indoor';
                else if (text.toLowerCase().includes('outdoor'))
                    weatherCondition = 'outdoor';
                let responseMessage = '';
                switch (weatherCondition) {
                    case 'rainy':
                        responseMessage = `🌧️ **Rainy Day Activities:**

**Indoor Options:**
• 🎬 Visit a movie theater or cinema
• 🏛️ Explore museums and art galleries
• 📚 Spend time at the library
• 👨‍🍳 Take a cooking class
• 🛍️ Go shopping at indoor malls
• ☕ Enjoy coffee at a cozy café
• 🧖‍♀️ Pamper yourself at a spa

**Tips for Rainy Days:**
• Carry an umbrella or rain jacket
• Check indoor venue hours
• Book activities in advance
• Dress in layers for temperature changes`;
                        break;
                    case 'sunny':
                        responseMessage = `☀️ **Sunny Day Activities:**

**Outdoor Options:**
• 🏖️ Beach day and swimming
• 🥾 Hiking and nature walks
• 🚴‍♂️ Cycling around the city
• 🧺 Picnic in the park
• 🌱 Gardening and outdoor projects
• ⚽ Outdoor sports and games

**Safety Tips:**
• Apply sunscreen regularly
• Wear sunglasses and a hat
• Stay hydrated
• Avoid peak sun hours (11 AM - 3 PM)
• Seek shade when needed`;
                        break;
                    case 'cold':
                        responseMessage = `🧥 **Cold Weather Activities:**

**Indoor Options:**
• 🔥 Cozy up by a fireplace
• 📚 Read books or magazines
• 🎮 Play board games or video games
• 👨‍🍳 Cook hearty meals
• 🧘‍♀️ Practice yoga or meditation
• 🎨 Arts and crafts projects

**Outdoor Options (if properly dressed):**
• ⛸️ Ice skating
• 🎿 Winter sports
• ❄️ Build snowmen (if snowing)
• 🚶‍♀️ Winter walks in warm clothing

**Cold Weather Tips:**
• Layer your clothing
• Wear warm, waterproof boots
• Keep extremities covered
• Stay hydrated (cold air is dry)`;
                        break;
                    case 'hot':
                        responseMessage = `🌡️ **Hot Weather Activities:**

**Cool Indoor Options:**
• 🏊‍♀️ Indoor swimming pools
• 🛍️ Air-conditioned shopping centers
• 🎬 Movie theaters
• 🏛️ Museums and galleries
• ☕ Iced coffee shops
• 🧘‍♀️ Indoor yoga or fitness

**Water Activities:**
• 🏖️ Beach and swimming
• 💦 Water parks
• 🚣‍♀️ Boating or kayaking
• 🏊‍♀️ Pool parties

**Hot Weather Safety:**
• Stay hydrated with water
• Avoid outdoor activities 11 AM - 4 PM
• Wear light, breathable clothing
• Apply sunscreen frequently
• Take breaks in shade or AC`;
                        break;
                    default:
                        responseMessage = `🌤️ **General Activity Suggestions:**

**Outdoor Activities:**
• 🚶‍♀️ Walking tours
• 🏞️ Park visits
• 🚴‍♂️ Cycling
• 🧺 Picnics
• 🎯 Outdoor games

**Indoor Activities:**
• 🏛️ Museums
• 🎬 Entertainment venues
• 🛍️ Shopping
• ☕ Cafés
• 📚 Libraries

**Ask me for specific weather conditions or locations for personalized recommendations!**`;
                }
                return {
                    message: {
                        messageId: this.generateMessageId(),
                        role: 'assistant',
                        parts: [{ kind: 'text', text: responseMessage }],
                        kind: 'message',
                        timestamp: Date.now()
                    },
                    status: 'success'
                };
            }
            catch (error) {
                return {
                    message: {
                        messageId: this.generateMessageId(),
                        role: 'assistant',
                        parts: [{
                                kind: 'text',
                                text: `Weather activity error: ${error instanceof Error ? error.message : 'Unknown error'}`
                            }],
                        kind: 'message',
                        timestamp: Date.now()
                    },
                    status: 'error',
                    error: error instanceof Error ? error.message : 'Unknown error'
                };
            }
        });
        // Safety tips handler
        this.registerHandler('safety-tips', async (request) => {
            try {
                const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
                // Extract location if mentioned
                const locationMatch = text.match(/(?:in|for|at)\s+([A-Za-z\s,]+?)(?:\?|$|,|\.|!)/i);
                const location = locationMatch ? locationMatch[1].trim() : 'your area';
                // Get weather data for safety assessment
                const weatherData = await this.weatherService.getWeatherByCity(location);
                const activityResponse = await this.activityService.getActivityRecommendations(weatherData, location);
                let safetyMessage = `🛡️ **Weather Safety Tips for ${location}**\n\n`;
                safetyMessage += `🌤️ **Current Conditions**: ${weatherData.temperature}°C, ${weatherData.description}\n\n`;
                if (activityResponse.safetyAlerts.length > 0) {
                    safetyMessage += `**⚠️ Safety Alerts:**\n`;
                    activityResponse.safetyAlerts.forEach(alert => {
                        safetyMessage += `${alert}\n`;
                    });
                    safetyMessage += `\n`;
                }
                safetyMessage += `**🛡️ General Safety Guidelines:**\n`;
                safetyMessage += `• Check weather updates regularly\n`;
                safetyMessage += `• Dress appropriately for conditions\n`;
                safetyMessage += `• Stay hydrated in all weather\n`;
                safetyMessage += `• Have emergency contacts ready\n`;
                safetyMessage += `• Avoid outdoor activities during severe weather\n`;
                safetyMessage += `• Plan indoor alternatives for bad weather\n\n`;
                if (activityResponse.generalTips.length > 0) {
                    safetyMessage += `**💡 Weather-Specific Tips:**\n`;
                    activityResponse.generalTips.forEach(tip => {
                        safetyMessage += `${tip}\n`;
                    });
                }
                return {
                    message: {
                        messageId: this.generateMessageId(),
                        role: 'assistant',
                        parts: [{ kind: 'text', text: safetyMessage }],
                        kind: 'message',
                        timestamp: Date.now()
                    },
                    status: 'success'
                };
            }
            catch (error) {
                return {
                    message: {
                        messageId: this.generateMessageId(),
                        role: 'assistant',
                        parts: [{
                                kind: 'text',
                                text: `Safety tips error: ${error instanceof Error ? error.message : 'Unknown error'}`
                            }],
                        kind: 'message',
                        timestamp: Date.now()
                    },
                    status: 'error',
                    error: error instanceof Error ? error.message : 'Unknown error'
                };
            }
        });
        // Activity planning handler
        this.registerHandler('activity-planning', async (request) => {
            try {
                const text = request.message.parts.find(p => p.kind === 'text')?.text || '';
                // Extract location and time from the message
                const locationMatch = text.match(/(?:in|for|at)\s+([A-Za-z\s,]+?)(?:\?|$|,|\.|!)/i);
                const location = locationMatch ? locationMatch[1].trim() : 'your location';
                const timeMatch = text.match(/(today|tomorrow|weekend|this week|next week)/i);
                const timeFrame = timeMatch ? timeMatch[1].toLowerCase() : 'today';
                // Get weather data
                const weatherData = await this.weatherService.getWeatherByCity(location);
                const activityResponse = await this.activityService.getActivityRecommendations(weatherData, location);
                let planningMessage = `📅 **Activity Planning for ${timeFrame} in ${location}**\n\n`;
                planningMessage += `🌤️ **Weather Forecast**: ${weatherData.temperature}°C, ${weatherData.description}\n`;
                planningMessage += `💭 **Mood**: ${activityResponse.overallMood}\n`;
                planningMessage += `⏰ **Best Time**: ${activityResponse.bestTimeOfDay}\n\n`;
                planningMessage += `**📋 Suggested Schedule:**\n\n`;
                // Create a sample schedule based on weather
                const morningActivities = activityResponse.recommendations.filter(a => a.timeOfDay.includes('morning') && a.weatherSuitability >= 7).slice(0, 2);
                const afternoonActivities = activityResponse.recommendations.filter(a => a.timeOfDay.includes('afternoon') && a.weatherSuitability >= 7).slice(0, 2);
                const eveningActivities = activityResponse.recommendations.filter(a => a.timeOfDay.includes('evening') && a.weatherSuitability >= 6).slice(0, 1);
                if (morningActivities.length > 0) {
                    planningMessage += `**🌅 Morning (9 AM - 12 PM):**\n`;
                    morningActivities.forEach(activity => {
                        planningMessage += `• ${activity.emoji} ${activity.name} (${activity.duration})\n`;
                    });
                    planningMessage += `\n`;
                }
                if (afternoonActivities.length > 0) {
                    planningMessage += `**☀️ Afternoon (12 PM - 5 PM):**\n`;
                    afternoonActivities.forEach(activity => {
                        planningMessage += `• ${activity.emoji} ${activity.name} (${activity.duration})\n`;
                    });
                    planningMessage += `\n`;
                }
                if (eveningActivities.length > 0) {
                    planningMessage += `**🌆 Evening (5 PM - 9 PM):**\n`;
                    eveningActivities.forEach(activity => {
                        planningMessage += `• ${activity.emoji} ${activity.name} (${activity.duration})\n`;
                    });
                    planningMessage += `\n`;
                }
                if (activityResponse.safetyAlerts.length > 0) {
                    planningMessage += `**⚠️ Important Notes:**\n`;
                    activityResponse.safetyAlerts.forEach(alert => {
                        planningMessage += `${alert}\n`;
                    });
                }
                return {
                    message: {
                        messageId: this.generateMessageId(),
                        role: 'assistant',
                        parts: [{ kind: 'text', text: planningMessage }],
                        kind: 'message',
                        timestamp: Date.now()
                    },
                    status: 'success'
                };
            }
            catch (error) {
                return {
                    message: {
                        messageId: this.generateMessageId(),
                        role: 'assistant',
                        parts: [{
                                kind: 'text',
                                text: `Activity planning error: ${error instanceof Error ? error.message : 'Unknown error'}`
                            }],
                        kind: 'message',
                        timestamp: Date.now()
                    },
                    status: 'error',
                    error: error instanceof Error ? error.message : 'Unknown error'
                };
            }
        });
    }
    registerHandler(skillId, handler) {
        this.messageHandlers.set(skillId, handler);
    }
    async handleRequest(request) {
        try {
            // Extract skill from message or context
            const skillId = (typeof request.context?.skillId === 'string' ? request.context.skillId : null) || this.extractSkillFromMessage(request.message);
            const handler = this.messageHandlers.get(skillId);
            if (!handler) {
                return {
                    message: {
                        messageId: this.generateMessageId(),
                        role: 'assistant',
                        parts: [{ kind: 'text', text: `Unknown skill: ${skillId}` }],
                        kind: 'message',
                        timestamp: Date.now()
                    },
                    status: 'error',
                    error: `Skill '${skillId}' not found`
                };
            }
            return await handler(request);
        }
        catch (error) {
            return {
                message: {
                    messageId: this.generateMessageId(),
                    role: 'assistant',
                    parts: [{ kind: 'text', text: 'An error occurred processing your request' }],
                    kind: 'message',
                    timestamp: Date.now()
                },
                status: 'error',
                error: error instanceof Error ? error.message : 'Unknown error'
            };
        }
    }
    extractSkillFromMessage(message) {
        const text = message.parts.find(p => p.kind === 'text')?.text?.toLowerCase() || '';
        // Enhanced keyword matching for skill detection
        if (text.includes('what should i do') || text.includes('suggest activities') ||
            text.includes('recommend activities') || text.includes('what can i do') ||
            text.includes('activities for') || text.includes('plan my day'))
            return 'activity-recommendations';
        if (text.includes('what to do when') || text.includes('indoor activities') ||
            text.includes('outdoor activities') || text.includes('rainy day') ||
            text.includes('sunny day') || text.includes('cold weather'))
            return 'weather-activities';
        if (text.includes('safety') || text.includes('safe to go') ||
            text.includes('weather safety') || text.includes('avoid') ||
            text.includes('safety tips'))
            return 'safety-tips';
        if (text.includes('plan') || text.includes('schedule') ||
            text.includes('weekend') || text.includes('tomorrow') ||
            text.includes('plan my day'))
            return 'activity-planning';
        if (text.includes('weather') || text.includes('temperature') || text.includes('forecast') ||
            text.includes('climate') || text.includes('rain') || text.includes('sunny') ||
            text.includes('cloudy') || text.includes('storm'))
            return 'weather';
        if (text.includes('echo') || text.includes('repeat'))
            return 'echo';
        if (text.includes('capabilities') || text.includes('skills') || text.includes('help') ||
            text.includes('what can you do') || text.includes('show capabilities') ||
            text.includes('what do you do') || text.includes('abilities'))
            return 'capabilities';
        if (text.includes('calculate') || text.includes('math') || text.includes('+') ||
            text.includes('-') || text.includes('*') || text.includes('/') ||
            text.includes('=') || /\d+\s*[+\-*/]\s*\d+/.test(text))
            return 'math';
        return 'echo'; // default fallback
    }
    generateMessageId() {
        return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
    getAgentCard() {
        return this.agentCard;
    }
    getConnections() {
        return this.connections;
    }
    addConnection(agentId, connection) {
        this.connections.set(agentId, connection);
    }
    removeConnection(agentId) {
        this.connections.delete(agentId);
    }
}
exports.A2AServer = A2AServer;
