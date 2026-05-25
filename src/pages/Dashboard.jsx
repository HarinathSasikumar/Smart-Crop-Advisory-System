import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { getPestRisk } from '../services/aiEngine.js';
import { useApp } from '../store/appStore.jsx';
import './Dashboard.css';

/* ── Animation variants ── */
const cardVariants = {
  hidden:  { opacity: 0, y: 20 },
  visible: (i) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.08, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  }),
};

const heroVariants = {
  hidden:  { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
};

/* ── Smart Dashboard Cards config ── */
const SMART_CARDS = (weather, pestRisk) => [
  {
    icon: '🌾',
    title: 'Crop Status',
    value: weather?.farmingRating ? weather.farmingRating.toUpperCase() : '—',
    sub: 'Farming conditions',
    variant: 'card-green',
    to: '/crop',
  },
  {
    icon: '🌦️',
    title: 'Weather',
    value: weather ? `${weather.temperature}°C` : '—',
    sub: weather?.description || 'Loading…',
    variant: 'card-blue',
    to: '/',
  },
  {
    icon: '🚨',
    title: 'Risk Level',
    value: pestRisk?.level ? pestRisk.level.toUpperCase() : 'LOW',
    sub: 'Pest & disease risk',
    variant: pestRisk?.level === 'high' ? 'card-red' : pestRisk?.level === 'medium' ? 'card-yellow' : 'card-green',
    to: '/pests',
  },
  {
    icon: '💧',
    title: 'Irrigation',
    value: weather ? (weather.soilMoisture > 60 ? 'Adequate' : 'Needed') : '—',
    sub: `Soil: ${weather?.soilMoisture ?? '—'}%`,
    variant: 'card-yellow',
    to: '/irrigate',
  },
];

const Dashboard = () => {
  const { weather, location, alerts, weatherLoading, weatherError, refreshWeather, farmProfile } = useApp();
  const [pestRisk, setPestRisk] = useState(null);
  const loading = weatherLoading;
  const error   = weatherError;

  useEffect(() => {
    if (weather) {
      setPestRisk(getPestRisk(weather, farmProfile.season));
    }
  }, [weather, farmProfile.season]);

  const getWindDir = (deg) => {
    const dirs = ['N','NE','E','SE','S','SW','W','NW'];
    return dirs[Math.round(deg / 45) % 8];
  };

  const getUVLabel = (uv) => {
    if (uv <= 2) return { label: 'Low',       color: '#00e676' };
    if (uv <= 5) return { label: 'Moderate',  color: '#ffd600' };
    if (uv <= 7) return { label: 'High',      color: '#ff9800' };
    if (uv <= 10)return { label: 'Very High', color: '#ff4444' };
    return               { label: 'Extreme',  color: '#b71c1c' };
  };

  const getFarmingRatingStyle = (rating) => {
    const map = { great: '#00e676', good: '#69f0ae', fair: '#ffd600', poor: '#ff9800', bad: '#ff4444' };
    return map[rating] || '#81c784';
  };

  const today = new Date().toLocaleDateString('en-IN', {
    weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
  });

  if (loading) return <LoadingSkeleton />;

  const smartCards = SMART_CARDS(weather, pestRisk);

  return (
    <div className="dashboard-page">

      {/* ── HERO BANNER ── */}
      <motion.div
        className="dashboard-hero"
        variants={heroVariants}
        initial="hidden"
        animate="visible"
      >
        <div className="hero-content">
          <div className="hero-tag">
            <div className="pulse-dot" />
            RT-SCAS • AI Powered
          </div>
          <h1 className="hero-title">
            AI Farming <span>Intelligence</span>
          </h1>
          <p className="hero-subtitle">Predict • Protect • Grow</p>

          <div className="hero-meta-row">
            <div className="hero-date-badge">
              📅 {today}
            </div>
            <button
              className="btn-icon"
              onClick={refreshWeather}
              title="Refresh weather"
              id="btn-refresh-weather"
            >
              🔄
            </button>
          </div>
        </div>
      </motion.div>

      {/* ── NOTICES ── */}
      <div className="dashboard-body">
        <AnimatePresence>
          {location?.fallback && (
            <motion.div
              className="location-notice"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              📍 Showing data for Delhi — Enable GPS for local weather
            </motion.div>
          )}
          {error && (
            <motion.div
              className="error-notice"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              ⚠️ {error}. Showing cached data.
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── SMART DASHBOARD CARDS ── */}
        <section>
          <div className="dash-section-header">
            <h2>📊 Smart Overview</h2>
          </div>
          <div className="smart-cards-grid">
            {smartCards.map((card, i) => (
              <motion.div
                key={card.title}
                custom={i}
                variants={cardVariants}
                initial="hidden"
                animate="visible"
              >
                <Link
                  to={card.to}
                  className={`glass-card smart-card ${card.variant}`}
                  style={{ textDecoration: 'none' }}
                >
                  <div className="smart-card-icon">{card.icon}</div>
                  <div>
                    <div className="smart-card-title">{card.title}</div>
                    <div className="smart-card-value">{card.value}</div>
                    <div className="smart-card-sub">{card.sub}</div>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </section>

        {/* ── WEATHER HERO CARD ── */}
        {weather && (
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.4 }}
          >
            <div className="dash-section-header">
              <h2>🌤️ Live Weather</h2>
              <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-ghost)' }}>
                📍 {location?.name}
              </span>
            </div>
            <div className="glass-card weather-hero">
              <div className="weather-main">
                <div className="weather-emoji">{weather.emoji}</div>
                <div className="weather-temp-block">
                  <span className="weather-temp">{weather.temperature}°</span>
                  <span className="weather-unit">C</span>
                </div>
                <div className="weather-meta">
                  <p className="weather-desc">{weather.description}</p>
                  <span
                    className="weather-farming-badge"
                    style={{ color: getFarmingRatingStyle(weather.farmingRating) }}
                  >
                    {weather.farmingRating.toUpperCase()} for farming
                  </span>
                </div>
              </div>

              <div className="weather-stats">
                <StatItem icon="💧" value={`${weather.humidity}%`} label="Humidity" />
                <StatItem icon="💨" value={`${weather.windSpeed}km`} label={getWindDir(weather.windDirection)} />
                <StatItem icon="☔" value={`${weather.rainChance}%`} label="Rain" />
                <StatItem icon="🌡️" value={`${weather.feelsLike}°`} label="Feels" />
              </div>
            </div>

            {/* Metrics: Soil + UV */}
            <div className="metrics-grid" style={{ marginTop: 12 }}>
              <div className="glass-card metric-card">
                <div className="metric-header">
                  <span className="metric-icon">🌍</span>
                  <span className="metric-title">Soil Moisture</span>
                </div>
                <div className="metric-value">{weather.soilMoisture}<span style={{ fontSize: '1.2rem', marginLeft: 2 }}>%</span></div>
                <div className="progress-bar">
                  <div
                    className={`progress-fill ${weather.soilMoisture > 70 ? 'info' : weather.soilMoisture > 40 ? '' : 'warning'}`}
                    style={{ width: `${weather.soilMoisture}%` }}
                  />
                </div>
                <p className="metric-hint">
                  {weather.soilMoisture > 70 ? 'Well-watered ✅' : weather.soilMoisture > 40 ? 'Adequate 🟡' : 'Needs irrigation ⚠️'}
                </p>
              </div>
              {(() => {
                const uv = getUVLabel(weather.uvIndex);
                return (
                  <div className="glass-card metric-card">
                    <div className="metric-header">
                      <span className="metric-icon">☀️</span>
                      <span className="metric-title">UV Index</span>
                    </div>
                    <div className="metric-value" style={{ color: uv.color }}>
                      {weather.uvIndex}
                      <span className="metric-sublabel">{uv.label}</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${Math.min(weather.uvIndex * 8, 100)}%`,
                          background: `linear-gradient(90deg, ${uv.color}, ${uv.color}88)`,
                          boxShadow: `0 0 8px ${uv.color}66`,
                        }}
                      />
                    </div>
                    <p className="metric-hint">
                      {weather.uvIndex > 7 ? 'Avoid noon fieldwork 🔥' : 'Safe for work ✅'}
                    </p>
                  </div>
                );
              })()}
            </div>
          </motion.section>
        )}

        {/* ── EMERGENCY ALERT SYSTEM ── */}
        <motion.section
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <div className="dash-section-header">
            <h2>🚨 Emergency Board</h2>
            {alerts.length > 0 && <span className="badge badge-danger">{alerts.length} Alerts</span>}
          </div>

          {alerts.length === 0 ? (
            <div className="glass-card alert-banner alert-success">
              <span className="alert-icon">✅</span>
              <div>
                <strong>All Clear!</strong>
                <p>No immediate weather or soil threats detected.</p>
              </div>
            </div>
          ) : (
            <div className="stack">
              <AnimatePresence>
                {alerts.map((alert, i) => (
                  <motion.div
                    key={i}
                    className={`glass-card alert-banner alert-${alert.type} alert-critical`}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.1 }}
                  >
                    <span className="alert-icon" style={{ animation: 'pulse-ring 1.5s infinite' }}>
                      {alert.icon}
                    </span>
                    <div>
                      <strong style={{ color: 'var(--color-danger)' }}>{alert.title}</strong>
                      <p>{alert.message}</p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </motion.section>

        {/* ── 5-DAY FORECAST ── */}
        {weather?.forecast?.length > 0 && (
          <motion.section
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55 }}
          >
            <div className="dash-section-header">
              <h2>📅 5-Day Forecast</h2>
            </div>
            <div className="forecast-scroll">
              {weather.forecast.map((day, i) => (
                <motion.div
                  key={i}
                  className="glass-card forecast-card"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.55 + i * 0.07 }}
                >
                  <p className="forecast-day">
                    {i === 0 ? 'Today' : new Date(day.date).toLocaleDateString('en-IN', { weekday: 'short' })}
                  </p>
                  <span className="forecast-emoji">{day.emoji}</span>
                  <p className="forecast-max">{day.maxTemp}°</p>
                  <p className="forecast-min">{day.minTemp}°</p>
                  {day.precipitation > 0 && <p className="forecast-rain">💧{day.precipitation}mm</p>}
                </motion.div>
              ))}
            </div>
          </motion.section>
        )}

        {/* ── PEST RISK ── */}
        {pestRisk && (
          <motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            <div className="dash-section-header">
              <h2>🐛 Pest Risk</h2>
              <span className={`badge badge-${pestRisk.level === 'high' ? 'danger' : pestRisk.level === 'medium' ? 'warning' : 'success'}`}>
                {pestRisk.level.toUpperCase()}
              </span>
            </div>
            <div className="glass-card pest-risk-card">
              <p>{pestRisk.advice}</p>
              <div className="pest-tags">
                {pestRisk.pests.map(p => (
                  <span key={p} className="badge badge-warning">{p}</span>
                ))}
              </div>
            </div>
          </motion.section>
        )}

        {/* ── QUICK ACTIONS ── */}
        <motion.section
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.72 }}
          style={{ paddingBottom: 'var(--space-xl)' }}
        >
          <div className="dash-section-header">
            <h2>⚡ Quick Actions</h2>
          </div>
          <div className="quick-actions">
            <QuickAction to="/crop"      icon="🌾" title="Crop Advisory"  desc="AI crop recommendations" />
            <QuickAction to="/irrigate"  icon="💧" title="Irrigation"      desc="Smart watering schedule" />
            <QuickAction to="/pests"     icon="🚨" title="Threats Hub"     desc="Scan pests & risks" />
            <QuickAction to="/assistant" icon="🤖" title="Ask AI"          desc="Voice & text help" />
          </div>
        </motion.section>
      </div>

      {/* ── FLOATING VOICE FAB ── */}
      <Link
        to="/assistant"
        className="voice-fab"
        title="Open Voice Assistant"
        aria-label="Voice Assistant"
      >
        🎤
      </Link>
    </div>
  );
};

/* ── Sub-components ── */
const StatItem = ({ icon, value, label }) => (
  <div className="stat-item">
    <span className="stat-icon">{icon}</span>
    <span className="stat-val">{value}</span>
    <span className="stat-lbl">{label}</span>
  </div>
);

const QuickAction = ({ to, icon, title, desc }) => (
  <Link to={to} className="quick-action-card glass-card" id={`qa-${title.replace(/\s/g,'-').toLowerCase()}`}>
    <span className="qa-icon">{icon}</span>
    <div>
      <h4>{title}</h4>
      <p>{desc}</p>
    </div>
  </Link>
);

const LoadingSkeleton = () => (
  <div className="dashboard-skeleton">
    <div className="skeleton" style={{ height: 180, borderRadius: 20 }} />
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
      {[...Array(4)].map((_, i) => (
        <div key={i} className="skeleton" style={{ height: 110, borderRadius: 20 }} />
      ))}
    </div>
    <div className="skeleton" style={{ height: 200, borderRadius: 20 }} />
    <div className="skeleton" style={{ height: 80, borderRadius: 14 }} />
    <div className="skeleton" style={{ height: 80, borderRadius: 14 }} />
  </div>
);

export default Dashboard;
