// ============================================================
// AI Recommendation Engine — RT-SCAS v2
// Hybrid: Rule-Based (Expert System) + ML Simulation
// (Random Forest / XGBoost style weighted feature scoring)
// ============================================================
import crops from '../data/crops.js';

// ── Feature Weights (simulating RF feature importance) ──────
// These mirror what an XGBoost model trained on Indian agri data
// would learn as feature importance scores (sum to 1.0)
const FEATURE_WEIGHTS = {
  season:            0.25,  // Highest — seasonal mismatch = crop failure
  rainfall:          0.18,  // Critical water availability
  soilType:          0.16,  // Rooting medium compatibility
  temperature:       0.15,  // Physiological requirement
  waterAvailability: 0.12,  // Irrigation infrastructure
  humidity:          0.08,  // Disease & crop stress risk
  location:          0.04,  // Regional suitability hint
  fieldSize:         0.02,  // Crop-specific scale consideration
};

// ── Expert Rule Tables ───────────────────────────────────────
const SOIL_AFFINITY = {
  // PRIMARY affinity (ideal soil → crop)
  clay:        ['rice', 'cotton', 'sugarcane', 'wheat'],
  loam:        ['wheat', 'maize', 'soybean', 'tomato', 'onion', 'mustard', 'sugarcane', 'sunflower', 'turmeric', 'banana', 'moong', 'capsicum'],
  'sandy loam':['maize', 'soybean', 'tomato', 'groundnut', 'onion', 'mustard', 'wheat', 'bajra', 'ragi', 'sunflower', 'potato', 'moong', 'capsicum'],
  'clay loam': ['wheat', 'maize', 'sugarcane', 'soybean', 'cotton', 'chickpea', 'lentil', 'sunflower', 'banana', 'turmeric'],
  silty:       ['rice', 'wheat', 'lentil'],
  'silt loam': ['maize', 'onion', 'tomato', 'potato', 'sunflower', 'capsicum'],
  sandy:       ['groundnut', 'bajra'],
  red:         ['groundnut', 'tomato', 'ragi', 'jowar', 'turmeric', 'ginger'],
  black:       ['cotton', 'sugarcane', 'soybean', 'jowar', 'chickpea'],
};

const LOCATION_HINTS = {
  // region → boosted crops (rule-based geo-expertise)
  'punjab':     ['wheat', 'rice', 'maize', 'potato', 'sugarcane'],
  'haryana':    ['wheat', 'rice', 'sugarcane', 'mustard'],
  'up':         ['wheat', 'sugarcane', 'potato', 'rice', 'mustard'],
  'madhya pradesh': ['soybean', 'wheat', 'jowar', 'chickpea', 'cotton'],
  'maharashtra':['cotton', 'sugarcane', 'soybean', 'jowar', 'onion'],
  'gujarat':    ['cotton', 'groundnut', 'bajra', 'wheat'],
  'rajasthan':  ['bajra', 'jowar', 'mustard', 'groundnut', 'wheat'],
  'andhra pradesh': ['rice', 'maize', 'groundnut', 'cotton', 'ragi'],
  'telangana':  ['rice', 'cotton', 'maize', 'soybean', 'sunflower'],
  'karnataka':  ['ragi', 'jowar', 'maize', 'groundnut', 'sugarcane', 'banana'],
  'tamil nadu': ['rice', 'sugarcane', 'banana', 'groundnut', 'turmeric'],
  'kerala':     ['rice', 'banana', 'ginger', 'turmeric'],
  'west bengal':['rice', 'wheat', 'potato', 'onion', 'mustard'],
  'bihar':      ['wheat', 'rice', 'maize', 'lentil', 'potato'],
  'odisha':     ['rice', 'maize', 'groundnut', 'ragi'],
  'assam':      ['rice', 'ginger', 'turmeric', 'banana'],
};

// ── Scoring Functions ────────────────────────────────────────

/**
 * Season Score (0–100)
 * Rule: Perfect season match → max score; annual crops get partial; off-season = heavy penalty
 */
const scoreseason = (crop, season) => {
  const s = season.toLowerCase();
  if (crop.seasons.includes(s)) return 100;
  if (crop.seasons.includes('annual')) return 65;  // Annual crops are flexible
  // Cross-season partial compatibility
  if (s === 'kharif' && crop.seasons.includes('rabi')) return 15;
  return 0;
};

/**
 * Rainfall Score (0–100)
 * Gaussian bell curve centered on crop's optimal range
 */
