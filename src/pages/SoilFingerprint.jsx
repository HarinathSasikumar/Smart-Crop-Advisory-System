import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useApp } from '../store/appStore.jsx';
import toast from 'react-hot-toast';
import './SoilFingerprint.css';

/* ── Circular SVG Ring ── */
const CircularRing = ({ score, color }) => {
  const r = 72;
  const cx = 90;
  const cy = 90;
  const circumference = 2 * Math.PI * r;
  const filled = circumference - (circumference * score) / 100;

  return (
    <div className="ring-container" style={{ width: 180, height: 180 }}>
      <svg className="ring-svg" viewBox="0 0 180 180">
        <circle
          className="ring-bg"
          cx={cx} cy={cy} r={r}
          strokeDasharray={circumference}
          strokeDashoffset={0}
        />
        <motion.circle
          className="ring-fill"
          cx={cx} cy={cy} r={r}
          strokeDasharray={circumference}
          stroke={color}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: filled }}
          transition={{ duration: 1.4, ease: [0.25, 0.46, 0.45, 0.94] }}
        />
      </svg>
      <div className="ring-text-group">
        <span className="ring-score" style={{ color }}>{score}</span>
        <span className="ring-max-label">/ 100</span>
        <span className="ring-label">Soil Score</span>
      </div>
    </div>
  );
};

/* ── Custom Recharts Tooltip ── */
const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.[0]) return null;
  return (
    <div className="custom-tooltip">
      <p className="custom-tooltip-label">{label}</p>
      <p className="custom-tooltip-value">{payload[0].value}</p>
    </div>
  );
};

const NPK_COLORS = {
  N: '#29b6f6',
  P: '#ffd600',
  K: '#00e676',
};

