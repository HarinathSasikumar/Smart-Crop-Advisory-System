// App State Context — single weather fetch shared across all pages
import { createContext, useContext, useState, useEffect } from 'react';
import { getCoordinates, reverseGeocode, fetchWeather, generateAlerts } from '../services/weatherService.js';

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [language, setLanguage] = useState(
    () => localStorage.getItem('rtscas_lang') || 'en'
  );
  const [farmProfile, setFarmProfile] = useState(() => {
    try {
      const saved = localStorage.getItem('rtscas_profile');
      let parsed = saved ? JSON.parse(saved) : {};
      return {
        soilType: parsed.soilType || 'loam',
        fieldSizeAcres: parsed.fieldSizeAcres || 2,
        season: parsed.season || 'kharif',
        waterAvailability: parsed.waterAvailability || 'medium',
        state: parsed.state || '',
        farmerName: parsed.farmerName || '',
        soilScore: parsed.soilScore || 78,
        npk: parsed.npk || { n: 45, p: 30, k: 60 },
        soilHistory: parsed.soilHistory || [
          { month: 'Jan', score: 85 },
          { month: 'Feb', score: 82 },
          { month: 'Mar', score: 78 }
        ],
        activeCrop: parsed.activeCrop || 'rice',
        plantingDate: parsed.plantingDate || new Date().toISOString()
      };
    } catch { 
      return { 
        soilType: 'loam', fieldSizeAcres: 2, season: 'kharif', waterAvailability: 'medium', state: '', farmerName: '',
        soilScore: 78, npk: { n: 45, p: 30, k: 60 },
        soilHistory: [{ month: 'Jan', score: 85 }, { month: 'Feb', score: 82 }, { month: 'Mar', score: 78 }],
        activeCrop: 'rice', plantingDate: new Date().toISOString()
      }; 
    }
  });

  // Persist to localStorage on change
  useEffect(() => { localStorage.setItem('rtscas_lang', language); }, [language]);
  useEffect(() => { localStorage.setItem('rtscas_profile', JSON.stringify(farmProfile)); }, [farmProfile]);

  // Shared weather state — fetched once for the whole app
  const [weather, setWeather]   = useState(null);
  const [location, setLocation] = useState(null);
  const [alerts, setAlerts]     = useState([]);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError]     = useState(null);

  const loadWeather = async () => {
    try {
      setWeatherLoading(true);
      setWeatherError(null);
      const pos = await getCoordinates();
      const [weatherData, locationName] = await Promise.all([
        fetchWeather(pos.lat, pos.lon),
        reverseGeocode(pos.lat, pos.lon),
      ]);
      setWeather(weatherData);
      setLocation({ name: locationName, lat: pos.lat, lon: pos.lon, fallback: pos.fallback });
      setAlerts(generateAlerts(weatherData));
    } catch (err) {
      setWeatherError(err.message);
    } finally {
      setWeatherLoading(false);
    }
  };

  useEffect(() => {
    loadWeather();
    const interval = setInterval(loadWeather, 15 * 60 * 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider value={{
      language, setLanguage,
      farmProfile, setFarmProfile,
      weather, location, alerts,
      weatherLoading, weatherError,
      refreshWeather: loadWeather,
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
