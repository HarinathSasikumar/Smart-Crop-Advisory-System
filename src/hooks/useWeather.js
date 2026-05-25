// useGeolocation hook
import { useState, useEffect } from 'react';
import { getCoordinates, reverseGeocode, fetchWeather, generateAlerts } from '../services/weatherService.js';

const useWeather = () => {
  const [weather, setWeather] = useState(null);
  const [location, setLocation] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [coords, setCoords] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadWeather = async () => {
    try {
      setLoading(true);
      setError(null);
      const pos = await getCoordinates();
      setCoords(pos);
      const [weatherData, locationName] = await Promise.all([
        fetchWeather(pos.lat, pos.lon),
        reverseGeocode(pos.lat, pos.lon),
      ]);
      setWeather(weatherData);
      setLocation({ name: locationName, lat: pos.lat, lon: pos.lon, fallback: pos.fallback });
      setAlerts(generateAlerts(weatherData));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWeather();
    // Refresh every 15 minutes
    const interval = setInterval(loadWeather, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return { weather, location, alerts, coords, loading, error, refresh: loadWeather };
};

export default useWeather;
