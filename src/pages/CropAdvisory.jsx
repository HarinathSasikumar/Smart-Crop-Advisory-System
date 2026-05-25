import { useState, useRef } from 'react';
import { recommendCrops, explainRecommendation } from '../services/aiEngine.js';
import { useApp } from '../store/appStore.jsx';
import toast from 'react-hot-toast';
import './CropAdvisory.css';

/* ── Constants ──────────────────────────────────────────────── */
const SOIL_TYPES = [
  'Loam', 'Sandy Loam', 'Clay', 'Clay Loam',
  'Sandy', 'Silty', 'Silt Loam', 'Black', 'Red',
];
const SEASONS   = ['Kharif', 'Rabi', 'Summer', 'Annual'];
const WATER_OPT = ['Low', 'Medium', 'High'];
const RAINFALL_RANGES = [
  { label: '< 250 mm  (Arid)',        value: 200  },
  { label: '250–500 mm  (Semi-Arid)', value: 375  },
  { label: '500–750 mm  (Moderate)',  value: 625  },
  { label: '750–1000 mm (Sub-Humid)', value: 875  },
  { label: '> 1000 mm  (Humid)',      value: 1300 },
];
const INDIAN_STATES = [
  '', 'Andhra Pradesh', 'Assam', 'Bihar', 'Gujarat', 'Haryana',
  'Himachal Pradesh', 'Jharkhand', 'Karnataka', 'Kerala',
  'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Odisha', 'Punjab', 'Rajasthan', 'Tamil Nadu', 'Telangana',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
];

const FEATURE_LABELS = {
  season:      { label: 'Season', icon: '📅' },
  rainfall:    { label: 'Rainfall', icon: '🌧️' },
  soil:        { label: 'Soil Type', icon: '🌱' },
  temperature: { label: 'Temperature', icon: '🌡️' },
  water:       { label: 'Irrigation', icon: '💧' },
  humidity:    { label: 'Humidity', icon: '💦' },
  location:    { label: 'Location', icon: '📍' },
};

const CATEGORY_COLORS = {
  cereal:     '#ffd600',
  oilseed:    '#ff9100',
  pulse:      '#66bb6a',
  vegetable:  '#ff5252',
  commercial: '#40c4ff',
  millet:     '#ffca28',
  spice:      '#ce93d8',
  fruit:      '#ffee58',
  fiber:      '#e0bfff',
};

/* ── AI Thinking Steps ──────────────────────────────────────── */
const AI_STEPS = [
  '🌾 Loading crop knowledge base…',
  '🔬 Analysing soil & seasonal rules…',
  '🌡️ Evaluating temperature suitability…',
  '🌧️ Computing rainfall fitness curves…',
  '🤖 Running hybrid ML scoring engine…',
  '📊 Ranking & filtering top candidates…',
  '✅ Generating recommendations…',
];

