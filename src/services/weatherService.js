// Weather Service — OpenWeatherMap free tier
// Uses the free "current weather" endpoint, no API key required for demo
// Replace WEATHER_API_KEY with your key from openweathermap.org (free signup)

const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// Free demo API key from Open-Meteo (no key required)
// We'll use Open-Meteo as the primary source (truly free, no key needed)
const OPEN_METEO_URL = 'https://api.open-meteo.com/v1/forecast';

/**
 * Get coordinates via browser Geolocation API
 */
export const getCoordinates = () => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation not supported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude }),
      () => {
        // Default to Delhi if permission denied
        resolve({ lat: 28.6139, lon: 77.2090, fallback: true });
      },
      { timeout: 8000 }
    );
  });
};

/**
 * Reverse geocode coordinates to city name
 */
export const reverseGeocode = async (lat, lon) => {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lon}`,
      { headers: { 'Accept-Language': 'en' } }
    );
    const data = await res.json();
    const city =
      data.address?.city ||
      data.address?.town ||
      data.address?.village ||
      data.address?.county ||
      'Your Location';
    const state = data.address?.state || '';
    return `${city}${state ? ', ' + state : ''}`;
  } catch {
    return 'Your Location';
  }
};

/**
 * Fetch weather data from Open-Meteo (no API key required)
 */
export const fetchWeather = async (lat, lon) => {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lon,
    current: [
      'temperature_2m',
      'relative_humidity_2m',
      'apparent_temperature',
      'precipitation',
      'wind_speed_10m',
      'wind_direction_10m',
      'weather_code',
      'uv_index',
    ].join(','),
    hourly: 'precipitation_probability',
    daily: [
      'weather_code',
      'temperature_2m_max',
      'temperature_2m_min',
      'precipitation_sum',
      'uv_index_max',
    ].join(','),
    timezone: 'auto',
    forecast_days: 5,
  });

  const res = await fetch(`${OPEN_METEO_URL}?${params}`);
  if (!res.ok) throw new Error('Weather fetch failed');
  const raw = await res.json();
  return parseWeatherResponse(raw);
};

/**
 * Map WMO weather codes to human-readable descriptions and emojis
 */
const WMO_CODES = {
  0: { desc: 'Clear sky', emoji: '☀️', farming: 'great' },
  1: { desc: 'Mainly clear', emoji: '🌤️', farming: 'great' },
  2: { desc: 'Partly cloudy', emoji: '⛅', farming: 'good' },
  3: { desc: 'Overcast', emoji: '☁️', farming: 'fair' },
  45: { desc: 'Foggy', emoji: '🌫️', farming: 'poor' },
  48: { desc: 'Icy fog', emoji: '🌫️', farming: 'poor' },
  51: { desc: 'Light drizzle', emoji: '🌦️', farming: 'fair' },
  53: { desc: 'Drizzle', emoji: '🌧️', farming: 'fair' },
  55: { desc: 'Heavy drizzle', emoji: '🌧️', farming: 'poor' },
  61: { desc: 'Slight rain', emoji: '🌧️', farming: 'fair' },
  63: { desc: 'Moderate rain', emoji: '🌧️', farming: 'poor' },
  65: { desc: 'Heavy rain', emoji: '⛈️', farming: 'bad' },
  71: { desc: 'Slight snow', emoji: '🌨️', farming: 'bad' },
  73: { desc: 'Moderate snow', emoji: '❄️', farming: 'bad' },
  75: { desc: 'Heavy snow', emoji: '❄️', farming: 'bad' },
  80: { desc: 'Showers', emoji: '🌦️', farming: 'fair' },
  81: { desc: 'Rain showers', emoji: '🌧️', farming: 'fair' },
  82: { desc: 'Violent showers', emoji: '⛈️', farming: 'bad' },
  95: { desc: 'Thunderstorm', emoji: '⛈️', farming: 'bad' },
  96: { desc: 'Thunderstorm w/ hail', emoji: '🌩️', farming: 'bad' },
  99: { desc: 'Severe thunderstorm', emoji: '🌩️', farming: 'bad' },
};

const parseWeatherResponse = (raw) => {
  const c = raw.current;
  const wmoCode = c.weather_code;
  const wmo = WMO_CODES[wmoCode] || { desc: 'Unknown', emoji: '🌡️', farming: 'fair' };

  const soilMoisture = estimateSoilMoisture(c.relative_humidity_2m, c.precipitation);

  return {
    temperature: Math.round(c.temperature_2m),
    feelsLike: Math.round(c.apparent_temperature),
    humidity: c.relative_humidity_2m,
    windSpeed: Math.round(c.wind_speed_10m),
    windDirection: c.wind_direction_10m,
    precipitation: c.precipitation,
    uvIndex: c.uv_index ?? 0,
    weatherCode: wmoCode,
    description: wmo.desc,
    emoji: wmo.emoji,
    farmingRating: wmo.farming,
    soilMoisture,
    forecast: parseForecast(raw.daily),
    rainChance: raw.hourly?.precipitation_probability?.[0] ?? 0,
    timezone: raw.timezone_abbreviation,
  };
};

const parseForecast = (daily) => {
  if (!daily) return [];
  return daily.time.slice(0, 5).map((date, i) => {
    const wmo = WMO_CODES[daily.weather_code[i]] || { emoji: '🌡️', desc: 'Unknown' };
    return {
      date,
      maxTemp: Math.round(daily.temperature_2m_max[i]),
      minTemp: Math.round(daily.temperature_2m_min[i]),
      precipitation: daily.precipitation_sum[i],
      uvIndex: daily.uv_index_max[i],
      emoji: wmo.emoji,
      desc: wmo.desc,
    };
  });
};

const estimateSoilMoisture = (humidity, precipitation) => {
  // Rough estimate: combine humidity and recent rain
  const base = humidity * 0.5;
  const rainBonus = Math.min(precipitation * 10, 30);
  return Math.min(Math.round(base + rainBonus), 100);
};

/**
 * Generate farming alerts based on weather data
 */
export const generateAlerts = (weather) => {
  const alerts = [];
  if (!weather) return alerts;

  if (weather.temperature > 38) {
    alerts.push({ type: 'danger', icon: '🌡️', title: 'Heat Stress Alert', message: 'Temperature exceeds 38°C. Increase irrigation frequency and mulch fields.' });
  }
  if (weather.temperature < 10) {
    alerts.push({ type: 'info', icon: '❄️', title: 'Frost Risk', message: 'Low temperature detected. Protect sensitive crops with covers or smoke.' });
  }
  if (weather.humidity > 85) {
    alerts.push({ type: 'warning', icon: '💧', title: 'High Humidity', message: 'Humid conditions favor fungal diseases. Apply preventive fungicides.' });
  }
  if (weather.uvIndex > 7) {
    alerts.push({ type: 'warning', icon: '☀️', title: 'High UV Index', message: `UV Index is ${weather.uvIndex}. Avoid fieldwork between 11 AM – 3 PM.` });
  }
  if (weather.windSpeed > 40) {
    alerts.push({ type: 'danger', icon: '💨', title: 'Strong Winds', message: 'Wind speed exceeds 40 km/h. Avoid spraying pesticides. Stake tall crops.' });
  }
  if (weather.precipitation > 20) {
    alerts.push({ type: 'info', icon: '🌧️', title: 'Heavy Rainfall', message: 'Heavy rain in the area. Ensure field drainage to prevent waterlogging.' });
  }
  if (alerts.length === 0) {
    alerts.push({ type: 'success', icon: '✅', title: 'Conditions Normal', message: 'Current conditions are favorable for farming activities.' });
  }
  return alerts;
};