const scoreRainfall = (crop, rainfall) => {
  const mid = (crop.rainfallMin + crop.rainfallMax) / 2;
  const range = crop.rainfallMax - crop.rainfallMin;

  if (rainfall >= crop.rainfallMin && rainfall <= crop.rainfallMax) {
    // Inside optimal range — bell curve for closeness to mid
    const deviation = Math.abs(rainfall - mid) / (range / 2);
    return Math.round(100 - deviation * 20);
  }
  // Outside range — distance penalty
  const overMin = Math.max(0, crop.rainfallMin - rainfall);
  const overMax = Math.max(0, rainfall - crop.rainfallMax);
  const miss = Math.max(overMin, overMax);
  return Math.max(0, Math.round(100 - (miss / 200) * 100));
};

/**
 * Soil Score (0–100)
 * Expert-table primary + crop soilType array secondary
 */
const scoreSoil = (crop, soilType) => {
  const soil = soilType.toLowerCase();
  const primary = SOIL_AFFINITY[soil] || [];
  if (primary.includes(crop.id)) return 100;
  if (crop.soilTypes.some(s => soil.includes(s) || s.includes(soil))) return 60;
  return 10; // wrong soil but not catastrophic
};

/**
 * Temperature Score (0–100)
 * Gaussian bell curve centered on crop's optimal temperature
 */
const scoreTemperature = (crop, temp) => {
  if (temp >= crop.tempMin && temp <= crop.tempMax) {
    const deviation = Math.abs(temp - crop.tempOptimal) / ((crop.tempMax - crop.tempMin) / 2 || 1);
    return Math.round(100 - deviation * 30);
  }
  // Borderline
  if (temp >= crop.tempMin - 4 && temp <= crop.tempMax + 4) return 45;
  if (temp >= crop.tempMin - 8 && temp <= crop.tempMax + 8) return 20;
  return 0;
};

/**
 * Water Availability Score (0–100)
 */
const scoreWater = (crop, waterAvailability) => {
  const waterMap = { low: 1, medium: 2, high: 3 };
  const cropW = waterMap[crop.waterNeed] ?? 2;
  const userW = waterMap[waterAvailability?.toLowerCase()] ?? 2;
  const diff = Math.abs(cropW - userW);
  if (diff === 0) return 100;
  if (diff === 1) return 55;
  return 10; // high mismatch (high-water crop with low irrigation)
};

/**
 * Humidity Score (0–100)
 */
const scoreHumidity = (crop, humidity) => {
  if (humidity >= crop.humidityOptimal) return 100;
  if (humidity >= crop.humidityMin) return 70;
  if (humidity >= crop.humidityMin - 10) return 40;
  return 10;
};

/**
 * Location Score (0–100)
 * Geo-expertise rule lookup
 */
const scoreLocation = (crop, location) => {
  if (!location) return 50; // neutral
  const loc = location.toLowerCase();
  for (const [region, cropList] of Object.entries(LOCATION_HINTS)) {
    if (loc.includes(region) || region.includes(loc)) {
      return cropList.includes(crop.id) ? 100 : 40;
    }
  }
  return 50; // unknown location → neutral
};

// ── Reason Generator ─────────────────────────────────────────
const generateReasons = (crop, params, scores) => {
  const reasons = [];
  const { season, rainfall, soilType, temperature, humidity, waterAvailability, location } = params;

  // Season
  if (scores.season >= 90) reasons.push(`✅ Perfect season — ${crop.name} naturally thrives in ${season} season`);
  else if (scores.season >= 60) reasons.push(`⚡ Annual crop adaptable to ${season} planting window`);
  else reasons.push(`⚠️ Season mismatch — consider short-season alternative for ${season}`);

  // Rainfall
  if (scores.rainfall >= 85) reasons.push(`✅ Rainfall ${rainfall}mm matches water need (${crop.rainfallMin}–${crop.rainfallMax}mm)`);
  else if (scores.rainfall >= 50) {
    if (rainfall < crop.rainfallMin) reasons.push(`⚡ Rainfall slightly low — supplemental irrigation needed (${crop.rainfallMin - rainfall}mm deficit)`);
    else reasons.push(`⚡ High rainfall — ensure field drainage to prevent waterlogging`);
  } else reasons.push(`⚠️ Rainfall ${rainfall}mm outside ideal range for ${crop.name}`);

  // Soil
  if (scores.soil >= 90) reasons.push(`✅ ${soilType} soil is prime for ${crop.name} cultivation`);
  else if (scores.soil >= 50) reasons.push(`⚡ ${soilType} soil is acceptable — add organic matter to optimize`);
  else reasons.push(`⚠️ Soil type suboptimal — ${crop.soilTypes.join(', ')} preferred`);

  // Temperature
  if (scores.temperature >= 85) reasons.push(`✅ Temperature ${temperature}°C is ideal (optimal: ${crop.tempOptimal}°C)`);
  else if (scores.temperature >= 40) reasons.push(`⚡ Temperature borderline — growth may be slower than optimal`);
  else reasons.push(`⚠️ Temperature ${temperature}°C outside comfortable range (${crop.tempMin}–${crop.tempMax}°C)`);

  // Water
  if (scores.water >= 90) reasons.push(`✅ ${waterAvailability} water availability matches crop requirement`);
  else if (scores.water >= 50) reasons.push(`⚡ Water needs slightly differ — plan irrigation adjustments`);
  else reasons.push(`⚠️ Water mismatch — ${crop.waterNeed} water crop with ${waterAvailability} supply`);

  // Location if good
  if (scores.location >= 90 && location) reasons.push(`✅ ${crop.name} is a proven crop in ${location} region`);

  // Drought/flood context
  if (rainfall < 400 && crop.droughtTolerance >= 4) reasons.push(`🏜️ Drought-tolerant variety — suitable for low rainfall zones`);
  if (rainfall > 1500 && crop.floodTolerance >= 3) reasons.push(`🌊 High flood tolerance — handles heavy monsoon rainfall`);

  return reasons.slice(0, 5);
};