/* ═══════════════════════════════════════════════════════════════
   Component
═══════════════════════════════════════════════════════════════ */
const CropAdvisory = () => {
  const { weather, location: gpsLoc, farmProfile, setFarmProfile } = useApp();

  /* ── Form State ── */
  const [form, setForm] = useState({
    soilType:          farmProfile.soilType          || 'loam',
    season:            farmProfile.season            || 'kharif',
    waterAvailability: farmProfile.waterAvailability || 'medium',
    rainfall:          875,
    temperature:       weather?.temperature ?? 28,
    humidity:          weather?.humidity    ?? 65,
    location:          farmProfile.state             || '',
    fieldSize:         farmProfile.fieldSizeAcres    || 2,
  });

  /* ── Result State ── */
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading]                 = useState(false);
  const [analyzed, setAnalyzed]               = useState(false);
  const [expanded, setExpanded]               = useState(null);
  const [aiStep, setAiStep]                   = useState(0);
  const [activeTab, setActiveTab]             = useState('cards'); // 'cards' | 'table' | 'explain'
  const [explainCrop, setExplainCrop]         = useState(null);
  const resultsRef                            = useRef(null);

  /* ── Handlers ── */
  const handleChange = (key, val) => {
    setForm(p => ({ ...p, [key]: val }));
    if (key === 'fieldSize') setFarmProfile(p => ({ ...p, fieldSizeAcres: val }));
    else if (key === 'location') setFarmProfile(p => ({ ...p, state: val }));
    else setFarmProfile(p => ({ ...p, [key]: val }));
  };

  /* Auto-fill weather temperature & humidity */
  const fillWeather = () => {
    if (!weather) { toast.error('Weather not loaded yet'); return; }
    setForm(p => ({ ...p, temperature: weather.temperature, humidity: weather.humidity }));
    toast.success('🌤️ Live weather values applied!');
  };

  const handleAnalyze = () => {
    setLoading(true);
    setAnalyzed(false);
    setExpanded(null);
    setExplainCrop(null);
    let step = 0;
    setAiStep(0);

    const stepInterval = setInterval(() => {
      step++;
      if (step < AI_STEPS.length) setAiStep(step);
    }, 180);

    setTimeout(() => {
      clearInterval(stepInterval);
      const params = {
        soilType:          form.soilType,
        season:            form.season.toLowerCase(),
        rainfall:          form.rainfall,
        temperature:       form.temperature,
        humidity:          form.humidity,
        waterAvailability: form.waterAvailability.toLowerCase(),
        location:          form.location,
        fieldSize:         form.fieldSize,
      };
      const results = recommendCrops(params, 5);
      setRecommendations(results);
      setLoading(false);
      setAnalyzed(true);
      setActiveTab('cards');
      toast.success(`✅ AI found ${results.length} top crops for your field!`);
      setTimeout(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
    }, AI_STEPS.length * 180 + 300);
  };

  /* SHAP-style explanation for a specific crop */
  const handleExplain = (cropId) => {
    const explanation = explainRecommendation(cropId, {
      soilType:          form.soilType,
      season:            form.season.toLowerCase(),
      rainfall:          form.rainfall,
      temperature:       form.temperature,
      humidity:          form.humidity,
      waterAvailability: form.waterAvailability.toLowerCase(),
      location:          form.location,
    });
    setExplainCrop({ id: cropId, data: explanation });
    setActiveTab('explain');
    setExpanded(null);
  };

  /* ── Render ── */
  return (
    <div className="page-wrapper crop-advisory-page">

      {/* ── Header ── */}
      <div className="ca-header">
        <div className="ca-header-text">
          <h1>🌾 Crop Advisory</h1>
          <p>AI-powered recommendations tailored to your exact field conditions</p>
        </div>
        <div className="ca-header-badge">
          <span>🤖</span>
          <span>Hybrid AI</span>
        </div>
      </div>

      {/* ── Live Weather Strip ── */}
      {weather && (
        <div className="weather-context-strip">
          <span className="pulse-dot" />
          <span>
            📍 {gpsLoc?.name || 'Your Location'} &nbsp;·&nbsp;
            🌡️ {weather.temperature}°C &nbsp;·&nbsp;
            💧 {weather.humidity}% humidity &nbsp;·&nbsp;
            ☁️ {weather.description}
          </span>
        </div>
      )}

      {/* ── Input Card ── */}
      <div className="ca-form glass-card">
        <div className="ca-form-title">
          <span>📋</span>
          <h3>Field Profile</h3>
          {weather && (
            <button className="btn-weather-fill" onClick={fillWeather} title="Auto-fill from live weather">
              ⚡ Use Live Data
            </button>
          )}
        </div>

        <div className="ca-form-grid">

          {/* Soil Type */}
          <div className="form-group">
            <label className="form-label">🌱 Soil Type</label>
            <select
              id="select-soil-type"
              className="form-select"
              value={form.soilType}
              onChange={e => handleChange('soilType', e.target.value.toLowerCase())}
            >
              {SOIL_TYPES.map(s => <option key={s} value={s.toLowerCase()}>{s}</option>)}
            </select>
          </div>

          {/* Season */}
          <div className="form-group">
            <label className="form-label">📅 Season</label>
            <select
              id="select-season"
              className="form-select"
              value={form.season}
              onChange={e => handleChange('season', e.target.value)}
            >
              {SEASONS.map(s => <option key={s} value={s.toLowerCase()}>{s}</option>)}
            </select>
          </div>

          {/* Temperature */}
          <div className="form-group">
            <label className="form-label">
              🌡️ Temperature &nbsp;
              <strong className="form-value">{form.temperature}°C</strong>
            </label>
            <input
              type="range"
              id="range-temperature"
              className="form-range"
              min={5} max={50} step={1}
              value={form.temperature}
              onChange={e => handleChange('temperature', Number(e.target.value))}
            />
            <div className="range-labels"><span>5°C</span><span>50°C</span></div>
          </div>

          {/* Humidity */}
          <div className="form-group">
            <label className="form-label">
              💦 Humidity &nbsp;
              <strong className="form-value">{form.humidity}%</strong>
            </label>
            <input
              type="range"
              id="range-humidity"
              className="form-range"
              min={10} max={100} step={1}
              value={form.humidity}
              onChange={e => handleChange('humidity', Number(e.target.value))}
            />
            <div className="range-labels"><span>10%</span><span>100%</span></div>
          </div>

          {/* Rainfall */}
          <div className="form-group">
            <label className="form-label">🌧️ Annual Rainfall</label>
            <select
              id="select-rainfall"
              className="form-select"
              value={form.rainfall}
              onChange={e => handleChange('rainfall', Number(e.target.value))}
            >
              {RAINFALL_RANGES.map(r => <option key={r.label} value={r.value}>{r.label}</option>)}
            </select>
          </div>

          {/* Location */}
          <div className="form-group">
            <label className="form-label">📍 State / Region</label>
            <select
              id="select-location"
              className="form-select"
              value={form.location}
              onChange={e => handleChange('location', e.target.value)}
            >
              {INDIAN_STATES.map(s => <option key={s} value={s.toLowerCase()}>{s || '— Select State —'}</option>)}
            </select>
          </div>

          {/* Water Availability */}
          <div className="form-group full-width">
            <label className="form-label">💧 Water / Irrigation Availability</label>
            <div className="option-pills" role="group">
              {WATER_OPT.map(w => (
                <button
                  key={w}
                  id={`water-${w.toLowerCase()}`}
                  className={`option-pill ${form.waterAvailability.toLowerCase() === w.toLowerCase() ? 'active' : ''}`}
                  onClick={() => handleChange('waterAvailability', w)}
                >
                  <span className="pill-icon">
                    {w === 'Low' ? '💧' : w === 'Medium' ? '💧💧' : '💧💧💧'}
                  </span>
                  <span>{w}</span>
                  <span className="pill-sub">
                    {w === 'Low' ? 'Rainfed' : w === 'Medium' ? 'Partial Irrig.' : 'Full Irrig.'}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Field Size */}
          <div className="form-group full-width">
            <label className="form-label">
              📐 Field Size &nbsp;
              <strong className="form-value">{form.fieldSize} acres</strong>
            </label>
            <input
              type="range"
              id="range-field-size"
              className="form-range"
              min={0.5} max={50} step={0.5}
              value={form.fieldSize}
              onChange={e => handleChange('fieldSize', Number(e.target.value))}
            />
            <div className="range-labels"><span>0.5 acres</span><span>50 acres</span></div>
          </div>
        </div>

        <button
          id="btn-analyze-crops"
          className="btn btn-primary full-width ca-analyze-btn"
          onClick={handleAnalyze}
          disabled={loading}
        >
          {loading
            ? <><span className="spin">⏳</span> AI Analyzing…</>
            : <><span>🔍</span> Analyze &amp; Get AI Recommendations</>
          }
        </button>
      </div>

      {/* ── AI Thinking Loader ── */}
      {loading && (
        <div className="ai-thinking glass-card">
          <div className="ai-brain-ring">
            <span>🤖</span>
          </div>
          <div className="ai-steps-list">
            {AI_STEPS.map((step, i) => (
              <div
                key={i}
                className={`ai-step ${i <= aiStep ? 'active' : ''} ${i === aiStep ? 'current' : ''}`}
              >
                <span className="ai-step-dot" />
                <span>{step}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Results ── */}
      {analyzed && recommendations.length > 0 && (
        <div className="ca-results fade-in-up" ref={resultsRef}>

          {/* Results Header */}
          <div className="ca-results-header">
            <div>
              <h2>✅ Top Recommendations</h2>
              <p className="ca-results-meta">
                {recommendations.length} crops matched · {form.soilType} soil · {form.season} season · {form.temperature}°C
              </p>
            </div>
            <span className="badge badge-success">{recommendations.length} matches</span>
          </div>

          {/* Tab Switch */}
          <div className="ca-tabs" role="tablist">
            <button
              role="tab"
              className={`ca-tab ${activeTab === 'cards' ? 'active' : ''}`}
              onClick={() => setActiveTab('cards')}
              id="tab-cards"
            >
              🃏 Cards
            </button>
            <button
              role="tab"
              className={`ca-tab ${activeTab === 'table' ? 'active' : ''}`}
              onClick={() => setActiveTab('table')}
              id="tab-table"
            >
              📊 Compare
            </button>
            {explainCrop && (
              <button
                role="tab"
                className={`ca-tab ${activeTab === 'explain' ? 'active' : ''}`}
                onClick={() => setActiveTab('explain')}
                id="tab-explain"
              >
                🧠 Explain AI
              </button>
            )}
          </div>

          {/* ── Cards View ── */}
          {activeTab === 'cards' && (
            <div className="crop-cards stack">
              {recommendations.map((crop, i) => (
                <CropCard
                  key={crop.id}
                  crop={crop}
                  rank={i + 1}
                  expanded={expanded === crop.id}
                  onToggle={() => setExpanded(expanded === crop.id ? null : crop.id)}
                  onExplain={() => handleExplain(crop.id)}
                  delay={i * 70}
                />
              ))}
            </div>
          )}

          {/* ── Comparison Table ── */}
          {activeTab === 'table' && (
            <CompareTable crops={recommendations} />
          )}

          {/* ── AI Explanation (SHAP-style) ── */}
          {activeTab === 'explain' && explainCrop && (
            <ExplainPanel
              crop={recommendations.find(c => c.id === explainCrop.id)}
              explanation={explainCrop.data}
              onBack={() => setActiveTab('cards')}
            />
          )}
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   CropCard Sub-component
═══════════════════════════════════════════════════════════════ */
const CropCard = ({ crop, rank, expanded, onToggle, onExplain, delay }) => {
  const { confidence } = crop;
  const catColor = CATEGORY_COLORS[crop.category] || '#00c853';

  return (
    <div
      className={`crop-card glass-card ${expanded ? 'expanded' : ''}`}
      style={{ animationDelay: `${delay}ms` }}
    >
      {/* Header Row */}
      <div className="crop-card-header" onClick={onToggle}>
        {/* Rank */}
        <div className={`crop-rank rank-${rank}`}>#{rank}</div>

        {/* Icon */}
        <div
          className="crop-icon-bg"
          style={{ background: `${catColor}18`, border: `1.5px solid ${catColor}40` }}
        >
          <span className="crop-emoji" style={{ '--crop-color': catColor }}>{crop.emoji}</span>
        </div>

        {/* Info */}
        <div className="crop-info">
          <h3>{crop.name}</h3>
          <p className="crop-local">{crop.localName}</p>
          <div className="crop-tags">
            <span className="badge badge-info">{crop.seasons[0]}</span>
            <span
              className="badge"
              style={{ background: `${catColor}18`, color: catColor, border: `1px solid ${catColor}30` }}
            >
              {crop.category}
            </span>
            <span className="badge badge-success">{crop.durationDays}d</span>
          </div>
        </div>

        {/* Score */}
        <div className="crop-score-block">
          <div className="crop-score" style={{ color: confidence.color }}>
            {crop.matchScore}%
          </div>
          <div className="confidence-label" style={{ color: confidence.color }}>
            {confidence.icon} {confidence.label}
          </div>
          <div className="progress-bar" style={{ width: 60 }}>
            <div
              className="progress-fill"
              style={{
                width: `${crop.matchScore}%`,
                background: `linear-gradient(90deg, ${confidence.color}, ${confidence.color}aa)`,
              }}
            />
          </div>
          <span className="expand-toggle">{expanded ? '▲' : '▼'}</span>
        </div>
      </div>

      {/* Expanded Body */}
      {expanded && (
        <div className="crop-card-body fade-in-up">
          <p className="crop-desc">{crop.description}</p>

          {/* Stats Row */}
          <div className="crop-stats-row">
            <div className="crop-stat">
              <span className="crop-stat-icon">🌿</span>
              <span className="crop-stat-label">Yield</span>
              <span className="crop-stat-value">{crop.yieldTons} t/ha</span>
            </div>
            <div className="crop-stat">
              <span className="crop-stat-icon">💧</span>
              <span className="crop-stat-label">Water</span>
              <span className="crop-stat-value">{crop.waterMM} mm</span>
            </div>
            <div className="crop-stat">
              <span className="crop-stat-icon">🌡️</span>
              <span className="crop-stat-label">Temp</span>
              <span className="crop-stat-value">{crop.tempMin}–{crop.tempMax}°C</span>
            </div>
            <div className="crop-stat">
              <span className="crop-stat-icon">💰</span>
              <span className="crop-stat-label">MSP</span>
              <span className="crop-stat-value">₹{crop.marketPrice}/q</span>
            </div>
            <div className="crop-stat">
              <span className="crop-stat-icon">📈</span>
              <span className="crop-stat-label">Profit</span>
              <span className="crop-stat-value">₹{(crop.profitPerAcre / 1000).toFixed(0)}k/ac</span>
            </div>
            <div className="crop-stat">
              <span className="crop-stat-icon">🏜️</span>
              <span className="crop-stat-label">Drought</span>
              <span className="crop-stat-value">{'★'.repeat(crop.droughtTolerance)}{'☆'.repeat(5 - crop.droughtTolerance)}</span>
            </div>
          </div>

          {/* AI Reasons */}
          <div className="match-reasons">
            <h5>🤖 Why this crop?</h5>
            {crop.reasons.map((r, j) => (
              <p key={j} className="reason-item">{r}</p>
            ))}
          </div>

          {/* Growing Tips */}
          <div className="crop-tips">
            <h5>📌 Growing Tips</h5>
            <ul>
              {crop.tips.map((tip, j) => <li key={j}>{tip}</li>)}
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="crop-actions">
            <button
              className="btn btn-secondary"
              onClick={e => { e.stopPropagation(); onExplain(); }}
              id={`btn-explain-${crop.id}`}
            >
              🧠 Explain AI Score
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

/* ═══════════════════════════════════════════════════════════════
   Comparison Table Sub-component
═══════════════════════════════════════════════════════════════ */
const CompareTable = ({ crops }) => (
  <div className="compare-table-wrapper glass-card">
    <div className="compare-scroll">
      <table className="compare-table">
        <thead>
          <tr>
            <th>Crop</th>
            <th>Match</th>
            <th>Season</th>
            <th>Water</th>
            <th>Temp (°C)</th>
            <th>Yield (t/ha)</th>
            <th>MSP (₹/q)</th>
            <th>Profit/ac</th>
            <th>Duration</th>
            <th>Drought ★</th>
          </tr>
        </thead>
        <tbody>
          {crops.map((crop, i) => {
            const catColor = CATEGORY_COLORS[crop.category] || '#00c853';
            return (
              <tr key={crop.id} className={i === 0 ? 'top-row' : ''}>
                <td>
                  <div className="ct-crop-cell">
                    <span className="ct-emoji">{crop.emoji}</span>
                    <div>
                      <div className="ct-name">{crop.name}</div>
                      <div className="ct-local">{crop.localName}</div>
                    </div>
                  </div>
                </td>
                <td>
                  <div className="ct-score" style={{ color: crop.confidence.color }}>
                    {crop.matchScore}%
                  </div>
                  <div className="ct-mini-bar">
                    <div
                      className="ct-mini-fill"
                      style={{ width: `${crop.matchScore}%`, background: crop.confidence.color }}
                    />
                  </div>
                </td>
                <td><span className="badge badge-info">{crop.seasons.join('/')}</span></td>
                <td>
                  <span className={`badge badge-${crop.waterNeed === 'high' ? 'info' : crop.waterNeed === 'medium' ? 'success' : 'accent'}`}>
                    {crop.waterNeed}
                  </span>
                </td>
                <td className="ct-number">{crop.tempMin}–{crop.tempMax}</td>
                <td className="ct-number">{crop.yieldTons}</td>
                <td className="ct-number ct-highlight">₹{crop.marketPrice}</td>
                <td className="ct-number ct-highlight">₹{(crop.profitPerAcre / 1000).toFixed(0)}k</td>
                <td className="ct-number">{crop.durationDays}d</td>
                <td className="ct-stars">{'★'.repeat(crop.droughtTolerance)}{'☆'.repeat(5 - crop.droughtTolerance)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   Explain Panel (SHAP-style Feature Breakdown)
═══════════════════════════════════════════════════════════════ */
const ExplainPanel = ({ crop, explanation, onBack }) => {
  if (!crop || !explanation) return null;

  const maxImpact = Math.max(...explanation.map(e => e.impact));

  return (
    <div className="explain-panel glass-card fade-in-up">
      <div className="explain-header">
        <button className="btn btn-secondary" onClick={onBack} id="btn-explain-back">← Back</button>
        <div className="explain-title">
          <span className="explain-emoji">{crop.emoji}</span>
          <div>
            <h3>{crop.name} <span style={{ color: crop.confidence.color }}>{crop.matchScore}%</span></h3>
            <p>AI Feature Importance Breakdown</p>
          </div>
        </div>
      </div>

      <div className="explain-subtitle">
        <p>
          🤖 Simulating <strong>Random Forest feature importance</strong> — each bar shows how much
          that feature contributed to the final confidence score.
        </p>
      </div>

      <div className="explain-features">
        {explanation.map(feat => {
          const meta = FEATURE_LABELS[feat.feature.toLowerCase()] || { label: feat.feature, icon: '📊' };
          const barPct = maxImpact > 0 ? (feat.impact / maxImpact) * 100 : 0;
          const statusClass = feat.status === 'positive' ? 'feat-positive' : feat.status === 'neutral' ? 'feat-neutral' : 'feat-negative';

          return (
            <div key={feat.feature} className={`feat-row ${statusClass}`}>
              <div className="feat-label">
                <span className="feat-icon">{meta.icon}</span>
                <span>{meta.label}</span>
              </div>
              <div className="feat-bar-wrap">
                <div className="feat-bar-bg">
                  <div
                    className="feat-bar-fill"
                    style={{ width: `${barPct}%` }}
                  />
                </div>
                <span className="feat-score">{feat.score}/100</span>
              </div>
              <div className="feat-impact">
                <span className="feat-impact-val">+{feat.impact}</span>
                <span className="feat-weight">({(feat.weight * 100).toFixed(0)}% weight)</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="explain-footer">
        <div className="explain-note">
          <span>ℹ️</span>
          <p>
            This hybrid engine uses <strong>expert agronomic rules</strong> (soil affinity, seasonal calendars)
            combined with <strong>Gaussian scoring curves</strong> for rainfall and temperature — mimicking
            how a trained <em>Random Forest / XGBoost model</em> balances feature importance for crop suitability.
          </p>
        </div>
      </div>
    </div>
  );
};

export default CropAdvisory;
