export interface WeatherData {
  city: string;
  country: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  pressure: number;
  description: string;
  icon: string;
  windSpeed: number;
  windDirection: number;
  visibility: number;
  uvIndex?: number;
  timestamp: number;
}

export interface WeatherError {
  code: string;
  message: string;
}

                                                                                                                                                                
interface OpenWeatherMapResponse {
  name: string;
  sys: {
    country: string;
  };
  main: {
    temp: number;
    feels_like: number;
    humidity: number;
    pressure: number;
  };
  weather: Array<{
    description: string;
    icon: string;
  }>;
  wind: {
    speed: number;
    deg: number;
  };
  visibility?: number;
}

export class WeatherService {
  private apiKey: string;
  private baseUrl = 'https://api.openweathermap.org/data/2.5/weather';

  constructor(apiKey?: string) {
    // Use environment variable or fallback to demo key
    this.apiKey = apiKey || process.env.OPENWEATHER_API_KEY || 'demo';
  }

  async getWeatherByCity(city: string): Promise<WeatherData> {
    if (this.apiKey === 'demo') {
      // Return mock data for demo purposes
      return this.getMockWeatherData(city);
    }

    try {
      const response = await fetch(
        `${this.baseUrl}?q=${encodeURIComponent(city)}&appid=${this.apiKey}&units=metric`
      );

      if (!response.ok) {
        if (response.status === 404) {
          throw new Error(`City "${city}" not found`);
        }
        if (response.status === 401) {
          throw new Error('Invalid API key');
        }
        throw new Error(`Weather API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.transformWeatherData(data);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to fetch weather data');
    }
  }

  async getWeatherByCoordinates(lat: number, lon: number): Promise<WeatherData> {
    if (this.apiKey === 'demo') {
      return this.getMockWeatherData(`Location (${lat}, ${lon})`);
    }

    try {
      const response = await fetch(
        `${this.baseUrl}?lat=${lat}&lon=${lon}&appid=${this.apiKey}&units=metric`
      );

      if (!response.ok) {
        throw new Error(`Weather API error: ${response.statusText}`);
      }

      const data = await response.json();
      return this.transformWeatherData(data);
    } catch (error) {
      if (error instanceof Error) {
        throw error;
      }
      throw new Error('Failed to fetch weather data');
    }
  }

  private transformWeatherData(data: OpenWeatherMapResponse): WeatherData {
    return {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      pressure: data.main.pressure,
      description: data.weather[0].description,
      icon: data.weather[0].icon,
      windSpeed: data.wind.speed,
      windDirection: data.wind.deg,
      visibility: data.visibility ? Math.round(data.visibility / 1000) : 0,
      timestamp: Date.now()
    };
  }

  private getMockWeatherData(city: string): WeatherData {
    // Generate consistent mock data based on city name
    const seed = city.toLowerCase().split('').reduce((a, b) => a + b.charCodeAt(0), 0);
    const random = (seed % 100) / 100;
    
    const temperatures = [15, 20, 25, 30, 35];
    const descriptions = ['sunny', 'cloudy', 'partly cloudy', 'rainy', 'clear'];
    const icons = ['01d', '02d', '03d', '04d', '10d'];
    
    const tempIndex = Math.floor(random * temperatures.length);
    const descIndex = Math.floor(random * descriptions.length);
    
    return {
      city: city,
      country: 'US',
      temperature: temperatures[tempIndex],
      feelsLike: temperatures[tempIndex] + Math.floor((random - 0.5) * 4),
      humidity: Math.floor(40 + random * 40),
      pressure: Math.floor(1000 + random * 50),
      description: descriptions[descIndex],
      icon: icons[descIndex],
      windSpeed: Math.round(random * 10 * 10) / 10,
      windDirection: Math.floor(random * 360),
      visibility: Math.floor(5 + random * 15),
      timestamp: Date.now()
    };
  }

  formatWeatherMessage(weather: WeatherData): string {
    const windDirection = this.getWindDirection(weather.windDirection);
    const emoji = this.getWeatherEmoji(weather.icon);
    
    return `${emoji} **Weather in ${weather.city}, ${weather.country}**

🌡️ **Temperature**: ${weather.temperature}°C (feels like ${weather.feelsLike}°C)
☁️ **Conditions**: ${weather.description}
💧 **Humidity**: ${weather.humidity}%
🔽 **Pressure**: ${weather.pressure} hPa
💨 **Wind**: ${weather.windSpeed} m/s ${windDirection}
👁️ **Visibility**: ${weather.visibility} km

*Last updated: ${new Date(weather.timestamp).toLocaleString()}*`;
  }

  private getWindDirection(degrees: number): string {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    const index = Math.round(degrees / 22.5) % 16;
    return directions[index];
  }

  private getWeatherEmoji(icon: string): string {
    const emojiMap: Record<string, string> = {
      '01d': '☀️', '01n': '🌙',
      '02d': '⛅', '02n': '☁️',
      '03d': '☁️', '03n': '☁️',
      '04d': '☁️', '04n': '☁️',
      '09d': '🌧️', '09n': '🌧️',
      '10d': '🌦️', '10n': '🌧️',
      '11d': '⛈️', '11n': '⛈️',
      '13d': '❄️', '13n': '❄️',
      '50d': '🌫️', '50n': '🌫️'
    };
    return emojiMap[icon] || '🌤️';
  }
}
