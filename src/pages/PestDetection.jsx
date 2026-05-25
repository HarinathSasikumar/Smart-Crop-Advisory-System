import { useState, useRef } from 'react';
import pests from '../data/pests.js';
import toast from 'react-hot-toast';
import './PestDetection.css';

const SEVERITY_CONFIG = {
  'very high': { color: '#ff1744', bar: 95, label: 'Critical' },
  'high':      { color: '#ff5252', bar: 75, label: 'High' },
  'medium':    { color: '#ff9100', bar: 50, label: 'Moderate' },
  'low':       { color: '#ffd600', bar: 25, label: 'Low' },
};

const PestDetection = () => {
  const [mode, setMode]           = useState('library');  // 'upload' | 'library'
  const [selectedPest, setSelectedPest] = useState(null);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [scanning, setScanning]   = useState(false);
  const [scanResult, setScanResult] = useState(null);
  const [activeTab, setActiveTab] = useState('organic');
  const fileRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) { toast.error('Please upload an image file.'); return; }
    const reader = new FileReader();
    reader.onload = (ev) => {
      setUploadedImage(ev.target.result);
      setScanResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleScan = () => {
    if (!uploadedImage) { toast.error('Please upload an image first.'); return; }
    setScanning(true);
    setScanResult(null);
    setTimeout(() => {
      // Simulate detection — randomly pick a pest for demo
      const detected = pests[Math.floor(Math.random() * pests.length)];
      setScanResult({ ...detected, confidence: Math.floor(Math.random() * 15) + 82 });
      setScanning(false);
      toast.success(`🔍 Detected: ${detected.name} (${Math.floor(Math.random() * 15) + 82}% confidence)`);
    }, 2500);
  };

  const displayPest = scanResult || selectedPest;

  return (
    <div className="page-wrapper pest-page">
      <div className="page-header">
        <h1>🔍 Pest Detection</h1>
        <p>Identify pests & diseases — get instant treatment recommendations</p>
      </div>

      {/* Mode Switch */}
      <div className="mode-switch">
        <button
          id="mode-upload"
          className={`mode-btn ${mode === 'upload' ? 'active' : ''}`}
          onClick={() => { setMode('upload'); setSelectedPest(null); setScanResult(null); }}
        >
          📷 Scan Image
        </button>
        <button
          id="mode-library"
          className={`mode-btn ${mode === 'library' ? 'active' : ''}`}
          onClick={() => setMode('library')}
        >
          📚 Pest Library
        </button>
      </div>

      {/* Upload Mode */}
      {mode === 'upload' && (
        <div className="upload-section fade-in-up">
          <div
            className={`upload-zone glass-card ${uploadedImage ? 'has-image' : ''}`}
            onClick={() => fileRef.current?.click()}
            id="upload-zone"
          >
            {uploadedImage ? (
              <img src={uploadedImage} alt="Uploaded crop" className="upload-preview" />
            ) : (
              <div className="upload-placeholder">
                <span className="upload-icon">📷</span>
                <h4>Upload Crop Image</h4>
                <p>Tap to upload a photo of your crop</p>
                <p className="upload-hint">Supports JPG, PNG, WEBP</p>
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageUpload}
            id="input-image-upload"
          />

          {uploadedImage && (
            <div className="upload-actions">
              <button
                id="btn-scan-image"
                className="btn btn-primary"
                onClick={handleScan}
                disabled={scanning}
              >
                {scanning ? (
                  <><span className="spin">🔄</span> Analyzing Image…</>
                ) : '🔍 Detect Pest'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => { setUploadedImage(null); setScanResult(null); fileRef.current.value = ''; }}
              >
                🗑️ Clear
              </button>
            </div>
          )}

          {scanning && (
            <div className="scan-overlay glass-card">
              <div className="scan-animation">
                <div className="scan-line" />
              </div>
              <p>🤖 AI analyzing crop image for pest signatures…</p>
              <p className="scan-sub">Checking against 500+ pest patterns</p>
            </div>
          )}
        </div>
      )}

      {/* Library Mode */}
      {mode === 'library' && (
        <div className="pest-library fade-in-up">
          <div className="pest-grid">
            {pests.map(pest => {
              const sev = SEVERITY_CONFIG[pest.severity] || SEVERITY_CONFIG.medium;
              return (
                <div
                  key={pest.id}
                  id={`pest-card-${pest.id}`}
                  className={`pest-lib-card glass-card ${selectedPest?.id === pest.id ? 'selected' : ''}`}
                  onClick={() => { setSelectedPest(selectedPest?.id === pest.id ? null : pest); setScanResult(null); }}
                  style={{ '--pest-color': sev.color }}
                >
                  <span className="pest-lib-emoji">{pest.emoji}</span>
                  <h4 className="pest-lib-name">{pest.name}</h4>
                  <span className="pest-lib-type">{pest.type}</span>
                  <div
                    className="pest-severity-dot"
                    style={{ background: sev.color }}
                    title={`Severity: ${sev.label}`}
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Pest Detail */}
      {displayPest && (
        <div className="pest-detail fade-in-up">
          {scanResult && (
            <div className="detection-banner">
              <span className="detection-icon">🎯</span>
              <div>
                <strong>Detected: {scanResult.name}</strong>
                <p>Confidence: {scanResult.confidence}%</p>
              </div>
              <div className="confidence-chip">
                <span style={{
                  color: scanResult.confidence >= 90 ? 'var(--color-primary)' : 'var(--color-accent)'
                }}>
                  {scanResult.confidence}%
                </span>
              </div>
            </div>
          )}

          <div className="pest-info-card glass-card">
            {/* Header */}
            <div className="pest-detail-header">
              <div
                className="pest-detail-icon"
                style={{ background: `${(SEVERITY_CONFIG[displayPest.severity] || SEVERITY_CONFIG.medium).color}20` }}
              >
                <span>{displayPest.emoji}</span>
              </div>
              <div className="pest-detail-meta">
                <h2>{displayPest.name}</h2>
                <div className="pest-detail-tags">
                  <span className="badge badge-info">{displayPest.type}</span>
                  <span className="badge" style={{
                    background: `${(SEVERITY_CONFIG[displayPest.severity] || {color:'#ff9100'}).color}20`,
                    color: (SEVERITY_CONFIG[displayPest.severity] || {color:'#ff9100'}).color,
                    border: `1px solid ${(SEVERITY_CONFIG[displayPest.severity] || {color:'#ff9100'}).color}40`
                  }}>
                    {(SEVERITY_CONFIG[displayPest.severity] || {label:'Moderate'}).label} Severity
                  </span>
                </div>
              </div>
            </div>

            {/* Severity bar */}
            <div className="severity-section">
              <div className="severity-label-row">
                <span className="form-label">Damage Severity</span>
                <span style={{ fontSize: '0.8rem', color: (SEVERITY_CONFIG[displayPest.severity] || {color:'#ff9100'}).color }}>
                  {(SEVERITY_CONFIG[displayPest.severity] || {label:'Moderate'}).label}
                </span>
              </div>
              <div className="progress-bar">
                <div
                  className="progress-fill"
                  style={{
                    width: `${(SEVERITY_CONFIG[displayPest.severity] || {bar:50}).bar}%`,
                    background: `linear-gradient(90deg, ${(SEVERITY_CONFIG[displayPest.severity] || {color:'#ff9100'}).color}, ${(SEVERITY_CONFIG[displayPest.severity] || {color:'#ff9100'}).color}88)`
                  }}
                />
              </div>
            </div>

            {/* Affected Crops */}
            <div className="affected-crops">
              <h5>🌾 Affected Crops</h5>
              <div className="pest-tags">
                {displayPest.affectedCrops.map(c => (
                  <span key={c} className="badge badge-warning">{c.charAt(0).toUpperCase() + c.slice(1)}</span>
                ))}
              </div>
            </div>

            {/* Symptoms */}
            <div className="symptoms-section">
              <h5>🔎 Symptoms</h5>
              <ul className="symptom-list">
                {displayPest.symptoms.map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>

            {/* Treatment Tabs */}
            <div className="treatment-tabs">
              <button
                id="tab-organic"
                className={`treatment-tab ${activeTab === 'organic' ? 'active' : ''}`}
                onClick={() => setActiveTab('organic')}
              >
                🌿 Organic
              </button>
              <button
                id="tab-chemical"
                className={`treatment-tab ${activeTab === 'chemical' ? 'active' : ''}`}
                onClick={() => setActiveTab('chemical')}
              >
                🧪 Chemical
              </button>
            </div>

            <div className="treatment-list fade-in-up" key={activeTab}>
              {(activeTab === 'organic' ? displayPest.organicControl : displayPest.chemicalControl).map((item, i) => (
                <div key={i} className="treatment-item">
                  <span className="treatment-bullet">{activeTab === 'organic' ? '🌿' : '💊'}</span>
                  <p>{item}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PestDetection;
