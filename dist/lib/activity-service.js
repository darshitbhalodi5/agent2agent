"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ActivityRecommendationService = void 0;
class ActivityRecommendationService {
    constructor() {
        this.activities = [];
        this.initializeActivities();
    }
    initializeActivities() {
        this.activities = [
            // Outdoor Activities
            {
                id: 'hiking',
                name: 'Hiking',
                category: 'outdoor',
                description: 'Explore nature trails and enjoy scenic views',
                weatherSuitability: 8,
                timeOfDay: ['morning', 'afternoon'],
                duration: '2-4 hours',
                cost: 'free',
                indoor: false,
                outdoor: true,
                safetyNotes: ['Check trail conditions', 'Bring water and snacks'],
                tips: ['Wear comfortable shoes', 'Check weather before going'],
                emoji: '🥾'
            },
            {
                id: 'beach',
                name: 'Beach Day',
                category: 'outdoor',
                description: 'Relax on the beach, swim, or play beach games',
                weatherSuitability: 9,
                timeOfDay: ['morning', 'afternoon'],
                duration: '3-6 hours',
                cost: 'low',
                indoor: false,
                outdoor: true,
                safetyNotes: ['Check water conditions', 'Apply sunscreen regularly'],
                tips: ['Bring beach essentials', 'Check tide times'],
                emoji: '🏖️'
            },
            {
                id: 'picnic',
                name: 'Picnic',
                category: 'outdoor',
                description: 'Enjoy a meal outdoors in a park or garden',
                weatherSuitability: 7,
                timeOfDay: ['morning', 'afternoon'],
                duration: '2-3 hours',
                cost: 'low',
                indoor: false,
                outdoor: true,
                tips: ['Pack weather-appropriate food', 'Bring a blanket'],
                emoji: '🧺'
            },
            {
                id: 'cycling',
                name: 'Cycling',
                category: 'sports',
                description: 'Bike around the city or countryside',
                weatherSuitability: 7,
                timeOfDay: ['morning', 'afternoon'],
                duration: '1-3 hours',
                cost: 'low',
                indoor: false,
                outdoor: true,
                safetyNotes: ['Wear helmet', 'Check bike condition'],
                tips: ['Plan your route', 'Bring water'],
                emoji: '🚴‍♂️'
            },
            {
                id: 'gardening',
                name: 'Gardening',
                category: 'outdoor',
                description: 'Tend to plants and garden maintenance',
                weatherSuitability: 6,
                timeOfDay: ['morning', 'afternoon'],
                duration: '1-2 hours',
                cost: 'low',
                indoor: false,
                outdoor: true,
                tips: ['Check soil moisture', 'Wear gardening gloves'],
                emoji: '🌱'
            },
            // Indoor Activities
            {
                id: 'museum',
                name: 'Museum Visit',
                category: 'cultural',
                description: 'Explore art, history, or science museums',
                weatherSuitability: 2,
                timeOfDay: ['morning', 'afternoon', 'evening'],
                duration: '2-4 hours',
                cost: 'medium',
                indoor: true,
                outdoor: false,
                tips: ['Check opening hours', 'Book tickets in advance'],
                emoji: '🏛️'
            },
            {
                id: 'cinema',
                name: 'Movie Theater',
                category: 'entertainment',
                description: 'Watch the latest movies in comfort',
                weatherSuitability: 1,
                timeOfDay: ['afternoon', 'evening', 'night'],
                duration: '2-3 hours',
                cost: 'medium',
                indoor: true,
                outdoor: false,
                tips: ['Check showtimes', 'Book seats in advance'],
                emoji: '🎬'
            },
            {
                id: 'cooking',
                name: 'Cooking Class',
                category: 'cultural',
                description: 'Learn new recipes and cooking techniques',
                weatherSuitability: 1,
                timeOfDay: ['morning', 'afternoon', 'evening'],
                duration: '2-3 hours',
                cost: 'medium',
                indoor: true,
                outdoor: false,
                tips: ['Wear comfortable clothes', 'Bring containers for leftovers'],
                emoji: '👨‍🍳'
            },
            {
                id: 'library',
                name: 'Library Visit',
                category: 'cultural',
                description: 'Read, study, or attend library events',
                weatherSuitability: 1,
                timeOfDay: ['morning', 'afternoon', 'evening'],
                duration: '1-3 hours',
                cost: 'free',
                indoor: true,
                outdoor: false,
                tips: ['Check library hours', 'Bring ID for membership'],
                emoji: '📚'
            },
            {
                id: 'shopping',
                name: 'Shopping',
                category: 'shopping',
                description: 'Browse stores and shopping centers',
                weatherSuitability: 2,
                timeOfDay: ['morning', 'afternoon', 'evening'],
                duration: '2-4 hours',
                cost: 'high',
                indoor: true,
                outdoor: false,
                tips: ['Check store hours', 'Bring reusable bags'],
                emoji: '🛍️'
            },
            // Weather-Specific Activities
            {
                id: 'coffee_shop',
                name: 'Coffee Shop',
                category: 'relaxation',
                description: 'Enjoy coffee and pastries in a cozy atmosphere',
                weatherSuitability: 3,
                timeOfDay: ['morning', 'afternoon', 'evening'],
                duration: '1-2 hours',
                cost: 'low',
                indoor: true,
                outdoor: false,
                tips: ['Try local coffee shops', 'Bring a book or laptop'],
                emoji: '☕'
            },
            {
                id: 'spa',
                name: 'Spa Day',
                category: 'relaxation',
                description: 'Pamper yourself with spa treatments',
                weatherSuitability: 2,
                timeOfDay: ['morning', 'afternoon', 'evening'],
                duration: '2-4 hours',
                cost: 'high',
                indoor: true,
                outdoor: false,
                tips: ['Book appointments in advance', 'Arrive early to relax'],
                emoji: '🧖‍♀️'
            },
            {
                id: 'indoor_sports',
                name: 'Indoor Sports',
                category: 'sports',
                description: 'Play basketball, tennis, or other indoor sports',
                weatherSuitability: 1,
                timeOfDay: ['morning', 'afternoon', 'evening'],
                duration: '1-2 hours',
                cost: 'medium',
                indoor: true,
                outdoor: false,
                tips: ['Book court time', 'Bring appropriate gear'],
                emoji: '🏀'
            }
        ];
    }
    async getActivityRecommendations(weather, location) {
        const recommendations = this.filterActivitiesByWeather(weather);
        const safetyAlerts = this.generateSafetyAlerts(weather);
        const generalTips = this.generateGeneralTips(weather);
        const bestTimeOfDay = this.getBestTimeOfDay(weather);
        const overallMood = this.getOverallMood(weather);
        return {
            location,
            weather,
            recommendations: recommendations.slice(0, 6), // Top 6 recommendations
            safetyAlerts,
            generalTips,
            bestTimeOfDay,
            overallMood
        };
    }
    // Method to get recommendations without weather data (for fallback)
    getBasicRecommendations(location) {
        const mockWeather = {
            city: location,
            country: 'US',
            temperature: 20,
            feelsLike: 20,
            humidity: 50,
            pressure: 1013,
            description: 'partly cloudy',
            icon: '02d',
            windSpeed: 5,
            windDirection: 180,
            visibility: 10,
            timestamp: Date.now()
        };
        return {
            location,
            weather: mockWeather,
            recommendations: this.filterActivitiesByWeather(mockWeather).slice(0, 6),
            safetyAlerts: this.generateSafetyAlerts(mockWeather),
            generalTips: this.generateGeneralTips(mockWeather),
            bestTimeOfDay: this.getBestTimeOfDay(mockWeather),
            overallMood: this.getOverallMood(mockWeather)
        };
    }
    filterActivitiesByWeather(weather) {
        return this.activities
            .map(activity => ({
            ...activity,
            weatherSuitability: this.calculateWeatherSuitability(activity, weather)
        }))
            .filter(activity => activity.weatherSuitability >= 5)
            .sort((a, b) => b.weatherSuitability - a.weatherSuitability);
    }
    calculateWeatherSuitability(activity, weather) {
        let suitability = activity.weatherSuitability;
        const temp = weather.temperature;
        const description = weather.description.toLowerCase();
        const windSpeed = weather.windSpeed;
        const humidity = weather.humidity;
        // Temperature adjustments
        if (activity.outdoor) {
            if (temp < 0)
                suitability -= 4; // Too cold
            else if (temp < 5)
                suitability -= 2; // Cold
            else if (temp > 35)
                suitability -= 3; // Too hot
            else if (temp > 30)
                suitability -= 1; // Hot
            else if (temp >= 20 && temp <= 25)
                suitability += 2; // Perfect temperature
        }
        // Weather condition adjustments
        if (activity.outdoor) {
            if (description.includes('rain') || description.includes('storm')) {
                suitability -= 5;
            }
            else if (description.includes('cloudy') || description.includes('overcast')) {
                suitability -= 1;
            }
            else if (description.includes('sunny') || description.includes('clear')) {
                suitability += 1;
            }
        }
        else if (activity.indoor) {
            if (description.includes('rain') || description.includes('storm')) {
                suitability += 2; // Perfect for indoor activities
            }
        }
        // Wind adjustments
        if (activity.outdoor && windSpeed > 10) {
            suitability -= 2;
        }
        // Humidity adjustments
        if (activity.outdoor && humidity > 80) {
            suitability -= 1;
        }
        return Math.max(1, Math.min(10, suitability));
    }
    generateSafetyAlerts(weather) {
        const alerts = [];
        const temp = weather.temperature;
        const description = weather.description.toLowerCase();
        const windSpeed = weather.windSpeed;
        if (temp < 0) {
            alerts.push('⚠️ Extreme cold warning - dress warmly and limit outdoor time');
        }
        else if (temp > 35) {
            alerts.push('🌡️ Heat warning - stay hydrated and avoid prolonged sun exposure');
        }
        if (description.includes('storm') || description.includes('thunder')) {
            alerts.push('⛈️ Storm warning - avoid outdoor activities and seek shelter');
        }
        if (windSpeed > 15) {
            alerts.push('💨 High winds - be cautious with outdoor activities');
        }
        if (weather.visibility < 5) {
            alerts.push('🌫️ Low visibility - drive carefully and avoid outdoor activities');
        }
        return alerts;
    }
    generateGeneralTips(weather) {
        const tips = [];
        const temp = weather.temperature;
        const description = weather.description.toLowerCase();
        if (temp < 10) {
            tips.push('🧥 Layer up with warm clothing');
        }
        else if (temp > 25) {
            tips.push('☀️ Apply sunscreen and stay hydrated');
        }
        if (description.includes('sunny')) {
            tips.push('🕶️ Don\'t forget sunglasses and a hat');
        }
        if (description.includes('rain')) {
            tips.push('☔ Carry an umbrella or rain jacket');
        }
        if (weather.humidity > 70) {
            tips.push('💧 High humidity - dress in breathable fabrics');
        }
        return tips;
    }
    getBestTimeOfDay(weather) {
        const temp = weather.temperature;
        const description = weather.description.toLowerCase();
        if (temp > 30) {
            return 'Early morning or evening when it\'s cooler';
        }
        else if (temp < 5) {
            return 'Midday when it\'s warmest';
        }
        else if (description.includes('sunny')) {
            return 'Morning or late afternoon to avoid peak sun';
        }
        else {
            return 'Any time of day - weather is pleasant';
        }
    }
    getOverallMood(weather) {
        const temp = weather.temperature;
        const description = weather.description.toLowerCase();
        if (temp >= 20 && temp <= 25 && description.includes('sunny')) {
            return 'Perfect weather for outdoor adventures! 🌟';
        }
        else if (temp < 5 || description.includes('storm')) {
            return 'Cozy indoor day ahead! 🏠';
        }
        else if (temp > 30) {
            return 'Hot day - perfect for water activities! 💦';
        }
        else if (description.includes('rain')) {
            return 'Rainy day - great for indoor activities! ☔';
        }
        else {
            return 'Nice weather for various activities! 😊';
        }
    }
    formatActivityResponse(response) {
        let message = `🎯 **Activity Recommendations for ${response.location}**\n\n`;
        message += `🌤️ **Current Weather**: ${response.weather.temperature}°C, ${response.weather.description}\n`;
        message += `💭 **Mood**: ${response.overallMood}\n`;
        message += `⏰ **Best Time**: ${response.bestTimeOfDay}\n\n`;
        message += `**🏆 Top Recommendations:**\n`;
        response.recommendations.forEach((activity, index) => {
            message += `\n${index + 1}. ${activity.emoji} **${activity.name}** (${activity.weatherSuitability}/10)\n`;
            message += `   ${activity.description}\n`;
            message += `   ⏱️ ${activity.duration} | 💰 ${activity.cost} | 🏷️ ${activity.category}\n`;
            if (activity.tips.length > 0) {
                message += `   💡 ${activity.tips[0]}\n`;
            }
        });
        if (response.safetyAlerts.length > 0) {
            message += `\n**⚠️ Safety Alerts:**\n`;
            response.safetyAlerts.forEach(alert => {
                message += `${alert}\n`;
            });
        }
        if (response.generalTips.length > 0) {
            message += `\n**💡 General Tips:**\n`;
            response.generalTips.forEach(tip => {
                message += `${tip}\n`;
            });
        }
        message += `\n*Weather data updated: ${new Date(response.weather.timestamp).toLocaleString()}*`;
        return message;
    }
}
exports.ActivityRecommendationService = ActivityRecommendationService;