// ── Confidence Label ─────────────────────────────────────────
const getConfidenceLabel = (score) => {
  if (score >= 85) return { label: 'Excellent Match', color: '#00c853', icon: '🌟' };
  if (score >= 70) return { label: 'Good Match',      color: '#69f0ae', icon: '✅' };
  if (score >= 55) return { label: 'Fair Match',      color: '#ffd600', icon: '⚡' };
  if (score >= 40) return { label: 'Possible Match',  color: '#ff9100', icon: '⚠️' };
  return              { label: 'Poor Match',          color: '#ff5252', icon: '❌' };
};

// ── Main Scoring Function ─────────────────────────────────────
const scoreCrop = (crop, params) => {
  const { soilType, season, rainfall, temperature, humidity, waterAvailability, location } = params;

  const scores = {
    season:    scoreseason(crop, season),
    rainfall:  scoreRainfall(crop, rainfall),
    soil:      scoreSoil(crop, soilType),
    temperature: scoreTemperature(crop, temperature),
    water:     scoreWater(crop, waterAvailability),
    humidity:  scoreHumidity(crop, humidity),
    location:  scoreLocation(crop, location),
  };

  // Weighted sum (RF-style feature importance)
  const weightedScore =
    scores.season      * FEATURE_WEIGHTS.season            +
    scores.rainfall    * FEATURE_WEIGHTS.rainfall           +
    scores.soil        * FEATURE_WEIGHTS.soilType           +
    scores.temperature * FEATURE_WEIGHTS.temperature        +
    scores.water       * FEATURE_WEIGHTS.waterAvailability  +
    scores.humidity    * FEATURE_WEIGHTS.humidity           +
    scores.location    * FEATURE_WEIGHTS.location;

  // Hard constraint penalty: catastrophic mismatches
  let penalty = 0;
  if (scores.season === 0) penalty += 20;      // Wrong season = big deduction
  if (scores.temperature === 0) penalty += 15; // Cannot grow in this temp
  if (scores.water <= 10) penalty += 10;       // No water for high-water crop

  const finalScore = Math.max(0, Math.min(98, Math.round(weightedScore - penalty)));

  return {
    featureScores: scores,
    matchScore: finalScore,
    reasons: generateReasons(crop, params, scores),
    confidence: getConfidenceLabel(finalScore),
  };
};

// ── Public API ───────────────────────────────────────────────

/**
 * Get top-N crop recommendations with ML-style analysis
 * @param {Object} params - { soilType, season, rainfall, temperature, humidity, waterAvailability, location, fieldSize }
 * @param {number} topN - number of results (default 5)
 */
export const recommendCrops = (params, topN = 5) => {
  const results = crops.map(crop => {
    const { featureScores, matchScore, reasons, confidence } = scoreCrop(crop, params);
    return {
      ...crop,
      matchScore,
      featureScores,
      reasons,
      confidence,
    };
  });

  return results
    .sort((a, b) => b.matchScore - a.matchScore)
    .slice(0, topN);
};

/**
 * Get key rule explanations for the top recommendation
 * Simulates XGBoost SHAP value explanation
 */