const SoilFingerprint = () => {
  const { farmProfile, setFarmProfile } = useApp();
  const [analyzing, setAnalyzing] = useState(false);

  const score   = farmProfile.soilScore || 72;
  const { n = 58, p = 34, k = 71 } = farmProfile.npk || {};
  const history = farmProfile.soilHistory || [];

  const handleReanalyze = () => {
    setAnalyzing(true);
    setTimeout(() => {
      const newScore = Math.min(100, Math.max(10, score + Math.floor(Math.random() * 7) - 3));
      const newNPK = {
        n: Math.min(100, Math.max(10, n + Math.floor(Math.random() * 10) - 5)),
        p: Math.min(100, Math.max(10, p + Math.floor(Math.random() * 10) - 5)),
        k: Math.min(100, Math.max(10, k + Math.floor(Math.random() * 10) - 5)),
      };
      const dt = new Date();
      setFarmProfile(prev => ({
        ...prev,
        soilScore: newScore,
        npk: newNPK,
        soilHistory: [
          ...prev.soilHistory.slice(-5),
          { month: dt.toLocaleString('default', { month: 'short' }), score: newScore },
        ],
      }));
      setAnalyzing(false);
      toast.success('🌿 Soil Profile updated successfully.');
    }, 1500);
  };

  const getScoreColor  = (v) => v >= 80 ? '#00e676' : v >= 50 ? '#ffd600' : '#ff4444';
  const getStatusText  = (v) => v >= 80 ? 'Excellent Health 🌿' : v >= 50 ? 'Moderate — Needs Fertilizer ⚠️' : 'Critical — Action Required 🚨';

  const color = getScoreColor(score);

  /* NPK bar chart data */
  const npkData = [
    { name: 'Nitrogen (N)', value: n,   key: 'N' },
    { name: 'Phosphorus (P)', value: p, key: 'P' },
    { name: 'Potassium (K)', value: k,  key: 'K' },
  ];

  /* History bar chart data */
  const historyData = history.map(h => ({ name: h.month, score: h.score }));

  /* Insights */
  const insights = [];
  if (n < 40) insights.push({ text: 'Low Nitrogen — Add Urea or compost', color: '#ff4444', bg: 'rgba(255,68,68,0.08)' });
  if (p < 30) insights.push({ text: 'Low Phosphorus — Root growth may suffer', color: '#ff9800', bg: 'rgba(255,152,0,0.08)' });
  if (k < 50) insights.push({ text: 'Low Potassium — Crop yield may reduce', color: '#ffd600', bg: 'rgba(255,214,0,0.08)' });
  if (insights.length === 0) insights.push({ text: 'Nutrient levels are balanced ✅', color: '#00e676', bg: 'rgba(0,230,118,0.08)' });

  const cardAnim = (i) => ({
    initial:  { opacity: 0, y: 20 },
    animate:  { opacity: 1, y: 0 },
    transition: { delay: i * 0.1, duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] },
  });

  return (
    <div className="page-wrapper soil-page">
      <motion.div className="page-header" {...cardAnim(0)}>
        <h1>🌿 Soil Health Identity</h1>
        <p>Digital Aadhaar for: <strong>{farmProfile.fieldSizeAcres} Acres ({farmProfile.soilType})</strong></p>
      </motion.div>

      {/* ── Circular Health Ring ── */}
      <motion.div className="glass-card soil-gauge-card" {...cardAnim(1)}>
        <CircularRing score={score} color={color} />
        <div className="soil-status-text" style={{ color }}>
          {getStatusText(score)}
        </div>
        <div className="soil-insights">
          {insights.map((ins, i) => (
            <span
              key={i}
              className="soil-insight-chip"
              style={{ color: ins.color, background: ins.bg, borderColor: ins.color + '44' }}
            >
              {ins.text}
            </span>
          ))}
        </div>
        <button
          className="btn btn-secondary full-width"
          onClick={handleReanalyze}
          disabled={analyzing}
          id="btn-soil-scan"
        >
          {analyzing ? <><span className="spin">⟳</span> Scanning…</> : '🔄 Run New Soil Scan'}
        </button>
      </motion.div>

      {/* ── NPK Bar Chart ── */}
      <motion.div className="glass-card npk-card" {...cardAnim(2)}>
        <h3>🧪 Nutrient Breakdown (NPK)</h3>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={npkData} barCategoryGap="30%">
            <XAxis
              dataKey="name"
              tick={{ fill: 'var(--text-muted)', fontSize: 11, fontFamily: 'Inter' }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              domain={[0, 100]}
              tick={{ fill: 'var(--text-ghost)', fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              width={28}
            />
            <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,230,118,0.05)' }} />
            <Bar dataKey="value" radius={[6, 6, 0, 0]} maxBarSize={56}>
              {npkData.map((entry) => (
                <Cell
                  key={entry.key}
                  fill={NPK_COLORS[entry.key]}
                  fillOpacity={0.85}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>

        {/* Classic bar rows too */}
        <div style={{ marginTop: 'var(--space-md)' }}>
          {[
            { label: 'N', name: 'itrogen',    value: n, color: n < 40 ? '#ff4444' : '#29b6f6' },
            { label: 'P', name: 'hosphorus',  value: p, color: p < 30 ? '#ff9800' : '#ffd600' },
            { label: 'K', name: 'otassium',   value: k, color: k < 50 ? '#ff9800' : '#00e676' },
          ].map(row => (
            <div key={row.label} className="npk-row">
              <div className="npk-label"><span>{row.label}</span>{row.name}</div>
              <div className="npk-bar-bg">
                <motion.div
                  className="npk-bar-fill"
                  style={{ background: row.color, boxShadow: `0 0 8px ${row.color}66` }}
                  initial={{ width: 0 }}
                  animate={{ width: `${row.value}%` }}
                  transition={{ duration: 1, ease: [0.25, 0.46, 0.45, 0.94], delay: 0.3 }}
                />
              </div>
              <div className="npk-val">{row.value}%</div>
            </div>
          ))}
        </div>

        <div className="npk-warning">
          {n < 40 && <p>⚠️ Low Nitrogen: Add Urea or organic compost.</p>}
          {p < 30 && <p>⚠️ Low Phosphorus: Root growth may be stunted. Add DAP.</p>}
        </div>
      </motion.div>

      {/* ── History Chart ── */}
      {historyData.length > 0 && (
        <motion.div className="glass-card history-card fade-in-up" {...cardAnim(3)}>
          <h3>📈 Soil Score History</h3>
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={historyData} barCategoryGap="35%">
              <XAxis
                dataKey="name"
                tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: 'var(--text-ghost)', fontSize: 10 }}
                axisLine={false}
                tickLine={false}
                width={28}
              />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(0,230,118,0.05)' }} />
              <Bar dataKey="score" radius={[6, 6, 0, 0]} maxBarSize={44}>
                {historyData.map((entry, i) => (
                  <Cell
                    key={i}
                    fill={getScoreColor(entry.score)}
                    fillOpacity={0.80}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      )}
    </div>
  );
};

export default SoilFingerprint;
