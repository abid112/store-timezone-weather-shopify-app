// Weather service with in-memory caching

interface WeatherData {
  temp_c: number;
  temp_f: number;
  condition: string;
  icon: string;
  humidity: string;
  wind: string;
}

interface CacheEntry {
  data: WeatherData;
  timestamp: number;
}

const weatherCache = new Map<string, CacheEntry>();
const CACHE_TTL = 10 * 60 * 1000; // 10 minutes

export async function getWeather(lat?: string | null, lon?: string | null): Promise<WeatherData> {
  const cacheKey = lat && lon ? `${lat},${lon}` : "default";
  
  const cached = weatherCache.get(cacheKey);
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  // Mock weather data for development
  // In production, replace with actual API call to OpenWeatherMap or WeatherAPI
  // Example:
  // const apiKey = process.env.WEATHER_API_KEY;
  // const response = await axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${apiKey}`);
  
  const mockData: WeatherData = {
    temp_c: Math.round(15 + Math.random() * 15),
    temp_f: 0, // Will be calculated
    condition: ["Sunny", "Partly Cloudy", "Cloudy", "Rainy"][Math.floor(Math.random() * 4)],
    icon: ["☀️", "⛅", "☁️", "🌧️"][Math.floor(Math.random() * 4)],
    humidity: `${Math.round(30 + Math.random() * 50)}%`,
    wind: `${Math.round(5 + Math.random() * 20)} km/h`,
  };
  
  mockData.temp_f = Math.round(mockData.temp_c * 9 / 5 + 32);

  weatherCache.set(cacheKey, {
    data: mockData,
    timestamp: Date.now(),
  });

  return mockData;
}