export const explainRecommendation = (cropId, params) => {
  const crop = crops.find(c => c.id === cropId);
  if (!crop) return null;

  const { featureScores } = scoreCrop(crop, params);

  return Object.entries(featureScores).map(([feature, score]) => ({
    feature: feature.charAt(0).toUpperCase() + feature.slice(1),
    score,
    weight: FEATURE_WEIGHTS[feature] || 0,
    impact: Math.round(score * (FEATURE_WEIGHTS[feature] || 0)),
    status: score >= 75 ? 'positive' : score >= 45 ? 'neutral' : 'negative',
  })).sort((a, b) => b.impact - a.impact);
};

// ── Irrigation Schedule (kept from v1, enhanced) ─────────────
export const getIrrigationSchedule = (params) => {
  const { cropId, fieldSizeAcres, soilType, currentRainfall, currentTemp } = params;
  const crop = crops.find(c => c.id === cropId);
  if (!crop) return null;

  const weeksInSeason = Math.round(crop.durationDays / 7);
  const weeklyNeedMM = Math.round(crop.waterMM / weeksInSeason);
  const rainAdjust = Math.min(currentRainfall * 7, weeklyNeedMM * 0.8);
  const tempFactor = currentTemp > 35 ? 1.2 : currentTemp < 20 ? 0.85 : 1.0;
  const soilFactor = (soilType === 'sandy' || soilType === 'sandy loam') ? 1.15 : 1.0;
  const adjustedNeed = Math.round((weeklyNeedMM - rainAdjust) * tempFactor * soilFactor);
  const waterLitresPerAcre = adjustedNeed * 4047 / 1000;
  const totalLitres = Math.round(waterLitresPerAcre * fieldSizeAcres);

  let frequency, sessions;
  if (crop.waterNeed === 'high') { frequency = 'Every 2 days'; sessions = 3.5; }
  else if (crop.waterNeed === 'medium') { frequency = 'Every 3–4 days'; sessions = 2; }
  else { frequency = 'Once a week'; sessions = 1; }

  const perSessionLitres = Math.round(totalLitres / sessions);
  const schedule = [];
  const today = new Date();
  const intervalDays = Math.round(7 / sessions);

  for (let i = 0; i < 7; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const isIrrigationDay = i % intervalDays === 0;
    schedule.push({
      day: date.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }),
      irrigate: isIrrigationDay,
      litres: isIrrigationDay ? perSessionLitres : 0,
      rainfall: i < 2 ? Math.round(currentRainfall * 0.8) : 0,
    });
  }

  const methods = {
    sandy: 'Drip irrigation (most efficient)',
    'sandy loam': 'Drip or furrow irrigation',
    loam: 'Furrow or sprinkler irrigation',
    'clay loam': 'Flood or border irrigation',
    clay: 'Flood irrigation',
    black: 'Flood or furrow irrigation',
    red: 'Drip irrigation',
  };

  return {
    crop,
    weeklyNeedMM: adjustedNeed,
    totalLitresPerWeek: totalLitres,
    frequency,
    perSessionLitres,
    irrigationMethod: methods[soilType] || 'Furrow irrigation',
    waterSaved: Math.round(rainAdjust * fieldSizeAcres * 4047 / 1000),
    schedule,
    tips: [
      'Irrigate in early morning (5–8 AM) to reduce evaporation by up to 30%',
      'Check soil moisture 2 cm deep before each session',
      `${crop.name} is sensitive to waterlogging — ensure proper drainage`,
      currentTemp > 35 ? 'Increase frequency during heat waves (>35°C)' : 'Maintain current schedule',
    ],
  };
};

/**
 * Pest risk assessment
 */
export const getPestRisk = (weatherData, season) => {
  if (!weatherData) return { level: 'unknown', pests: [] };
  const { temperature, humidity } = weatherData;
  let riskLevel = 'low';
  if (humidity > 80 && temperature > 25) riskLevel = 'high';
  else if (humidity > 65 || temperature > 32) riskLevel = 'medium';

  const seasonalPests = {
    kharif: ['Stem Borer', 'Blast Disease', 'Bollworm', 'Whitefly'],
    rabi:   ['Aphids', 'Powdery Mildew', 'Rust'],
    summer: ['Whitefly', 'Aphids', 'Spider Mites'],
    annual: ['Aphids', 'Stem Borer'],
  };

  return {
    level: riskLevel,
    pests: seasonalPests[season] || seasonalPests.kharif,
    advice: riskLevel === 'high'
      ? 'High pest pressure expected. Schedule preventive spray.'
      : riskLevel === 'medium'
      ? 'Monitor crops closely. Keep organic pesticides ready.'
      : 'Low pest risk. Maintain regular field scouting.',
  };
};

export default { recommendCrops, explainRecommendation, getIrrigationSchedule, getPestRisk };
