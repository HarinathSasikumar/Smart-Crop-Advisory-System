import { useState } from 'react';
import { getIrrigationSchedule } from '../services/aiEngine.js';
import { useApp } from '../store/appStore.jsx';
import crops from '../data/crops.js';
import toast from 'react-hot-toast';
import './IrrigationPlanner.css';

const SOIL_TYPES = ['loam', 'sandy loam', 'clay', 'clay loam', 'sandy', 'silty', 'black', 'red'];

const IrrigationPlanner = () => {
  const { weather, farmProfile, setFarmProfile } = useApp();

  const [form, setForm] = useState({
    cropId:      'rice',
    fieldSize:   farmProfile.fieldSizeAcres || 2,
    soilType:    farmProfile.soilType || 'loam',
  });

  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeDay, setActiveDay] = useState(null);

  const handleGenerate = () => {
    setLoading(true);
    setTimeout(() => {
      const result = getIrrigationSchedule({
        cropId:          form.cropId,
        fieldSizeAcres:  form.fieldSize,
        soilType:        form.soilType,
        currentRainfall: weather?.precipitation ?? 0,
        currentTemp:     weather?.temperature   ?? 28,
      });
      setSchedule(result);
      setLoading(false);
      toast.success('💧 Irrigation schedule generated!');
    }, 900);
  };

  const handleChange = (k, v) => {
    setForm(p => ({ ...p, [k]: v }));
    // Immediately persist to global context
    const profileKeyMap = {
      fieldSize: 'fieldSizeAcres',
      soilType: 'soilType'
    };
    if (profileKeyMap[k]) {
        setFarmProfile(prev => ({ ...prev, [profileKeyMap[k]]: v }));
    }
  };

  const totalSaved = schedule
    ? Math.round((schedule.waterSaved / (schedule.totalLitresPerWeek + schedule.waterSaved)) * 100)
    : 0;

  return (
    <div className="page-wrapper irrigation-page">
      <div className="page-header">
        <h1>💧 Irrigation Planner</h1>
        <p>Smart irrigation scheduling based on crop, soil, and real-time weather</p>
      </div>

      {weather && (
        <div className="weather-context-strip">
          <span>🌧️ Recent rain: {weather.precipitation} mm · 🌡️ {weather.temperature}°C · 💧 {weather.humidity}% humidity</span>
        </div>
      )}

      {/* Form */}
      <div className="irr-form glass-card">
        <h3>🌱 Field Details</h3>

        <div className="form-group">
          <label className="form-label">Select Crop</label>
          <div className="crop-picker">
            {crops.map(c => (
              <button
                key={c.id}
                id={`crop-pick-${c.id}`}
                className={`crop-pick-btn ${form.cropId === c.id ? 'active' : ''}`}
                onClick={() => handleChange('cropId', c.id)}
                style={{ '--ac': c.color }}
              >
                <span>{c.emoji}</span>
                <span>{c.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Soil Type</label>
          <select
            id="irr-soil-select"
            className="form-select"
            value={form.soilType}
            onChange={e => handleChange('soilType', e.target.value)}
          >
            {SOIL_TYPES.map(s => <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Field Size: <strong style={{ color: 'var(--color-primary)' }}>{form.fieldSize} acres</strong></label>
          <input
            type="range"
            id="irr-field-size"
            className="form-range"
            min={0.5} max={50} step={0.5}
            value={form.fieldSize}
            onChange={e => handleChange('fieldSize', Number(e.target.value))}
          />
          <div className="range-labels"><span>0.5 ac</span><span>50 ac</span></div>
        </div>

        <button
          id="btn-generate-schedule"
          className="btn btn-primary full-width"
          onClick={handleGenerate}
          disabled={loading}
        >
          {loading ? <><span className="spin">⏳</span> Calculating…</> : '📅 Generate Schedule'}
        </button>
      </div>

      {/* Results */}
      {schedule && (
        <div className="irr-results fade-in-up">
          {/* Summary Stats */}
          <div className="irr-summary grid-2">
            <div className="irr-stat-card glass-card">
              <span className="irr-stat-icon">💧</span>
              <div className="irr-stat-value">{(schedule.totalLitresPerWeek / 1000).toFixed(1)}K L</div>
              <div className="irr-stat-label">Weekly Need</div>
            </div>
            <div className="irr-stat-card glass-card">
              <span className="irr-stat-icon">🌧️</span>
              <div className="irr-stat-value">{schedule.weeklyNeedMM} mm</div>
              <div className="irr-stat-label">Net After Rain</div>
            </div>
            <div className="irr-stat-card glass-card">
              <span className="irr-stat-icon">🏆</span>
              <div className="irr-stat-value" style={{ color: 'var(--color-primary)' }}>{totalSaved}%</div>
              <div className="irr-stat-label">Water Saved</div>
            </div>
            <div className="irr-stat-card glass-card">
              <span className="irr-stat-icon">⏱️</span>
              <div className="irr-stat-value">{schedule.frequency.split(' ')[0]}</div>
              <div className="irr-stat-label">Frequency</div>
            </div>
          </div>

          {/* Method & Frequency */}
          <div className="irr-method-card glass-card">
            <div className="irr-method-row">
              <span className="irr-method-icon">🚿</span>
              <div>
                <p className="irr-method-label">Recommended Method</p>
                <h4 className="irr-method-value">{schedule.irrigationMethod}</h4>
              </div>
            </div>
            <div className="divider" />
            <div className="irr-method-row">
              <span className="irr-method-icon">🔁</span>
              <div>
                <p className="irr-method-label">Irrigation Frequency</p>
                <h4 className="irr-method-value">{schedule.frequency}</h4>
              </div>
            </div>
            <div className="divider" />
            <div className="irr-method-row">
              <span className="irr-method-icon">🪣</span>
              <div>
                <p className="irr-method-label">Per Session Volume</p>
                <h4 className="irr-method-value">{(schedule.perSessionLitres / 1000).toFixed(1)}K litres</h4>
              </div>
            </div>
          </div>

          {/* 7-Day Schedule Timeline */}
          <div className="section-header">
            <h2>📅 7-Day Schedule</h2>
          </div>
          <div className="irr-timeline">
            {schedule.schedule.map((day, i) => (
              <div
                key={i}
                id={`day-${i}`}
                className={`timeline-day ${day.irrigate ? 'irrigate' : 'skip'} ${activeDay === i ? 'selected' : ''}`}
                onClick={() => setActiveDay(activeDay === i ? null : i)}
              >
                <div className="timeline-day-label">{day.day}</div>
                <div className="timeline-day-icon">
                  {day.irrigate ? '💧' : day.rainfall > 0 ? '🌧️' : '☀️'}
                </div>
                <div className="timeline-day-status">
                  {day.irrigate ? 'Irrigate' : day.rainfall > 0 ? 'Rain' : 'Rest'}
                </div>
                {activeDay === i && day.irrigate && (
                  <div className="timeline-detail fade-in-up">
                    <strong>{(day.litres / 1000).toFixed(1)}K L</strong>
                    <span>Apply early morning</span>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Tips */}
          <div className="section-header" style={{ marginTop: 'var(--space-lg)' }}>
            <h2>💡 Water Saving Tips</h2>
          </div>
          <div className="irr-tips-list stack">
            {schedule.tips.map((tip, i) => (
              <div key={i} className="tip-item glass-card">
                <span className="tip-bullet">→</span>
                <p>{tip}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default IrrigationPlanner;
